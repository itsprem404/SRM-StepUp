import type {
  CheatsheetData,
  CodeLabsResponse,
  CodeLabTestCase,
  CodeRunResponse,
  EndgamePaper,
  FlashcardItem,
  KitOverviewResponse,
  LongQuestionItem,
  McqItem,
  ProgressState,
  ResourceFileMeta,
  SubjectsDirectoryResponse,
  UnitNote,
} from './types';

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    throw new Error(`API error ${res.status} for ${url}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  getSubjects: () => fetchJson<SubjectsDirectoryResponse>('/api/subjects'),
  getOverview: (subjectId = 'dsa') =>
    fetchJson<KitOverviewResponse>(`/api/kit/overview?subject=${encodeURIComponent(subjectId)}`),
  getNotes: (unit?: number, subjectId = 'dsa') => {
    const params = new URLSearchParams({ subject: subjectId });
    if (unit) params.set('unit', String(unit));
    return fetchJson<UnitNote[]>(`/api/notes?${params.toString()}`);
  },
  getPyqs: (unit?: number, topicId?: string, subjectId = 'dsa') => {
    const params = new URLSearchParams({ subject: subjectId });
    if (unit) params.set('unit', String(unit));
    if (topicId) params.set('topicId', topicId);
    return fetchJson<{ mcqs: McqItem[]; longQuestions: LongQuestionItem[] }>(
      `/api/pyqs?${params.toString()}`
    );
  },
  getMockTest: (unit: number | 'all', subjectId = 'dsa') =>
    fetchJson<{ mode: string; durationSeconds: number; questions: McqItem[] }>(
      `/api/mock-test?unit=${unit}&subject=${encodeURIComponent(subjectId)}`
    ),
  getFlashcards: (unit: number | 'all', highPriority: boolean, subjectId = 'dsa') =>
    fetchJson<FlashcardItem[]>(
      `/api/flashcards?unit=${unit}&highPriority=${highPriority}&subject=${encodeURIComponent(subjectId)}`
    ),
  getCheatsheet: (subjectId = 'dsa') =>
    fetchJson<CheatsheetData>(`/api/cheatsheet?subject=${encodeURIComponent(subjectId)}`),
  getEndgame: (subjectId = 'dsa') =>
    fetchJson<EndgamePaper[]>(`/api/endgame?subject=${encodeURIComponent(subjectId)}`),
  updateProgress: (patch: Partial<ProgressState>, subjectId = 'dsa') =>
    fetchJson<ProgressState>(`/api/progress?subject=${encodeURIComponent(subjectId)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),
  getResources: (q: string, category: string, subjectId = 'dsa') =>
    fetchJson<{
      totalFiles: number;
      byCategory: Record<string, number>;
      byStatus: Record<string, number>;
      generatedAt: string;
      files: ResourceFileMeta[];
    }>(`/api/resources?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}&subject=${encodeURIComponent(subjectId)}`),
  rescanResources: (subjectId = 'dsa') =>
    fetchJson<{ ok: boolean }>(`/api/extract/rescan?subject=${encodeURIComponent(subjectId)}`, {
      method: 'POST',
    }),
  getCodeLabs: (subjectId = 'dsa') =>
    fetchJson<CodeLabsResponse>(`/api/code-labs?subject=${encodeURIComponent(subjectId)}`),
  runCode: (payload: {
    code: string;
    stdin?: string;
    testCases?: CodeLabTestCase[] | null;
  }) =>
    fetchJson<CodeRunResponse>('/api/code/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }),
};
