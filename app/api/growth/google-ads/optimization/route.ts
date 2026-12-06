import { NextRequest } from 'next/server';
import {
  apiJson,
  growthContext,
  requireGrowthFeature,
  requireGrowthRole,
} from '@/lib/growth-server';
import {
  googleAdsRequest,
  normalizeCustomerId,
  refreshGoogleAdsAccessToken,
} from '@/lib/growth-google-ads';

export const runtime = 'nodejs';

type JsonRecord = Record<string, unknown>;

type GoogleAdsMetrics = {
  costMicros?: unknown;
  clicks?: unknown;
  impressions?: unknown;
  conversions?: unknown;
};

type GoogleAdsCampaign = {
  id?: unknown;
  name?: unknown;
  status?: unknown;
};

type GoogleAdsCampaignResult = {
  campaign?: GoogleAdsCampaign;
  metrics?: GoogleAdsMetrics;
};

type GoogleAdsSearchStreamChunk = {
  results?: GoogleAdsCampaignResult[];
};

type GoogleAdsSearchResponse = GoogleAdsSearchStreamChunk | GoogleAdsSearchStreamChunk[];

type OptimizationCandidate = {
  campaignId: string;
  name: string;
  costMicros: number;
  clicks: number;
  impressions: number;
  conversions: number;
};

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asRecord(value: unknown): JsonRecord {
  return isRecord(value) ? value : {};
}

function num(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function readResults(value: unknown): GoogleAdsCampaignResult[] {
  if (Array.isArray(value)) {
    return (value as GoogleAdsSearchStreamChunk[]).flatMap((chunk) =>
      Array.isArray(chunk?.results) ? chunk.results : [],
    );
  }

  if (isRecord(value) && Array.isArray(value.results)) {
    return value.results as GoogleAdsCampaignResult[];
  }

  return [];
}

export async function POST(req: NextRequest) {
  const context = await growthContext(req);
  if ('response' in context) return context.response;

  try {
    let body: JsonRecord;
    try {
      const parsed: unknown = await req.json();
      if (!isRecord(parsed)) {
        return apiJson({ error: 'Request body must be a JSON object.' }, 400);
      }
      body = parsed;
    } catch {
      return apiJson({ error: 'Request body must contain valid JSON.' }, 400);
    }

    const organizationId = typeof body.organizationId === 'string'
      ? body.organizationId.trim()
      : '';
    if (!organizationId) {
      return apiJson({ error: 'Organization ID is required.' }, 400);
    }

    if (!await requireGrowthRole(context.db, context.userId, organizationId, ['owner', 'manager'])) {
      return apiJson({ error: 'Workspace owner or manager permission required.' }, 403);
    }
    if (!await requireGrowthFeature(context.db, context.userId, organizationId, 'ads')) {
      return apiJson({ error: 'Google Ads is not included in this workspace plan.' }, 402);
    }

    const { data: integration } = await context.db
      .from('growth_integrations')
      .select('settings')
      .eq('organization_id', organizationId)
      .eq('provider', 'google_ads')
      .maybeSingle();

    const settings = asRecord(integration?.settings);
    const policyEnabled = settings.google_ads_auto_pause_enabled === true;
    const apply = body.apply === true;
    if (apply && !policyEnabled) {
      return apiJson({
        error: 'Enable the Google Ads auto-pause policy in workspace integrations before applying optimizations.',
      }, 409);
    }

    const config = await refreshGoogleAdsAccessToken(context.db, organizationId);
    const requestedCustomerId = typeof body.customerId === 'string' ? body.customerId : '';
    const customerId = normalizeCustomerId(requestedCustomerId || config.customerId);
    if (!customerId) {
      return apiJson({ error: 'Select a Google Ads customer account first.' }, 400);
    }

    const workspaceSettings = asRecord(config.workspace.settings);
    const accessibleCustomerIds = Array.isArray(workspaceSettings.accessible_customer_ids)
      ? workspaceSettings.accessible_customer_ids
        .map((value: unknown) => normalizeCustomerId(value))
        .filter((value: string) => Boolean(value))
      : [];
    if (accessibleCustomerIds.length > 0 && !accessibleCustomerIds.includes(customerId)) {
      return apiJson({
        error: 'Customer account is not accessible through this workspace OAuth connection.',
      }, 403);
    }

    const minCostMicros = Math.max(
      1_000_000,
      Math.min(1_000_000_000_000, num(settings.google_ads_auto_pause_min_cost_micros) || 100_000_000),
    );
    const minClicks = Math.max(
      1,
      Math.min(10_000, num(settings.google_ads_auto_pause_min_clicks) || 30),
    );
    const minImpressions = Math.max(
      100,
      Math.min(1_000_000, num(settings.google_ads_auto_pause_min_impressions) || 1_000),
    );

    const query = `SELECT campaign.id, campaign.name, campaign.status, metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions, metrics.ctr FROM campaign WHERE segments.date DURING LAST_7_DAYS AND campaign.status = 'ENABLED' ORDER BY metrics.cost_micros DESC LIMIT 100`;
    const report = await googleAdsRequest(
      config,
      `customers/${customerId}/googleAds:searchStream`,
      { query },
    ) as GoogleAdsSearchResponse;
    const rows = readResults(report);

    const candidates: OptimizationCandidate[] = rows
      .filter((row) => {
        const metrics = row.metrics ?? {};
        return num(metrics.costMicros) >= minCostMicros
          && num(metrics.clicks) >= minClicks
          && num(metrics.impressions) >= minImpressions
          && num(metrics.conversions) === 0;
      })
      .map((row) => {
        const campaign = row.campaign ?? {};
        const metrics = row.metrics ?? {};
        return {
          campaignId: String(campaign.id ?? ''),
          name: String(campaign.name ?? ''),
          costMicros: num(metrics.costMicros),
          clicks: num(metrics.clicks),
          impressions: num(metrics.impressions),
          conversions: num(metrics.conversions),
        };
      })
      .filter((candidate) => /^\d+$/.test(candidate.campaignId));

    const pausedCampaignIds: string[] = [];
    if (apply) {
      for (const candidate of candidates) {
        const result = await googleAdsRequest(
          config,
          `customers/${customerId}/campaigns:mutate`,
          {
            operations: [{
              update: {
                resourceName: `customers/${customerId}/campaigns/${candidate.campaignId}`,
                status: 'PAUSED',
              },
              updateMask: 'status',
            }],
            partialFailure: false,
            validateOnly: false,
          },
        );

        pausedCampaignIds.push(candidate.campaignId);
        await context.db.from('growth_integration_events').insert({
          organization_id: organizationId,
          provider: 'google_ads',
          event_type: 'policy_auto_paused_campaign',
          status: 'success',
          message: `Pre-approved Google Ads policy paused ${candidate.name || candidate.campaignId}; 7-day spend micros ${candidate.costMicros}, clicks ${candidate.clicks}, conversions 0.`,
          metadata: result,
        });
      }
    }

    return apiJson({
      success: true,
      mode: apply ? 'applied' : 'recommendations_only',
      period: 'LAST_7_DAYS',
      thresholds: {
        minCostMicros,
        minClicks,
        minImpressions,
      },
      candidates,
      pausedCampaignIds,
      policyEnabled,
      note: 'This policy only pauses enabled campaigns with spend/click/impression thresholds and zero reported conversions. It never increases budgets or resumes campaigns.',
    });
  } catch (error) {
    return apiJson({
      error: error instanceof Error ? error.message : 'Google Ads optimization failed.',
    }, 502);
  }
}
