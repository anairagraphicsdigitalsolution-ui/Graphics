import { NextRequest } from 'next/server';
import { apiJson, growthContext, requireGrowthRole } from '@/lib/growth-server';

type CommunicationChannel = 'email' | 'whatsapp' | 'sms' | 'voice';
type QuietHoursPolicy = {
  enabled: boolean;
  start: string;
  end: string;
  timezone: string;
  days: number[];
};
type CommunicationPolicy = {
  quiet_hours: QuietHoursPolicy;
  channel_enabled: Record<CommunicationChannel, boolean>;
};
type UnknownRecord = Record<string, unknown>;

const CHANNELS: readonly CommunicationChannel[] = ['email', 'whatsapp', 'sms', 'voice'];
const DEFAULT_POLICY: CommunicationPolicy = {
  quiet_hours: {
    enabled: false,
    start: '21:00',
    end: '08:00',
    timezone: 'Asia/Kolkata',
    days: [0, 1, 2, 3, 4, 5, 6],
  },
  channel_enabled: { email: true, whatsapp: true, sms: true, voice: true },
};

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTime(value: unknown): value is string {
  return typeof value === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function isWeekday(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 6;
}

function validatePolicy(value: unknown): CommunicationPolicy | null {
  if (!isRecord(value)) return null;

  const quietHours = isRecord(value.quiet_hours) ? value.quiet_hours : null;
  const channelEnabled = isRecord(value.channel_enabled) ? value.channel_enabled : null;
  if (!quietHours || !channelEnabled) return null;

  const { enabled, start, end, timezone, days } = quietHours;
  if (
    typeof enabled !== 'boolean' ||
    !isTime(start) ||
    !isTime(end) ||
    typeof timezone !== 'string' ||
    timezone.length === 0 ||
    timezone.length > 80 ||
    !Array.isArray(days) ||
    days.length > 7 ||
    !days.every(isWeekday)
  ) {
    return null;
  }

  try {
    new Intl.DateTimeFormat('en', { timeZone: timezone }).format(new Date());
  } catch {
    return null;
  }

  const channelValues = {} as Record<CommunicationChannel, boolean>;
  for (const channel of CHANNELS) {
    const channelValue = channelEnabled[channel];
    if (typeof channelValue !== 'boolean') return null;
    channelValues[channel] = channelValue;
  }

  return {
    quiet_hours: {
      enabled,
      start,
      end,
      timezone,
      days: [...new Set(days)],
    },
    channel_enabled: channelValues,
  };
}

export async function GET(req: NextRequest) {
  const context = await growthContext(req);
  if ('response' in context) return context.response;

  const organizationId = req.nextUrl.searchParams.get('organizationId') || '';
  if (!await requireGrowthRole(context.db, context.userId, organizationId, ['owner','manager'])) {
    return apiJson({ error: 'Workspace owner or manager permission required.' }, 403);
  }

  const { data, error } = await context.db
    .from('growth_organizations')
    .select('communication_policy')
    .eq('id', organizationId)
    .maybeSingle();

  if (error) {
    return apiJson({ error: 'Communication policy is unavailable. Apply migration v6.94.0.' }, 503);
  }

  return apiJson({ policy: data?.communication_policy || DEFAULT_POLICY });
}

export async function PUT(req: NextRequest) {
  const context = await growthContext(req);
  if ('response' in context) return context.response;

  try {
    const body: unknown = await req.json();
    if (!isRecord(body)) return apiJson({ error: 'Invalid communication policy request.' }, 400);

    const organizationId = typeof body.organizationId === 'string' ? body.organizationId : '';
    if (!await requireGrowthRole(context.db, context.userId, organizationId, ['owner','manager'])) {
      return apiJson({ error: 'Workspace owner or manager permission required.' }, 403);
    }

    const policy = validatePolicy(body.policy);
    if (!policy) {
      return apiJson({
        error: 'Invalid policy. Provide valid quiet-hours times, IANA timezone, weekdays 0–6 and channel toggles.',
      }, 400);
    }

    const { error } = await context.db
      .from('growth_organizations')
      .update({ communication_policy: policy, updated_at: new Date().toISOString() })
      .eq('id', organizationId);

    if (error) {
      return apiJson({ error: 'Could not save communication policy. Apply migration v6.94.0.' }, 503);
    }

    await context.db.from('growth_platform_audit_events').insert({
      organization_id: organizationId,
      actor_user_id: context.userId,
      event_type: 'growth.communication_policy.updated',
      metadata: {
        quiet_hours_enabled: policy.quiet_hours.enabled,
        timezone: policy.quiet_hours.timezone,
        channel_enabled: policy.channel_enabled,
      },
    });

    return apiJson({ success: true, policy });
  } catch {
    return apiJson({ error: 'Invalid communication policy request.' }, 400);
  }
}
