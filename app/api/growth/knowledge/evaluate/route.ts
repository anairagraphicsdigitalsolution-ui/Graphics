import { NextRequest } from 'next/server';
import { apiJson, growthContext, requireGrowthFeature, requireGrowthRole } from '@/lib/growth-server';
import { retrieveKnowledgeChunks } from '@/lib/growth-knowledge-embeddings';

export const runtime = 'nodejs';
export const maxDuration = 60;

type EvaluationCase = {
  query: string;
  expectedDocumentIds: string[];
};
type KnowledgeDocumentLabel = {
  id: string;
  file_name: string;
};
type RetrievedKnowledgeRow = {
  document_id: string;
};
type EvaluationResult = {
  query: string;
  expectedDocumentIds: string[];
  rankedDocumentIds: string[];
  matchedDocumentIds: string[];
  hit: boolean;
  firstRelevantRank: number | null;
  recallAt8: number;
  retrieval: string;
};
type EvaluationMetrics = {
  testCases: number;
  hitRateAt8: number;
  meanReciprocalRankAt8: number;
  meanRecallAt8: number;
};
type SavedEvaluation = {
  id: string;
  created_at: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeEvaluationCases(value: unknown): EvaluationCase[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const normalized: EvaluationCase[] = [];
  for (const candidate of value.slice(0, 20)) {
    if (!isRecord(candidate)) return null;
    const query = typeof candidate.query === 'string' ? candidate.query.trim().slice(0, 500) : '';
    if (!Array.isArray(candidate.expectedDocumentIds)) return null;
    const expectedDocumentIds = Array.from(new Set(candidate.expectedDocumentIds
      .filter((id): id is string => typeof id === 'string')
      .map((id) => id.trim())
      .filter(Boolean))).slice(0, 10);
    if (query.length < 2 || expectedDocumentIds.length === 0) return null;
    normalized.push({ query, expectedDocumentIds });
  }
  return normalized;
}

function normalizeRetrievedRows(value: unknown): RetrievedKnowledgeRow[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((candidate): RetrievedKnowledgeRow[] => {
    if (!isRecord(candidate) || typeof candidate.document_id !== 'string') return [];
    return [{ document_id: candidate.document_id }];
  });
}

/** Owner/manager retrieval evaluation against explicitly-labelled documents in this tenant only. */
export async function POST(req: NextRequest) {
  const ctx = await growthContext(req);
  if ('response' in ctx) return ctx.response;
  try {
    const body: unknown = await req.json();
    if (!isRecord(body)) return apiJson({ error: 'Evaluation request must be a JSON object.' }, 400);
    const organizationId = typeof body.organizationId === 'string' ? body.organizationId.trim() : '';
    const cases = Array.isArray(body.cases) ? body.cases.slice(0, 20) : [];
    const normalized = normalizeEvaluationCases(cases);
    if (!organizationId || !normalized) {
      return apiJson({ error: 'Workspace and 1–20 valid labelled test cases are required.' }, 400);
    }
    if (!await requireGrowthRole(ctx.db, ctx.userId, organizationId, ['owner', 'manager'])
      || !await requireGrowthFeature(ctx.db, ctx.userId, organizationId, 'ai_employee')) {
      return apiJson({ error: 'Owner or manager Knowledge Hub permission is required.' }, 403);
    }

    const allExpected = Array.from(new Set(normalized.flatMap((item) => item.expectedDocumentIds)));
    const { data: documentData, error: docError } = await ctx.db.from('growth_knowledge_documents')
      .select('id,file_name').eq('organization_id', organizationId).in('id', allExpected);
    if (docError) return apiJson({ error: 'Expected document labels could not be validated.' }, 503);
    const documents = (documentData ?? []) as KnowledgeDocumentLabel[];
    const owned = new Set(documents.map((document) => document.id));
    if (allExpected.some((id) => !owned.has(id))) {
      return apiJson({ error: 'Every expected document must belong to this workspace.' }, 400);
    }

    const results: EvaluationResult[] = [];
    let hits = 0;
    let reciprocalRankTotal = 0;
    let recallTotal = 0;
    for (const item of normalized) {
      const retrieval = await retrieveKnowledgeChunks(ctx.db, organizationId, item.query, 8);
      if (retrieval.error) return apiJson({ error: 'Knowledge retrieval failed during evaluation.' }, 503);
      const rows = normalizeRetrievedRows(retrieval.data as unknown);
      const rankedDocumentIds = rows.map((row) => row.document_id);
      const expected = new Set(item.expectedDocumentIds);
      const matched = Array.from(new Set(rankedDocumentIds.filter((id) => expected.has(id))));
      const firstRank = rankedDocumentIds.findIndex((id) => expected.has(id));
      const recall = matched.length / expected.size;
      if (firstRank >= 0) {
        hits++;
        reciprocalRankTotal += 1 / (firstRank + 1);
      }
      recallTotal += recall;
      results.push({
        query: item.query,
        expectedDocumentIds: item.expectedDocumentIds,
        rankedDocumentIds,
        matchedDocumentIds: matched,
        hit: firstRank >= 0,
        firstRelevantRank: firstRank < 0 ? null : firstRank + 1,
        recallAt8: Number(recall.toFixed(4)),
        retrieval: retrieval.mode,
      });
    }

    const count = normalized.length;
    const metrics: EvaluationMetrics = {
      testCases: count,
      hitRateAt8: Number((hits / count).toFixed(4)),
      meanReciprocalRankAt8: Number((reciprocalRankTotal / count).toFixed(4)),
      meanRecallAt8: Number((recallTotal / count).toFixed(4)),
    };
    const { data: savedData, error: saveError } = await ctx.db.from('growth_knowledge_retrieval_evaluations').insert({
      organization_id: organizationId,
      created_by: ctx.userId,
      metrics,
      test_cases: results,
    }).select('id,created_at').single();
    if (saveError || !savedData) {
      return apiJson({ error: 'Evaluation ran but its audit record could not be saved.' }, 503);
    }
    const saved = savedData as SavedEvaluation;
    return apiJson({
      success: true,
      evaluationId: saved.id,
      createdAt: saved.created_at,
      metrics,
      results,
      note: 'Metrics use the expected document labels you supplied. They evaluate retrieval ranking, not answer correctness.',
    });
  } catch {
    return apiJson({ error: 'Invalid Knowledge Hub evaluation request.' }, 400);
  }
}
