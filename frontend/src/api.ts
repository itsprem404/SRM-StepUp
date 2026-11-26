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
  getOverview: () => fetchJson<KitOverviewResponse>('/api/kit/overview'),
  getNotes: (unit?: number) =>
    fetchJson<UnitNote[]>(unit ? `/api/notes?unit=${unit}` : '/api/notes'),
  getPyqs: (unit?: number, topicId?: string) => {
    const params = new URLSearchParams();
    if (unit) params.set('unit', String(unit));
    if (topicId) params.set('topicId', topicId);
    const qs = params.toString();
    return fetchJson<{ mcqs: McqItem[]; longQuestions: LongQuestionItem[] }>(
      qs ? `/api/pyqs?${qs}` : '/api/pyqs'
    );
  },
  getMockTest: (unit: number | 'all') =>
    fetchJson<{ mode: string; durationSeconds: number; questions: McqItem[] }>(
      `/api/mock-test?unit=${unit}`
    ),
  getFlashcards: (unit: number | 'all', highPriority: boolean) =>
    fetchJson<FlashcardItem[]>(
      `/api/flashcards?unit=${unit}&highPriority=${highPriority}`
    ),
  getCheatsheet: () => fetchJson<CheatsheetData>('/api/cheatsheet'),
  getEndgame: () => fetchJson<EndgamePaper[]>('/api/endgame'),
  updateProgress: (patch: Partial<ProgressState>) =>
    fetchJson<ProgressState>('/api/progress', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }),
  getResources: (q: string, category: string) =>
    fetchJson<{
      totalFiles: number;
      byCategory: Record<string, number>;
      byStatus: Record<string, number>;
      generatedAt: string;
      files: ResourceFileMeta[];
    }>(`/api/resources?q=${encodeURIComponent(q)}&category=${encodeURIComponent(category)}`),
  rescanResources: () =>
    fetchJson<{ ok: boolean }>('/api/extract/rescan', { method: 'POST' }),
  getCodeLabs: () => fetchJson<CodeLabsResponse>('/api/code-labs'),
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
