import { NextRequest } from 'next/server';
import { apiJson, growthContext, requireGrowthFeature, requireGrowthRole } from '@/lib/growth-server';
import { createKnowledgeEmbeddings, knowledgeEmbeddingModel } from '@/lib/growth-knowledge-embeddings';

export const runtime = 'nodejs';
export const maxDuration = 30;
const MAX_BATCH = 64;

type ReindexRequest = { organizationId?: unknown; limit?: unknown };
type KnowledgeChunkRow = { id: string; document_id: string; content: string | null };
type ChunkUpdateRow = { id: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Re-embed previously indexed passages in a bounded, tenant-scoped batch. */
export async function POST(req: NextRequest) {
  const ctx = await growthContext(req);
  if ('response' in ctx) return ctx.response;
  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return apiJson({ error: 'Request body must contain valid JSON.' }, 400);
    }
    if (!isRecord(body)) return apiJson({ error: 'Request body must be a JSON object.' }, 400);
    const request = body as ReindexRequest;
    const organizationId = typeof request.organizationId === 'string' ? request.organizationId.trim() : '';
    if (!organizationId
      || !await requireGrowthRole(ctx.db, ctx.userId, organizationId, ['owner', 'manager'])
      || !await requireGrowthFeature(ctx.db, ctx.userId, organizationId, 'ai_employee')) {
      return apiJson({ error: 'Owner or manager Knowledge Hub permission is required.' }, 403);
    }

    const requested = request.limit === undefined || request.limit === null || request.limit === ''
      ? MAX_BATCH
      : Number(request.limit);
    if (!Number.isFinite(requested) || requested < 1) {
      return apiJson({ error: `Batch limit must be a number between 1 and ${MAX_BATCH}.` }, 400);
    }
    const limit = Math.min(MAX_BATCH, Math.floor(requested));
    const { data: chunks, error: selectError } = await ctx.db.from('growth_knowledge_chunks')
      .select('id,document_id,content')
      .eq('organization_id', organizationId)
      .is('embedding', null)
      .order('document_id', { ascending: true })
      .order('chunk_index', { ascending: true })
      .limit(limit);
    if (selectError) return apiJson({ error: 'Semantic re-indexing is unavailable. Apply the Knowledge Hub semantic retrieval migration first.' }, 503);
    const chunkRows = (chunks ?? []) as KnowledgeChunkRow[];
    if (!chunkRows.length) {
      return apiJson({ success: true, processed: 0, remaining: 0, complete: true, message: 'All current passages already have embeddings.' });
    }

    const generated = await createKnowledgeEmbeddings(ctx.db, organizationId, chunkRows.map((row) => row.content ?? ''));
    if (!generated.embeddings || generated.embeddings.length !== chunkRows.length) {
      return apiJson({ error: generated.reason || 'Embedding provider did not return every requested vector.', processed: 0, retryable: true }, 503);
    }

    let processed = 0;
    const affectedDocuments = new Set<string>();
    for (let index = 0; index < chunkRows.length; index++) {
      const row = chunkRows[index];
      const embedding = generated.embeddings[index];
      if (!embedding) {
        return apiJson({ error: 'Embedding provider returned an incomplete batch. Retry to finish remaining passages.', processed, retryable: true }, 503);
      }
      const { data, error } = await ctx.db.from('growth_knowledge_chunks').update({
        embedding, embedding_model: knowledgeEmbeddingModel, embedded_at: new Date().toISOString(),
      }).eq('id', row.id).eq('organization_id', organizationId).is('embedding', null).select('id');
      if (error) return apiJson({ error: 'Some embeddings were generated but could not be saved. Retry this operation to finish remaining passages.', processed, retryable: true }, 503);
      const updatedRows = (data ?? []) as ChunkUpdateRow[];
      if (updatedRows.length) { processed++; affectedDocuments.add(row.document_id); }
    }

    for (const documentId of affectedDocuments) {
      const [{ count: total }, { count: missing }] = await Promise.all([
        ctx.db.from('growth_knowledge_chunks').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).eq('document_id', documentId),
        ctx.db.from('growth_knowledge_chunks').select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).eq('document_id', documentId).is('embedding', null),
      ]);
      await ctx.db.from('growth_knowledge_documents').update({ embedding_status: (total || 0) > 0 && (missing || 0) === 0 ? 'complete' : 'pending' })
        .eq('id', documentId).eq('organization_id', organizationId);
    }

    const { count: remaining, error: remainingError } = await ctx.db.from('growth_knowledge_chunks')
      .select('id', { count: 'exact', head: true }).eq('organization_id', organizationId).is('embedding', null);
    if (remainingError) return apiJson({ error: 'Embeddings were saved, but remaining-work status could not be calculated.', processed, retryable: true }, 503);
    return apiJson({ success: true, processed, remaining: remaining || 0, complete: (remaining || 0) === 0, message: (remaining || 0) === 0 ? 'Knowledge Hub semantic re-indexing is complete.' : `Embedded ${processed} passages. Run again to process the next batch.` });
  } catch (error) {
    console.error('[growth/knowledge/reindex] Unexpected re-index failure', error);
    return apiJson({ error: 'Knowledge Hub re-indexing failed unexpectedly. Retry the operation.' }, 500);
  }
}
