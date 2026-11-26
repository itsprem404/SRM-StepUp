export type StudyView =
  | 'subjects'
  | 'hub'
  | 'priority'
  | 'rescue'
  | 'notes'
  | 'pyqs'
  | 'mock'
  | 'flashcards'
  | 'cheatsheet'
  | 'endgame'
  | 'resources';

export interface SubjectEntry {
  id: string;
  semester: number;
  code: string;
  shortName: string;
  name: string;
  description: string;
  folderName: string;
  ready: boolean;
  folderExists: boolean;
  stats: {
    files: number;
    topics: number;
    noteTopics: number;
    endgamePapers: number;
  } | null;
}

export interface SubjectsDirectoryResponse {
  kitRoot: string;
  subjects: SubjectEntry[];
}

export interface UnitInfo {
  id: number;
  code: string;
  title: string;
  hours: number;
  syllabusText: string;
}

export interface SyllabusData {
  courseCode: string;
  courseName: string;
  institution: string;
  examPattern: {
    durationMinutes: number;
    omrMinutes: number;
    maxMarks: number;
    sections: { name: string; rule: string }[];
  };
  papersAnalyzed: string[];
  units: UnitInfo[];
}

export interface TopicItem {
  id: string;
  unit: number;
  title: string;
  stars: number;
  paperCount: number;
  totalPapers: number;
  papers: string[];
  marksPattern: string;
  summary: string;
}

export interface McqItem {
  id: string;
  unit: number;
  topicId: string;
  paper: string;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface LongQuestionItem {
  id: string;
  unit: number;
  topicId: string;
  marks: number;
  paper: string;
  question: string;
  simpleIntuition?: string;
  outline: string[];
  code?: string;
}

export interface NoteSection {
  id: string;
  topicId: string;
  heading: string;
  simpleIntuition?: string;
  summary: string;
  keyPoints?: string[];
  table?: { headers: string[]; rows: string[][] };
  codeTitle?: string;
  code?: string;
  examTip?: string;
}

export interface UnitNote {
  unit: number;
  title: string;
  subtitle: string;
  paperFrequencyNote?: string;
  overview?: string;
  sections: NoteSection[];
}

export interface FlashcardItem {
  id: string;
  unit: number;
  stars: number;
  tag: string;
  front: string;
  back: string;
}

export interface CheatsheetData {
  title: string;
  subtitle: string;
  priorityPath: { unit: number; topics: string[] }[];
  complexityTable: { ds: string; time: string; space: string; note: string }[];
  formulas: string[];
  codeSnippets: { title: string; code: string }[];
  mustKnowMcqLines: string[];
}

export interface EndgameMcq {
  qNo: number;
  unit: number;
  source: string;
  question: string;
  options: string[];
  answerIndex: number;
  answerExplanation: string;
}

export interface EndgameLongPrompt {
  source: string;
  prompt: string;
  simpleIntuition?: string;
  answerSteps?: string[];
  answerKey?: string;
  code?: string;
}

export interface EndgamePartBItem {
  qNo: number;
  unit: number;
  marks: number;
  a: EndgameLongPrompt;
  b: EndgameLongPrompt;
}

export interface EndgamePaper {
  id: string;
  setName: string;
  subtitle: string;
  durationMinutes: number;
  omrMinutes: number;
  maxMarks: number;
  partA: EndgameMcq[];
  partB: EndgamePartBItem[];
  partC: {
    marks: number;
    q26: EndgameLongPrompt;
    q27: EndgameLongPrompt;
  };
}

export interface ResourceFileMeta {
  id: string;
  name: string;
  relativePath: string;
  category: string;
  ext: string;
  sizeBytes: number;
  status: string;
  pagesOrSlides: number;
  excerpt: string;
  charCount: number;
  matchSnippet?: string;
}

export interface ProgressState {
  completedUnits: number[];
  completedTopics: string[];
  masteredFlashcards: string[];
  mockHistory: { date: string; mode: string; score: number; total: number }[];
  endgameAttempts: Record<string, { score: number; totalMcq: number; submittedAt: string }>;
  updatedAt?: string;
}

export interface KitOverviewResponse {
  syllabus: SyllabusData;
  topics: TopicItem[];
  counts: {
    topics: number;
    highPriorityTopics: number;
    mcqs: number;
    longQuestions: number;
    flashcards: number;
    endgamePapers: number;
    totalResourceFiles: number;
  };
  resourcesSummary: {
    totalFiles: number;
    byCategory: Record<string, number>;
    byStatus: Record<string, number>;
    generatedAt: string;
  };
  progress: ProgressState;
}

export interface CodeLabTestCase {
  label: string;
  input: string;
  expectedOutput: string;
}

export interface CodeLabLockQuestion {
  q: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface CodeLabChallenge {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prompt: string;
  hint: string;
  pseudocode: string;
  starterCode: string;
  solutionCode: string;
  testCases: CodeLabTestCase[];
  lockQuestions: CodeLabLockQuestion[];
}

export interface CodeLabsResponse {
  challenges: Record<string, CodeLabChallenge>;
  aliases: Record<string, string>;
}

export interface CodeRunTestResult {
  label: string;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  runtimeMs?: number;
  stderr?: string;
}

export interface CodeRunResponse {
  ok: boolean;
  engine?: string;
  compileError: string | null;
  stdout?: string;
  stderr?: string;
  runtimeMs?: number;
  results?: CodeRunTestResult[];
}
