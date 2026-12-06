import {NextRequest} from 'next/server';
import {apiJson,growthContext,requireGrowthRole} from '@/lib/growth-server';
import {getWorkspaceIntegration} from '@/lib/growth-integrations';
import {GROWTH_INDUSTRY_PLAYBOOKS} from '@/lib/growth-industry-playbooks';
import {consumeGrowthQuota,quotaErrorMessage} from '@/lib/growth-quota';
import {estimateOpenAICost} from '@/lib/growth-cost';
import type { SupabaseClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

type JsonRecord = Record<string, unknown>;
type StrategyAction = string | { title?: unknown; action?: unknown; description?: unknown; detail?: unknown };
type StrategyWeek = { focus?: unknown; actions?: unknown };
type StrategyPlan = { weekly_plan?: unknown; title?: unknown };
type GrowthTaskInsert = {
  organization_id: string;
  lead_id: null;
  title: string;
  description: string;
  task_type: 'call' | 'email' | 'meeting' | 'other';
  due_at: string;
  assigned_to: string;
  created_by: string;
};
type OpenAIResponse = {
  error?: { message?: string };
  choices?: Array<{ message?: { content?: string | null } }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
};

const isRecord = (value: unknown): value is JsonRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const asString = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;
const asStrategyWeek = (value: unknown): StrategyWeek => isRecord(value) ? value as StrategyWeek : {};
const asStrategyAction = (value: unknown): StrategyAction | null =>
  typeof value === 'string' || isRecord(value) ? value as StrategyAction : null;

class GrowthIntelligenceError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'GrowthIntelligenceError';
  }
}

async function aiJson(db: SupabaseClient, orgId: string, prompt: string): Promise<JsonRecord> {
  const integration = await getWorkspaceIntegration(db, orgId, 'openai');
  const credentials = isRecord(integration.credentials) ? integration.credentials : {};
  const settings = isRecord(integration.settings) ? integration.settings : {};
  const key = asString(credentials.api_key, process.env.OPENAI_API_KEY || '').trim();
  const model = asString(settings.model, process.env.OPENAI_MODEL || 'gpt-4.1-mini').trim();
  if (!key) throw new Error('OpenAI is not configured for this workspace. Add credentials in Integrations.');
  const quota = await consumeGrowthQuota(db, orgId, 'ai_messages', 1, undefined, { operation: 'growth_intelligence_ai', model });
  if (!quota.allowed) throw new GrowthIntelligenceError(quotaErrorMessage(quota), quota.reason === 'quota_exceeded' ? 402 : 503);

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(30000),
    body: JSON.stringify({
      model,
      temperature: 0.35,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You are Anaira Growth Engine business strategist. Return valid JSON only. Never invent market facts, contact details, prices, guarantees or legal permissions. Clearly label assumptions and recommend consent-based outreach.' },
        { role: 'user', content: prompt },
      ],
    }),
  });
  const payload: unknown = await response.json().catch(() => ({}));
  const data: OpenAIResponse = isRecord(payload) ? payload as OpenAIResponse : {};
  if (!response.ok) throw new Error(data.error?.message || 'AI strategy request failed.');
  const raw = data.choices?.[0]?.message?.content || '{}';
  const usage = data.usage || {};
  const promptTokens = Number.isFinite(usage.prompt_tokens) ? Number(usage.prompt_tokens) : 0;
  const completionTokens = Number.isFinite(usage.completion_tokens) ? Number(usage.completion_tokens) : 0;
  const { error: usageError } = await db.from('growth_usage_logs').insert({
    organization_id: orgId,
    provider: 'openai',
    model,
    operation: 'growth_intelligence_ai',
    input_units: promptTokens,
    output_units: completionTokens,
    estimated_cost: estimateOpenAICost(model, promptTokens, completionTokens),
  });
  if (usageError) console.error('[growth-intelligence] Usage log insert failed', usageError.message);
  const parsed: unknown = JSON.parse(raw);
  if (!isRecord(parsed)) throw new Error('AI returned an invalid strategy object.');
  return parsed;
}

