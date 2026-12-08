import { evaluateGrowthSendPolicy, evaluateLeadChannelSuppression } from '@/lib/growth-send-policy';
import { NextRequest, NextResponse } from 'next/server';
import { growthContext, requireGrowthRole, requireGrowthFeature } from '@/lib/growth-server';

type JsonRecord = Record<string, unknown>;
type EmailRequestBody = {
  organizationId?: unknown;
  leadId?: unknown;
  subject?: unknown;
  text?: unknown;
};

function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(req: NextRequest) {
  const ctx = await growthContext(req);
  if ('response' in ctx) return ctx.response;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return json({ error: 'Invalid JSON.' }, 400);
  }
  if (!isJsonRecord(rawBody)) return json({ error: 'Request body must be a JSON object.' }, 400);

  const body = rawBody as EmailRequestBody;
  const organizationId = readTrimmedString(body.organizationId);
  const leadId = readTrimmedString(body.leadId);
  if (!organizationId || !leadId) return json({ error: 'Workspace and lead are required.' }, 400);

  if (!await requireGrowthRole(ctx.db, ctx.userId, organizationId, ['owner', 'manager'])) {
    return json({ error: 'Forbidden.' }, 403);
  }
  if (!await requireGrowthFeature(ctx.db, ctx.userId, organizationId, 'ai_employee')) {
    return json({ error: 'This module is not included in your workspace plan.' }, 402);
  }

  const { data: lead } = await ctx.db
    .from('growth_leads')
    .select('id,email,consent_to_contact,email_bounced_at,email_complained_at,contact_opted_out_at,channel_consents,channel_suppressions')
    .eq('id', leadId)
    .eq('organization_id', organizationId)
    .maybeSingle();

  if (!lead?.email || !lead.consent_to_contact || lead.email_bounced_at || lead.email_complained_at || lead.contact_opted_out_at) {
    return json({ error: 'Lead email and explicit contact consent are required.' }, 400);
  }

  const suppression = evaluateLeadChannelSuppression(lead, 'email');
  if (!suppression.allowed) return json({ error: suppression.reason }, 403);

  const { data: orgPolicy, error: policyError } = await ctx.db
    .from('growth_organizations')
    .select('communication_policy')
    .eq('id', organizationId)
    .maybeSingle();
  if (policyError) return json({ error: 'Workspace communication policy unavailable.' }, 503);

  const sendPolicy = evaluateGrowthSendPolicy(orgPolicy?.communication_policy, 'email');
  if (!sendPolicy.allowed) return json({ error: sendPolicy.reason }, 409);

  const subjectInput = readTrimmedString(body.subject);
  const subject = (subjectInput || 'A follow-up from Anaira').slice(0, 180);
  const text = readTrimmedString(body.text).slice(0, 10000);
  if (!text) return json({ error: 'Email body is required.' }, 400);

  const { data, error } = await ctx.db
    .from('growth_jobs')
    .insert({
      organization_id: organizationId,
      job_type: 'send_email',
      payload: { lead_id: leadId, subject, text },
      status: 'queued',
      run_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (error || !data?.id) return json({ error: 'Unable to queue email.' }, 500);
  return json({ queued: true, jobId: data.id });
}
