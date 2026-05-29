import { CheckIcon, LoaderIcon, CircleIcon } from 'lucide-react';
import { useState } from 'react';
import type { ThinkingStep } from '../types';

interface ThinkingProcessProps {
  steps: ThinkingStep[];
}

export default function ThinkingProcess({ steps = [] }: ThinkingProcessProps) {
  const [sqlExpanded, setSqlExpanded] = useState(false);
  return (
    <div data-cmp="ThinkingProcess" className="relative pl-5">
      {/* Left 1px blue rule — the Swiss differentiator */}
      <div className="absolute left-0 top-0 bottom-0 w-px bg-primary opacity-30" />
      <div className="space-y-2">
        {steps.map((step) => (
          <div key={step.id} className="flex items-start gap-2.5">
            <div className="mt-0.5 shrink-0">
              {step.status === 'done' && (
                <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                  <CheckIcon className="w-2.5 h-2.5 text-primary-foreground" />
                </div>
              )}
              {step.status === 'active' && (
                <div className="w-4 h-4 rounded-full border border-primary flex items-center justify-center">
                  <LoaderIcon className="w-2.5 h-2.5 text-primary animate-spin" />
                </div>
              )}
              {step.status === 'pending' && (
                <div className="w-4 h-4 rounded-full border border-border flex items-center justify-center">
                  <CircleIcon className="w-2 h-2 text-muted-foreground" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className={`text-[15px] font-semibold ${
                  step.status === 'done' ? 'text-foreground' :
                  step.status === 'active' ? 'text-primary' :
                  'text-muted-foreground'
                }`}>
                  {step.label}
                </span>
                {step.status === 'active' && (
                  <span className="text-[15px] text-muted-foreground">{step.detail}</span>
                )}
              </div>
              {step.status === 'done' && (
                <div className="mt-0.5 space-y-1.5">
                  <p className="text-[15px] text-muted-foreground leading-relaxed">{step.detail}</p>
                  {step.tags && step.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {step.tags.map((tag) => (
                        <span key={tag} className="inline-block px-1.5 py-0.5 rounded-sm bg-secondary text-secondary-foreground text-xs font-mono leading-none">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  {step.code && (step.id === 3 && step.status === 'done' ? (
                    <>
                      {!sqlExpanded ? (
                        <button
                          onClick={() => setSqlExpanded(true)}
                          className="inline-block px-1.5 py-0.5 rounded-sm bg-secondary text-secondary-foreground text-xs font-mono leading-none hover:opacity-80 transition-opacity"
                        >
                          展开 SQL
                        </button>
                      ) : (
                        <>
                          <div className="rounded-sm border border-border overflow-hidden">
                            <div className="flex items-center justify-between px-2.5 py-1 bg-muted border-b border-border">
                              <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">{step.code.lang}</span>
                            </div>
                            <pre className="px-3 py-2.5 text-xs font-mono leading-relaxed text-foreground bg-background overflow-x-auto whitespace-pre">
                              {step.code.content}
                            </pre>
                          </div>
                          <button
                            onClick={() => setSqlExpanded(false)}
                            className="mt-1 inline-block px-1.5 py-0.5 rounded-sm bg-secondary text-secondary-foreground text-xs font-mono leading-none hover:opacity-80 transition-opacity"
                          >
                            收起 SQL
                          </button>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="rounded-sm border border-border overflow-hidden">
                      <div className="flex items-center justify-between px-2.5 py-1 bg-muted border-b border-border">
                        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">{step.code.lang}</span>
                      </div>
                      <pre className="px-3 py-2.5 text-xs font-mono leading-relaxed text-foreground bg-background overflow-x-auto whitespace-pre">
                        {step.code.content}
                      </pre>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