export async function GET(req: NextRequest) {
  const c = await growthContext(req);
  if ('response' in c) return c.response;
  const orgId = req.nextUrl.searchParams.get('organizationId') || '';
  if (!orgId || !await requireGrowthRole(c.db, c.userId, orgId, ['owner', 'manager', 'editor', 'viewer', 'client'])) {
    return apiJson({ error: 'Workspace permission denied.' }, 403);
  }
  const [{ data: organization }, { data: plans, error: pErr }, { data: prospects, error: lErr }, { data: leads, error: leadErr }] = await Promise.all([
    c.db.from('growth_organizations').select('id,name,industry').eq('id', orgId).maybeSingle(),
    c.db.from('growth_strategy_plans').select('*').eq('organization_id',orgId).order('created_at', { ascending: false }).limit(20),
    c.db.from('growth_prospects').select('*').eq('organization_id',orgId).order('created_at', { ascending: false }).limit(200),
    c.db.from('growth_leads').select('id,name,email,phone,requirement,status,lead_temperature,lead_score,consent_to_contact,contact_opted_out_at').eq('organization_id',orgId).order('created_at', { ascending: false }).limit(200),
  ]);
  if (pErr || lErr) return apiJson({ error: 'Growth Intelligence migration is not applied or data could not be loaded.' }, 503);
  return apiJson({ organization, plans: plans || [], prospects: prospects || [], leads:leadErr?[]:leads||[] });
}

