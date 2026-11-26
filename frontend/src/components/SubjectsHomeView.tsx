import { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FolderPlus,
  GraduationCap,
  Layers,
  ListOrdered,
  ScrollText,
  X,
} from 'lucide-react';
import { api } from '../api';
import type { StudyView, SubjectEntry } from '../types';
import SpotlightCard from './ui/SpotlightCard';

interface SubjectsHomeViewProps {
  onOpenSubject: (subjectId: string, targetView?: StudyView) => void;
}

const SEMESTERS = [1, 3, 4, 5, 7];

export default function SubjectsHomeView({ onOpenSubject }: SubjectsHomeViewProps) {
  const [subjects, setSubjects] = useState<SubjectEntry[]>([]);
  const [kitRoot, setKitRoot] = useState('');
  const [selectedSem, setSelectedSem] = useState<number | 'all'>('all');
  const [pendingSubject, setPendingSubject] = useState<SubjectEntry | null>(null);

  useEffect(() => {
    api
      .getSubjects()
      .then((res) => {
        setSubjects(res.subjects);
        setKitRoot(res.kitRoot);
      })
      .catch(console.error);
  }, []);

  const readySubjects = subjects.filter((s) => s.ready);
  const visibleSemesters =
    selectedSem === 'all' ? SEMESTERS : SEMESTERS.filter((s) => s === selectedSem);

  return (
    <div className="space-y-8 pb-16">
      {/* Monochrome Hero matching Screenshot 7 */}
      <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-widest text-zinc-500">
              SRM B.Tech CSE • End-Sem Revision
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-5xl">
              Subject Prep Kits.
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 sm:text-base">
              Find the topics that repeat across past SRM papers, study full unit notes or global priority order, and practice 75-mark ENDGAME mocks.
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 text-xs">
            <div className="font-bold text-zinc-900">
              {readySubjects.length} Kit Ready · {subjects.length - readySubjects.length} Queued
            </div>
            <p className="max-w-xs leading-relaxed text-zinc-600">
              Paid sites &amp; SRM portals require student login, so each subject kit is built strictly from real files you upload into your workspace.
            </p>
          </div>
        </div>
      </section>

      {/* Your Kits (Ready Subjects Quick Access) */}
      <section className="space-y-3">
        <div className="flex items-baseline gap-2.5">
          <h2 className="text-xl font-extrabold text-zinc-950">Your kits</h2>
          <span className="text-xs font-semibold text-zinc-500">
            {readySubjects.length} ready
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {readySubjects.map((subj) => (
            <SpotlightCard
              key={subj.id}
              className="border border-zinc-300 bg-white p-6"
            >
              <div className="flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-md bg-zinc-900 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      Semester {subj.semester} · {subj.code}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Kit Ready
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-zinc-950">
                    {subj.name}
                  </h3>
                  <p className="text-xs leading-relaxed text-zinc-600">
                    {subj.description}
                  </p>
                  {subj.stats && (
                    <p className="pt-1 text-[11px] font-semibold text-zinc-500">
                      {subj.stats.files} resource files · {subj.stats.noteTopics} note topics · {subj.stats.endgamePapers} ENDGAME sets
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenSubject(subj.id, 'hub')}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-zinc-800"
                  >
                    Open kit
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSubject(subj.id, 'notes')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                  >
                    <BookOpen className="h-3 w-3" />
                    Notes
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSubject(subj.id, 'priority')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                  >
                    <ListOrdered className="h-3 w-3" />
                    Priority
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSubject(subj.id, 'cheatsheet')}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-zinc-400 hover:text-zinc-950"
                  >
                    <ScrollText className="h-3 w-3" />
                    Cheatsheet
                  </button>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* Semester Filter Bar */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 pb-4">
          <button
            type="button"
            onClick={() => setSelectedSem('all')}
            className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition ${
              selectedSem === 'all'
                ? 'bg-zinc-900 text-white'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
            }`}
          >
            All Semesters
          </button>
          {SEMESTERS.map((sem) => (
            <button
              key={sem}
              type="button"
              onClick={() => setSelectedSem(sem)}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-bold transition ${
                selectedSem === sem
                  ? 'bg-zinc-900 text-white'
                  : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950'
              }`}
            >
              Semester {sem}
            </button>
          ))}
        </div>

        {/* Semester-Wise Subject Cards */}
        <div className="space-y-8">
          {visibleSemesters.map((sem) => {
            const semSubjects = subjects.filter((s) => s.semester === sem);
            if (semSubjects.length === 0) return null;

            return (
              <div key={sem} className="space-y-3">
                <div className="flex items-center gap-2.5">
                  <GraduationCap className="h-4 w-4 text-zinc-700" />
                  <h2 className="text-lg font-extrabold text-zinc-950">
                    Semester {sem}
                  </h2>
                  <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-600">
                    {semSubjects.length} subjects
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {semSubjects.map((subj) => (
                    <div
                      key={subj.id}
                      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 transition ${
                        subj.ready
                          ? 'border-zinc-900 shadow-xs'
                          : 'border-zinc-200 hover:border-zinc-300'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                          <span className="rounded bg-zinc-100 px-2 py-0.5 text-zinc-700">
                            {subj.code}
                          </span>
                          {subj.ready ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2.5 py-0.5 text-white">
                              Ready
                            </span>
                          ) : (
                            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-zinc-500">
                              Awaiting Files
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-extrabold text-zinc-950">
                          {subj.name}
                        </h3>
                        <p className="text-xs leading-relaxed text-zinc-600">
                          {subj.description}
                        </p>
                      </div>

                      <div className="mt-5 pt-2">
                        {subj.ready ? (
                          <button
                            type="button"
                            onClick={() => onOpenSubject(subj.id, 'hub')}
                            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-zinc-800"
                          >
                            Open {subj.shortName} Prep Kit
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPendingSubject(subj)}
                            className="inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-700 transition hover:border-zinc-400 hover:bg-white hover:text-zinc-950"
                          >
                            <FolderPlus className="h-3.5 w-3.5" />
                            Upload {subj.shortName} Resources
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal / Guide for Uploading a New Subject Folder */}
      {pendingSubject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-bold text-zinc-700">
                  Semester {pendingSubject.semester} · {pendingSubject.code}
                </span>
                <h2 className="text-lg font-extrabold text-zinc-950">
                  Add Resources for {pendingSubject.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPendingSubject(null)}
                aria-label="Close modal"
                className="cursor-pointer rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-zinc-600">
              <p>
                To keep every star rating, paper tag, and answer key 100% accurate from real SRM papers, place your {pendingSubject.shortName} files inside:
              </p>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 font-mono text-[11px] font-semibold text-zinc-900">
                {kitRoot ? `${kitRoot}\\${pendingSubject.folderName}` : `D:\\COLLEGE\\SRM sub\\DSA\\KIT\\${pendingSubject.folderName}`}
              </div>
              <div className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-3.5">
                <div className="mb-1 flex items-center gap-1.5 font-bold text-zinc-900">
                  <Layers className="h-3.5 w-3.5" />
                  Recommended Subfolders
                </div>
                <ul className="space-y-1 text-zinc-600">
                  <li>• <code className="font-mono">Syllabus.pdf</code> &amp; <code className="font-mono">PYQ/</code> (past end-sem papers)</li>
                  <li>• <code className="font-mono">Unit 1/</code> .. <code className="font-mono">Unit 5/</code> (PPTX/PDF notes)</li>
                  <li>• <code className="font-mono">CTS/</code> &amp; <code className="font-mono">LAB/</code> (optional)</li>
                </ul>
              </div>
              <p>
                Once you drop the folder and tell me, I&apos;ll extract the papers and unlock the full {pendingSubject.shortName} Prep Kit here.
              </p>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setPendingSubject(null)}
                className="cursor-pointer rounded-xl bg-zinc-900 px-4 py-2 text-xs font-bold text-white hover:bg-zinc-800"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
