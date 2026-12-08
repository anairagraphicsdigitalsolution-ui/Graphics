import { NextRequest } from 'next/server';
import { apiJson, growthContext, requireGrowthRole, requireGrowthFeature } from '@/lib/growth-server';

export const runtime = 'nodejs';

const TYPES = ['post', 'reel', 'story', 'carousel', 'article', 'ad_copy', 'blog', 'seo', 'product', 'festival'] as const;
type ContentType = (typeof TYPES)[number];
type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };
type RequestBody = Record<string, unknown>;
type TemplateInsert = {
  organization_id: string;
  name: string;
  platform: string | null;
  content_type: ContentType;
  language: string;
  tone: string;
  prompt_template: string;
  variables: JsonValue[];
  is_default: boolean;
  created_by: string;
  updated_at: string;
};
type TemplatePatch = {
  updated_at: string;
  name?: string;
  platform?: string | null;
  content_type?: ContentType;
  language?: string;
  tone?: string;
  prompt_template?: string;
  variables?: JsonValue[];
  is_default?: boolean;
};

function isRecord(value: unknown): value is RequestBody {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function asText(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : value == null ? fallback : String(value);
}

function isContentType(value: string): value is ContentType {
  return (TYPES as readonly string[]).includes(value);
}

function isJsonValue(value: unknown): value is JsonValue {
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return true;
  if (Array.isArray(value)) return value.every(isJsonValue);
  if (typeof value !== 'object') return false;
  return Object.values(value as Record<string, unknown>).every(isJsonValue);
}

function readVariables(value: unknown): JsonValue[] {
  return Array.isArray(value) ? value.filter(isJsonValue).slice(0, 30) : [];
}

export async function GET(req: NextRequest) {
  const c = await growthContext(req);
  if ('response' in c) return c.response;
  const orgId = req.nextUrl.searchParams.get('organizationId') || '';
  if (!await requireGrowthRole(c.db, c.userId, orgId, ['owner', 'manager', 'editor', 'viewer'])) {
    return apiJson({ error: 'Workspace permission denied.' }, 403);
  }
  const { data, error } = await c.db.from('growth_content_templates')
    .select('id,name,platform,content_type,language,tone,prompt_template,variables,is_default,created_at,updated_at')
    .eq('organization_id', orgId).order('updated_at', { ascending: false }).limit(100);
  if (error) return apiJson({ error: 'Content templates are unavailable. Apply the Module 5 migration.' }, 500);
  return apiJson({ templates: data || [] });
}

export async function POST(req: NextRequest) {
  const c = await growthContext(req);
  if ('response' in c) return c.response;
  try {
    const raw: unknown = await req.json();
    if (!isRecord(raw)) return apiJson({ error: 'Invalid content template request.' }, 400);
    const orgId = asText(raw.organizationId);
    const name = asText(raw.name).trim().slice(0, 100);
    const prompt = asText(raw.promptTemplate).trim().slice(0, 4000);
    const typeValue = asText(raw.contentType, 'post');
    if (!await requireGrowthRole(c.db, c.userId, orgId, ['owner', 'manager'])) {
      return apiJson({ error: 'Workspace manager permission required.' }, 403);
    }
    if (!await requireGrowthFeature(c.db, c.userId, orgId, 'social_channels')) {
      return apiJson({ error: 'Content Studio is not included in this workspace plan.' }, 402);
    }
    if (!name || !prompt || !isContentType(typeValue)) {
      return apiJson({ error: 'Template name, prompt and a supported content type are required.' }, 400);
    }
    const now = new Date().toISOString();
    const row: TemplateInsert = {
      organization_id: orgId,
      name,
      platform: raw.platform ? asText(raw.platform).slice(0, 30) : null,
      content_type: typeValue,
      language: asText(raw.language, 'en').slice(0, 12),
      tone: asText(raw.tone, 'professional').slice(0, 40),
      prompt_template: prompt,
      variables: readVariables(raw.variables),
      is_default: raw.isDefault === true,
      created_by: c.userId,
      updated_at: now,
    };
    if (row.is_default) {
      const { error: resetError } = await c.db.from('growth_content_templates').update({ is_default: false, updated_at: now })
        .eq('organization_id', orgId).eq('content_type', typeValue);
      if (resetError) return apiJson({ error: 'Could not update the default content template.' }, 500);
    }
    const { data, error } = await c.db.from('growth_content_templates').insert(row).select('*').single();
    if (error) return apiJson({ error: 'Could not save content template.' }, 500);
    return apiJson({ template: data }, 201);
  } catch {
    return apiJson({ error: 'Invalid content template request.' }, 400);
  }
}

export async function PATCH(req: NextRequest) {
  const c = await growthContext(req);
  if ('response' in c) return c.response;
  try {
    const raw: unknown = await req.json();
    if (!isRecord(raw)) return apiJson({ error: 'Invalid template update.' }, 400);
    const orgId = asText(raw.organizationId);
    const id = asText(raw.id);
    if (!id || !await requireGrowthRole(c.db, c.userId, orgId, ['owner', 'manager'])) {
      return apiJson({ error: 'Workspace manager permission required.' }, 403);
    }

    const patch: TemplatePatch = { updated_at: new Date().toISOString() };
    const fields = [
      ['name', 'name', 100],
      ['platform', 'platform', 30],
      ['contentType', 'content_type', 30],
      ['language', 'language', 12],
      ['tone', 'tone', 40],
      ['promptTemplate', 'prompt_template', 4000],
    ] as const;
    for (const [source, target, maxLength] of fields) {
      if (raw[source] === undefined) continue;
      const value = asText(raw[source]).trim().slice(0, maxLength);
      if (target === 'name') patch.name = value;
      else if (target === 'platform') patch.platform = value || null;
      else if (target === 'content_type') {
        if (!isContentType(value)) return apiJson({ error: 'Unsupported content type.' }, 400);
        patch.content_type = value;
      } else if (target === 'language') patch.language = value;
      else if (target === 'tone') patch.tone = value;
      else if (target === 'prompt_template') patch.prompt_template = value;
    }
    if (patch.name !== undefined && !patch.name) return apiJson({ error: 'Template name is required.' }, 400);
    if (patch.prompt_template !== undefined && !patch.prompt_template) return apiJson({ error: 'Template prompt is required.' }, 400);
    if (raw.variables !== undefined) patch.variables = readVariables(raw.variables);
    if (raw.isDefault !== undefined) patch.is_default = raw.isDefault === true;

    if (patch.is_default === true) {
      const { data: current, error: lookupError } = await c.db.from('growth_content_templates')
        .select('content_type').eq('id', id).eq('organization_id', orgId).maybeSingle();
      if (lookupError || !current) return apiJson({ error: 'Template update failed.' }, 400);
      const contentType = patch.content_type || current.content_type;
      if (!isContentType(String(contentType))) return apiJson({ error: 'Unsupported content type.' }, 400);
      const { error: resetError } = await c.db.from('growth_content_templates').update({ is_default: false, updated_at: patch.updated_at })
        .eq('organization_id', orgId).eq('content_type', contentType);
      if (resetError) return apiJson({ error: 'Could not update the default content template.' }, 500);
    }

    const { data, error } = await c.db.from('growth_content_templates').update(patch)
      .eq('id', id).eq('organization_id', orgId).select('*').maybeSingle();
    if (error || !data) return apiJson({ error: 'Template update failed.' }, 400);
    return apiJson({ template: data });
  } catch {
    return apiJson({ error: 'Invalid template update.' }, 400);
  }
}

export async function DELETE(req: NextRequest) {
  const c = await growthContext(req);
  if ('response' in c) return c.response;
  const orgId = req.nextUrl.searchParams.get('organizationId') || '';
  const id = req.nextUrl.searchParams.get('id') || '';
  if (!id || !await requireGrowthRole(c.db, c.userId, orgId, ['owner', 'manager'])) {
    return apiJson({ error: 'Workspace manager permission required.' }, 403);
  }
  const { error } = await c.db.from('growth_content_templates').delete().eq('id', id).eq('organization_id', orgId);
  return error ? apiJson({ error: 'Template could not be deleted.' }, 400) : apiJson({ deleted: true });
}