export async function POST(req: NextRequest) {
  const c = await growthContext(req);
  if ('response' in c) return c.response;
  try {
    const rawBody: unknown = await req.json();
    if (!isRecord(rawBody)) return apiJson({ error: 'Request body must be a JSON object.' }, 400);
    const b = rawBody;
    const orgId = asString(b.organizationId).trim();
    if (!orgId || !await requireGrowthRole(c.db,c.userId,orgId,['owner','manager'])) {
      return apiJson({ error: 'Workspace owner or manager permission required.' }, 403);
    }
    const action = asString(b.action);

    if (action === 'strategy') {
      const objective = asString(b.objective).trim().slice(0, 1000);
      const audience = asString(b.audience).trim().slice(0, 1000);
      const budget = Number(b.budgetMonthly || 0);
      const industry = asString(b.industry, 'other').trim().toLowerCase();
      const channels = Array.isArray(b.channels)
        ? b.channels.filter((channel): channel is string => typeof channel === 'string').map(channel => channel.slice(0, 40)).slice(0, 8)
        : [];
      if (!objective) return apiJson({ error: 'Business objective is required.' }, 400);
      if (!Object.prototype.hasOwnProperty.call(GROWTH_INDUSTRY_PLAYBOOKS,industry)) return apiJson({ error: 'Choose a supported business industry.' }, 400);
      if (!Number.isFinite(budget) || budget < 0 || budget > 100000000) return apiJson({ error: 'Monthly budget is invalid.' }, 400);
      const { data: org } = await c.db.from('growth_organizations').select('name,industry,brand_profile,knowledge_base').eq('id', orgId).maybeSingle();
      if (!org) return apiJson({ error: 'Workspace not found.' }, 404);
      const playbook = GROWTH_INDUSTRY_PLAYBOOKS[industry as keyof typeof GROWTH_INDUSTRY_PLAYBOOKS];
      if (org.industry !== industry) {
        const { error: industryError } = await c.db.from('growth_organizations').update({industry,updated_at:new Date().toISOString()}).eq('id', orgId);
        if (industryError) return apiJson({ error: 'Could not save workspace industry. Please retry.' }, 503);
      }
      const plan = await aiJson(c.db, orgId, `Create an actionable 30-day marketing and sales plan. Workspace: ${org.name}. Industry: ${playbook.label}. Industry playbook: ${JSON.stringify(playbook)}. Use the playbook as a starting point, adapt it to the supplied business knowledge, and explicitly flag any KPI that requires data not currently connected. Do not invent industry benchmarks. Include a customer journey and stage-specific KPIs. Workspace industry must be ${industry}. Brand profile: ${JSON.stringify(org.brand_profile || {})}. Knowledge: ${JSON.stringify(org.knowledge_base || {})}. Objective: ${objective}. Target audience: ${audience || 'derive cautiously from supplied business context'}. Monthly budget INR: ${budget}. Channels: ${channels.join(', ') || 'recommend suitable channels'}. Return JSON with title, executive_summary, industry, customer_journey[{stage,entry_signal,exit_criteria,owner}], primary_kpis[{name,definition,required_data,available_or_missing}], assumptions[], audience_segments[], positioning, weekly_plan[{week,focus,actions[],kpis[]}], content_ideas[], campaign_blueprints[{name,channel,objective,creative_direction,budget_share_percent,approval_required:true}], lead_handling[], measurement[], risks[]. Budget shares must total at most 100. Do not claim campaigns are launched.`);
      const { data, error } = await c.db.from('growth_strategy_plans').insert({
        organization_id: orgId,
        title: asString(plan.title, '30-Day Growth Plan').slice(0, 160),
        objective,
        audience: audience || null,
        budget_monthly: budget || null,
        channels,
        plan,
        status:'draft',
        created_by: c.userId,
      }).select('*').single();
      if (error) return apiJson({ error: 'Strategy generated but could not be saved. Apply the Phase 23 migration.' }, 503);
      return apiJson({ plan: data }, 201);
    }

    if (action==='activate_strategy') {
      const strategyId = asString(b.strategyId).trim();
      if (!strategyId) return apiJson({ error: 'Strategy ID is required.' }, 400);
      const { data: strategy, error: strategyError } = await c.db.from('growth_strategy_plans').select('id,title,status,plan').eq('id',strategyId).eq('organization_id',orgId).maybeSingle();
      if (strategyError || !strategy) return apiJson({ error: 'Strategy not found in this workspace.' }, 404);
      if (strategy.status==='archived') return apiJson({ error: 'Archived strategies cannot be activated.' }, 409);
      const plan = isRecord(strategy.plan) ? strategy.plan as StrategyPlan : {};
      const weeklyPlan = Array.isArray(plan.weekly_plan) ? plan.weekly_plan : [];
      const actions = weeklyPlan.flatMap((rawWeek, weekIndex) => {
        const week = asStrategyWeek(rawWeek);
        const weekActions = Array.isArray(week.actions) ? week.actions : [];
        return weekActions.map((rawAction, actionIndex) => {
          const action = asStrategyAction(rawAction);
          if (!action) return null;
          const actionRecord = typeof action === 'string' ? null : action;
          const title = String(typeof action === 'string' ? action : actionRecord?.title || actionRecord?.action || '').trim().slice(0, 160);
          return {
            week: weekIndex + 1,
            index: actionIndex + 1,
            focus: asString(week.focus, 'Growth execution').slice(0, 180),
            title,
            detail: typeof action === 'string' ? '' : String(actionRecord?.description || actionRecord?.detail || '').slice(0, 1200),
          };
        }).filter((item): item is NonNullable<typeof item> => item !== null && item.title.length > 0);
      }).slice(0, 80);
      if (!actions.length) return apiJson({ error: 'This strategy has no actionable weekly tasks. Generate a strategy with weekly_plan actions first.' }, 422);
      const { data: existing, error: existingError } = await c.db.from('growth_tasks').select('description').eq('organization_id',orgId).ilike('description', `%growth_strategy_plan:${strategyId}%`).limit(200);
      if (existingError) return apiJson({ error: 'Could not check existing strategy tasks. No tasks were created.' }, 503);
      const existingRows = (existing || []) as Array<{ description?: string | null }>;
      const known = new Set(existingRows.map(row => String(row.description || '').match(/growth_strategy_plan:[^|]+\|week:\d+\|action:\d+/)?.[0]).filter((value): value is string => Boolean(value)));
      const now = Date.now();
      const rows: GrowthTaskInsert[] = actions.filter(x => !known.has(`growth_strategy_plan:${strategyId}|week:${x.week}|action:${x.index}`)).map(x => ({
        organization_id: orgId,
        lead_id: null,
        title: x.title,
        description: `growth_strategy_plan:${strategyId}|week:${x.week}|action:${x.index}\n${x.focus}${x.detail ? `\n${x.detail}` : ''}\nSource: ${strategy.title}. Review external actions and required approvals before execution.`,
        task_type: /call|phone/i.test(x.title) ? 'call' : /email/i.test(x.title) ? 'email' : /meeting/i.test(x.title) ? 'meeting' : 'other',
        due_at: new Date(now + (x.week - 1) * 7 * 86400000).toISOString(),
        assigned_to:c.userId,created_by:c.userId,
      }));
      if (rows.length) {
        const { error: insertError } = await c.db.from('growth_tasks').insert(rows);
        if (insertError) return apiJson({ error: 'Some strategy tasks could not be created. Retry is safe; existing task markers will be skipped.' }, 503);
      }
      const { data: updated, error: updateError } = await c.db.from('growth_strategy_plans').update({ status: 'approved', updated_at: new Date().toISOString() }).eq('id',strategyId).eq('organization_id',orgId).select('id,status').single();
      if (updateError) return apiJson({ error: 'Tasks were created, but strategy approval status could not be updated. Retry to reconcile.' }, 503);
      return apiJson({ strategy: updated, tasksCreated: rows.length, tasksAlreadyPresent: known.size, execution: 'internal_tasks_only', notice: 'Strategy approved and converted to internal CRM tasks. No ads, posts, emails or WhatsApp messages were sent.' });
    }

    if (action === 'prospect') {
      const company = asString(b.companyName).trim().slice(0, 160);
      const website = asString(b.website).trim().slice(0, 240);
      const email = asString(b.email).trim().slice(0, 160);
      const phone = asString(b.phone).trim().slice(0, 40);
      if (!company || (!website && !email && !phone)) return apiJson({ error: 'Company name and at least one website, email or phone are required.' }, 400);
      if (website && !/^https:\/\//i.test(website)) return apiJson({ error: 'Website must use HTTPS.' }, 400);
      const { data, error } = await c.db.from('growth_prospects').insert({
        organization_id: orgId,
        company_name: company,
        contact_name: asString(b.contactName).slice(0, 120) || null,
        website: website || null,
        email: email || null,
        phone: phone || null,
        industry: asString(b.industry).slice(0, 100) || null,
        location: asString(b.location).slice(0, 160) || null,
        source: 'manual',
        notes: asString(b.notes).slice(0, 1500) || null,
        consent_to_contact: b.consentToContact === true,
        created_by: c.userId,
      }).select('*').single();
      if (error) return apiJson({ error: error.code === '23505' ? 'This website is already saved as a prospect.' : 'Unable to save prospect.' }, error.code === '23505' ? 409 : 500);
      return apiJson({ prospect: data }, 201);
    }

    if (action === 'followup_draft') {
      const leadId = asString(b.leadId).trim();
      if (!leadId) return apiJson({ error: 'Lead ID is required.' }, 400);
      const { data: lead } = await c.db.from('growth_leads').select('name,email,phone,requirement,status,lead_temperature,lead_score,consent_to_contact,contact_opted_out_at').eq('id', leadId).eq('organization_id',orgId).maybeSingle();
      if (!lead) return apiJson({ error: 'Lead not found in this workspace.' }, 404);
      const channel = asString(b.channel, 'whatsapp');
      if (!['whatsapp', 'email', 'call_script'].includes(channel)) return apiJson({ error: 'Unsupported follow-up channel.' }, 400);
      if (channel !== 'call_script' && (!lead.consent_to_contact||lead.contact_opted_out_at)) return apiJson({ error: 'Contact consent is missing or the lead has opted out. You can generate an internal call brief only.' }, 403);
      const draft = await aiJson(c.db, orgId, `Write a concise ${channel} follow-up draft for this CRM lead. Lead: ${JSON.stringify(lead)}. Workspace context: ${asString(b.context).slice(0, 1500)}. Return JSON {subject, message, call_opening, qualification_questions, next_step}. No invented claims, discounts or pressure. Do not send anything.`);
      return apiJson({ draft, delivery:'not_sent', requires_human_approval: true });
    }
    return apiJson({ error: 'Unsupported intelligence action.' }, 400);
  } catch (error) {
    return apiJson({ error: error instanceof Error ? error.message : 'Growth Intelligence request failed.' }, error instanceof GrowthIntelligenceError ? error.status : 500);
  }
}
