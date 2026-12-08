import { NextRequest } from 'next/server';
import { apiJson, growthContext, requireGrowthRole, requireGrowthFeature } from '@/lib/growth-server';

export const runtime = 'nodejs';

type MetricValue = string | number | null | undefined;
type CampaignMetrics = {
  campaign_id?: MetricValue;
  campaign_name?: MetricValue;
  spend?: MetricValue;
  impressions?: MetricValue;
  clicks?: MetricValue;
  ctr?: MetricValue;
  cpc?: MetricValue;
};
type InsightSnapshot = {
  id: string;
  ad_account_id: string | null;
  period_start: string | null;
  period_end: string | null;
  metrics: unknown;
  synced_at: string | null;
};
type OptimizationAction = {
  priority: 'high' | 'medium';
  code: 'LOW_CTR' | 'CPC_RISING' | 'SPEND_NO_CLICKS' | 'CTR_DECLINE';
  title: string;
  reason: string;
  suggestion: string;
};
type CampaignRecommendation = {
  campaign_id: string;
  campaign_name: string;
  metrics: { spend: number; impressions: number; clicks: number; ctr: number; cpc: number };
  items: OptimizationAction[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function metricRows(value: unknown): CampaignMetrics[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).map((row) => ({
    campaign_id: typeof row.campaign_id === 'string' || typeof row.campaign_id === 'number' ? row.campaign_id : undefined,
    campaign_name: typeof row.campaign_name === 'string' || typeof row.campaign_name === 'number' ? row.campaign_name : undefined,
    spend: typeof row.spend === 'string' || typeof row.spend === 'number' ? row.spend : undefined,
    impressions: typeof row.impressions === 'string' || typeof row.impressions === 'number' ? row.impressions : undefined,
    clicks: typeof row.clicks === 'string' || typeof row.clicks === 'number' ? row.clicks : undefined,
    ctr: typeof row.ctr === 'string' || typeof row.ctr === 'number' ? row.ctr : undefined,
    cpc: typeof row.cpc === 'string' || typeof row.cpc === 'number' ? row.cpc : undefined,
  }));
}

const n = (value: MetricValue): number => {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
};
const display = (value: MetricValue): string => String(value ?? '');

function actions(row: CampaignMetrics, previous?: CampaignMetrics): OptimizationAction[] {
  const spend = n(row.spend);
  const impressions = n(row.impressions);
  const clicks = n(row.clicks);
  const ctr = n(row.ctr);
  const cpc = n(row.cpc);
  const priorClicks = n(previous?.clicks);
  const priorCtr = n(previous?.ctr);
  const priorCpc = n(previous?.cpc);
  const out: OptimizationAction[] = [];

  if (impressions >= 1000 && ctr > 0 && ctr < 0.5) out.push({ priority: 'high', code: 'LOW_CTR', title: 'Review creative and audience fit', reason: `CTR is ${ctr.toFixed(2)}% across ${impressions.toLocaleString()} impressions.`, suggestion: 'Test a new approved creative and a narrower audience. Keep the current ad paused only after human review.' });
  if (clicks >= 20 && cpc > 0 && priorClicks > 0 && cpc > priorCpc * 1.25) out.push({ priority: 'medium', code: 'CPC_RISING', title: 'Investigate rising cost per click', reason: `Current CPC ${cpc.toFixed(2)} vs previous snapshot ${priorCpc.toFixed(2)}.`, suggestion: 'Compare placement, audience and creative breakdown before changing bids or budget.' });
  if (spend >= 100 && clicks === 0) out.push({ priority: 'high', code: 'SPEND_NO_CLICKS', title: 'Check delivery quality', reason: `Spend ${spend.toFixed(2)} with no recorded clicks.`, suggestion: 'Review destination URL, delivery, tracking and audience. Consider pausing only after checking attribution and reporting delay.' });
  if (priorCtr > 0 && ctr > 0 && ctr < priorCtr * 0.7 && impressions >= 500) out.push({ priority: 'medium', code: 'CTR_DECLINE', title: 'CTR has declined', reason: `CTR changed from ${priorCtr.toFixed(2)}% to ${ctr.toFixed(2)}%.`, suggestion: 'Refresh creative or review frequency and audience saturation.' });
  return out;
}

export async function GET(req: NextRequest) {
  const context = await growthContext(req);
  if ('response' in context) return context.response;

  const organizationId = req.nextUrl.searchParams.get('organizationId')?.trim() ?? '';
  if (!organizationId) return apiJson({ error: 'Organization ID is required.' }, 400);
  if (!await requireGrowthRole(context.db, context.userId, organizationId, ['owner', 'manager', 'editor', 'viewer'])) return apiJson({ error: 'Workspace permission denied.' }, 403);
  if (!await requireGrowthFeature(context.db, context.userId, organizationId, 'ads')) return apiJson({ error: 'This module is not included in your workspace plan.' }, 402);

  const { data, error } = await context.db.from('growth_ads_insights')
    .select('id,ad_account_id,period_start,period_end,metrics,source_status,synced_at')
    .eq('organization_id', organizationId)
    .eq('source_status', 'synced')
    .order('synced_at', { ascending: false })
    .limit(20);
  if (error) return apiJson({ error: 'Ads insights history unavailable.' }, 500);

  const snapshots: InsightSnapshot[] = (data ?? []).filter(isRecord).map((snapshot) => ({
    id: String(snapshot.id ?? ''),
    ad_account_id: typeof snapshot.ad_account_id === 'string' ? snapshot.ad_account_id : null,
    period_start: typeof snapshot.period_start === 'string' ? snapshot.period_start : null,
    period_end: typeof snapshot.period_end === 'string' ? snapshot.period_end : null,
    metrics: snapshot.metrics,
    synced_at: typeof snapshot.synced_at === 'string' ? snapshot.synced_at : null,
  }));

  if (!snapshots.length) return apiJson({ recommendations: [], message: 'Sync Meta Ads Insights first.' });
  const latest = snapshots[0];
  const rows = metricRows(latest.metrics);
  const previous = snapshots.find((snapshot) => snapshot.ad_account_id === latest.ad_account_id && snapshot.id !== latest.id);
  const previousRows = metricRows(previous?.metrics);
  const previousByCampaignId = new Map<string, CampaignMetrics>(previousRows.map((row) => [display(row.campaign_id), row]));

  const recommendations: CampaignRecommendation[] = rows.map((row) => {
    const campaignId = display(row.campaign_id);
    return {
      campaign_id: campaignId,
      campaign_name: display(row.campaign_name || row.campaign_id || 'Campaign'),
      metrics: { spend: n(row.spend), impressions: n(row.impressions), clicks: n(row.clicks), ctr: n(row.ctr), cpc: n(row.cpc) },
      items: actions(row, previousByCampaignId.get(campaignId)),
    };
  });
  const flattenedRecommendations = recommendations
    .filter((recommendation) => recommendation.items.length > 0)
    .flatMap((recommendation) => recommendation.items.map((action) => ({
      ...action,
      campaign_id: recommendation.campaign_id,
      campaign_name: recommendation.campaign_name,
      metrics: recommendation.metrics,
    })));

  return apiJson({
    snapshot: { id: latest.id, ad_account_id: latest.ad_account_id, period_start: latest.period_start, period_end: latest.period_end, synced_at: latest.synced_at },
    recommendations: flattenedRecommendations,
    disclaimer: 'Heuristic suggestions from provider-reported campaign metrics. No campaign, bid, budget or ad status is changed automatically.',
  });
}
