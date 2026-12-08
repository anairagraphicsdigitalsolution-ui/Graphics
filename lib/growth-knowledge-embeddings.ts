import type { SupabaseClient } from '@supabase/supabase-js';
import { getWorkspaceIntegration } from '@/lib/growth-integrations';
import { consumeGrowthQuota } from '@/lib/growth-quota';
import { estimateOpenAICost } from '@/lib/growth-cost';

const EMBEDDING_MODEL = 'text-embedding-3-small';
const EMBEDDING_DIMENSIONS = 1536;

type JsonRecord = Record<string, unknown>;
interface EmbeddingRow { index: number; embedding: number[] }

function asRecord(value: unknown): JsonRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as JsonRecord
    : {};
}

function asNumber(value: unknown): number {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

async function getEmbeddingKey(db: SupabaseClient, organizationId: string) {
  const integration = await getWorkspaceIntegration(db, organizationId, 'openai');
  return String(integration.credentials.api_key || process.env.OPENAI_API_KEY || '').trim();
}

export async function createKnowledgeEmbeddings(db: SupabaseClient, organizationId: string, texts: string[]) {
  const key = await getEmbeddingKey(db, organizationId);
  if (!key || !texts.length) return { embeddings: null as number[][] | null, model: EMBEDDING_MODEL, reason: key ? 'empty_input' : 'openai_not_configured' };
  const output: number[][] = [];
  // Bounded batches avoid provider payload/time limits for large documents.
  for (let offset = 0; offset < texts.length; offset += 64) {
    const quota = await consumeGrowthQuota(db, organizationId, 'ai_messages', 1, undefined, { operation: 'knowledge_embedding', model: EMBEDDING_MODEL });
    if (!quota.allowed) return { embeddings: null as number[][] | null, model: EMBEDDING_MODEL, reason: 'workspace_ai_quota_exceeded' };
    const batch = texts.slice(offset, offset + 64).map((text) => text.slice(0, 8000));
    const response = await fetch('https://api.openai.com/v1/embeddings', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({ model: EMBEDDING_MODEL, dimensions: EMBEDDING_DIMENSIONS, input: batch }),
    });
    const payload = asRecord(await response.json().catch(() => ({})));
    if (!response.ok) {
      const error = asRecord(payload.error);
      return { embeddings: null as number[][] | null, model: EMBEDDING_MODEL, reason: String(error.message || 'embedding_provider_error').slice(0, 240) };
    }
    const usage = asRecord(payload.usage);
    const promptTokens = asNumber(usage.prompt_tokens);
    const { error: usageError } = await db.from('growth_usage_logs').insert({ organization_id: organizationId, provider: 'openai', model: EMBEDDING_MODEL, operation: 'knowledge_embedding', input_units: promptTokens, output_units: 0, estimated_cost: estimateOpenAICost(EMBEDDING_MODEL, promptTokens, 0) });
    if (usageError) console.error('[growth-knowledge-embeddings] Usage log insert failed', usageError.message);
    const rawRows: unknown[] = Array.isArray(payload.data) ? payload.data : [];
    if (rawRows.length !== batch.length) return { embeddings: null as number[][] | null, model: EMBEDDING_MODEL, reason: 'embedding_count_mismatch' };
    const rows: EmbeddingRow[] = rawRows.map((raw) => {
      const row = asRecord(raw);
      return {
        index: asNumber(row.index),
        embedding: Array.isArray(row.embedding) ? row.embedding.map(asNumber) : [],
      };
    }).sort((a, b) => a.index - b.index);
    for (const row of rows) {
      const vector = row.embedding;
      if (vector.length !== EMBEDDING_DIMENSIONS || vector.some((number) => !Number.isFinite(number))) return { embeddings: null as number[][] | null, model: EMBEDDING_MODEL, reason: 'invalid_embedding_vector' };
      output.push(vector);
    }
  }
  return { embeddings: output, model: EMBEDDING_MODEL, reason: null as string | null };
}

export async function retrieveKnowledgeChunks(db: SupabaseClient, organizationId: string, query: string, limit = 8) {
  const generated = await createKnowledgeEmbeddings(db, organizationId, [query]);
  if (generated.embeddings?.[0]) {
    const { data, error } = await db.rpc('match_growth_knowledge_chunks', {
      p_organization_id: organizationId, p_embedding: generated.embeddings[0], p_match_count: limit, p_min_similarity: 0.18,
    });
    if (!error && Array.isArray(data) && data.length) return { data, mode: 'hybrid_semantic', semantic: true };
  }
  const safeQuery = query.replace(/[&|!():*<>]/g, ' ').replace(/\s+/g, ' ').trim();
  const { data, error } = await db.from('growth_knowledge_chunks')
    .select('id,document_id,chunk_index,content,document:growth_knowledge_documents!inner(id,file_name,mime_type,created_at)')
    .eq('organization_id', organizationId).textSearch('search_vector', safeQuery, { type: 'websearch', config: 'simple' }).limit(limit);
  return { data: data || [], error, mode: 'postgres_full_text', semantic: false };
}

export const knowledgeEmbeddingModel = EMBEDDING_MODEL;
