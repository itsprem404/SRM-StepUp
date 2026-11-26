import { useState } from 'react';
import { Check, Code2, Copy, FileText, Play } from 'lucide-react';
import type { CodeLabChallenge } from '../../types';

interface CodeBlockProps {
  title?: string;
  code: string;
  pseudocode?: string;
  challenge?: CodeLabChallenge;
  onTryYourself?: (challenge: CodeLabChallenge) => void;
  compact?: boolean;
}

export default function CodeBlock({
  title = 'C Implementation',
  code,
  pseudocode,
  challenge,
  onTryYourself,
  compact = false,
}: CodeBlockProps) {
  const [mode, setMode] = useState<'c' | 'pseudo'>('c');
  const [copied, setCopied] = useState(false);

  const resolvedPseudo = pseudocode || challenge?.pseudocode;
  const activeText = mode === 'pseudo' && resolvedPseudo ? resolvedPseudo : code;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950 text-zinc-100">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 bg-zinc-900 px-3.5 py-2">
        <div className="flex items-center gap-2">
          <Code2 className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          <span className="font-mono text-[11px] font-semibold text-zinc-200">
            {title}
          </span>
        </div>

        <div className="no-print flex flex-wrap items-center gap-1.5">
          {resolvedPseudo && (
            <div className="inline-flex rounded-lg border border-zinc-700 bg-zinc-950 p-0.5">
              <button
                type="button"
                onClick={() => setMode('c')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  mode === 'c'
                    ? 'bg-zinc-200 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                C Code
              </button>
              <button
                type="button"
                onClick={() => setMode('pseudo')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  mode === 'pseudo'
                    ? 'bg-zinc-200 text-zinc-950'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <FileText className="h-3 w-3" />
                Pseudocode
              </button>
            </div>
          )}

          {challenge && onTryYourself && (
            <button
              type="button"
              onClick={() => onTryYourself(challenge)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-zinc-950 transition-colors hover:bg-zinc-200"
            >
              <Play className="h-3 w-3 fill-current" />
              Try Yourself
            </button>
          )}

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1 text-[11px] font-semibold text-zinc-200 transition-colors hover:bg-zinc-700"
          >
            {copied ? (
              <>
                <Check className="h-3 w-3 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" />
                {compact ? 'Copy' : mode === 'pseudo' ? 'Copy Pseudo' : 'Copy C'}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Weak-student helper strip (fixed single-line height prevents layout shift) */}
      {resolvedPseudo && (
        <div className="no-print flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800/80 bg-zinc-900/50 px-3.5 py-1.5 text-[11px] text-zinc-400">
          {mode === 'c' ? (
            <span>
              Can&apos;t memorize C syntax?{' '}
              <button
                type="button"
                onClick={() => setMode('pseudo')}
                className="cursor-pointer font-semibold text-zinc-200 underline underline-offset-2 hover:text-white"
              >
                Switch to Pseudocode
              </button>{' '}
              to learn the logic first.
            </span>
          ) : (
            <span>
              Plain-English Pseudocode — easier to recall and convert to C in the exam.{' '}
              <button
                type="button"
                onClick={() => setMode('c')}
                className="cursor-pointer font-semibold text-zinc-200 underline underline-offset-2 hover:text-white"
              >
                Back to C Code
              </button>
            </span>
          )}
        </div>
      )}

      <pre
        className={`overflow-x-auto font-mono leading-relaxed text-zinc-100 ${
          compact ? 'p-3 text-[11px]' : 'p-4 text-xs'
        }`}
      >
        <code>{activeText}</code>
      </pre>
    </div>
  );
}
