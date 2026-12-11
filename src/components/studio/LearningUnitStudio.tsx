import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  Headphones,
  Layers,
  Network,
  X,
} from 'lucide-react';
import { SUBJECT_MAP } from '../../constants/subjects';
import type { TestItem } from '../../types';
import { FlashcardsModule } from './FlashcardsModule';
import { MediaAndSlidesModule } from './MediaAndSlidesModule';
import { MindmapModule } from './MindmapModule';
import { PracticeTestModule } from './PracticeTestModule';
import { SummaryModule } from './SummaryModule';

interface LearningUnitStudioProps {
  test: TestItem;
  onClose: () => void;
}

type StudioStepId =
  | 'media'
  | 'summary'
  | 'mindmap'
  | 'flashcards'
  | 'practice';

const STUDIO_STEPS: {
  id: StudioStepId;
  number: string;
  label: string;
  comfortNote: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'media',
    number: '01',
    label: 'Audio, Video & Folien',
    comfortNote: 'Zuerst anhören & alle 12 PowerPoint-Folien 1:1 ansehen',
    icon: Headphones,
  },
  {
    id: 'summary',
    number: '02',
    label: 'Lernzusammenfassung',
    comfortNote: 'Alle Prüfungsfakten, B-K-B/K-S-M-S-K & Latein-Begriffe',
    icon: BookOpen,
  },
  {
    id: 'mindmap',
    number: '03',
    label: 'Mindmap',
    comfortNote: 'Zusammenhänge vernetzen & in NotebookLM öffnen',
    icon: Network,
  },
  {
    id: 'flashcards',
    number: '04',
    label: 'Karteikarten',
    comfortNote: 'Grün (Leicht) · Orange (Mittel) · Rot (Schwer)',
    icon: Layers,
  },
  {
    id: 'practice',
    number: '05',
    label: 'Probetests & Note',
    comfortNote: 'Mehrere Varianten + Maskottchen-Notenauswertung',
    icon: ClipboardCheck,
  },
];

export function LearningUnitStudio({ test, onClose }: LearningUnitStudioProps) {
  const [activeStep, setActiveStep] = useState<StudioStepId>('media');
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const unit = test.unit;
  if (!unit) return null;

  const subjectMeta = SUBJECT_MAP[test.subject];
  const currentIdx = STUDIO_STEPS.findIndex((s) => s.id === activeStep);
  const currentStep = STUDIO_STEPS[currentIdx] || STUDIO_STEPS[0];

  const goToStep = (stepId: StudioStepId) => {
    setActiveStep(stepId);
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      ref={scrollContainerRef}
      className="fixed inset-0 z-50 bg-[#f4f7f6] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={test.title}
    >
      {/* Top Studio Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0b2545] cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Zurück</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold">
                <span className="text-[#0d9488]">
                  {subjectMeta?.label || test.subject}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{unit.unitCode}</span>
              </div>
              <h2 className="font-display text-base sm:text-lg font-bold text-[#0b2545] truncate">
                {test.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-xs font-mono text-slate-500 tabular-nums">
              Comfort-Schritt {currentIdx + 1} / {STUDIO_STEPS.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Lernstudio schließen"
              className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Comfort-Step Stepper Strip */}
        <div className="border-t border-slate-100 bg-slate-50/80">
          <div
            className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-2 overflow-x-auto"
            role="tablist"
            aria-label="Comfort-Schritte der Lerneinheit"
          >
            {STUDIO_STEPS.map((st, idx) => {
              const Icon = st.icon;
              const isActive = st.id === activeStep;
              const isDone = idx < currentIdx;
              return (
                <button
                  key={st.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => goToStep(st.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'bg-[#0b2545] text-white border-[#0b2545] shadow-xs'
                      : isDone
                      ? 'bg-emerald-50 text-emerald-950 border-emerald-200 hover:bg-emerald-100/70'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-[#0d9488]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-mono opacity-80">{st.number}.</span>
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Stage */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
        {/* Comfort-Schritt Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-5 py-4">
          <div>
            <div className="text-xs font-mono font-bold text-[#0d9488] tabular-nums">
              Comfort-Schritt {currentStep.number} von 0{STUDIO_STEPS.length}
            </div>
            <p className="text-sm font-semibold text-[#0b2545] mt-0.5">
              {currentStep.comfortNote}
            </p>
          </div>
          <div className="w-full sm:w-48 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#0d9488] transition-all duration-300"
              style={{
                width: `${Math.round(((currentIdx + 1) / STUDIO_STEPS.length) * 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Active Step View */}
        {activeStep === 'media' && (
          <MediaAndSlidesModule
            audioUrl={unit.audioUrl}
            audioTitle={unit.audioTitle}
            audioDurationLabel={unit.audioDurationLabel}
            audioChapters={unit.audioChapters}
            slides={unit.slides}
            videoUrl={unit.videoUrl}
            videoNote={unit.videoNote}
          />
        )}

        {activeStep === 'summary' && (
          <SummaryModule
            intro={unit.summaryIntro}
            sections={unit.summarySections}
            sourceNote={unit.sourceNote}
          />
        )}

        {activeStep === 'mindmap' && (
          <MindmapModule
            root={unit.mindmapRoot}
            externalUrl={unit.mindmapExternalUrl}
            externalLabel={unit.mindmapExternalLabel}
          />
        )}

        {activeStep === 'flashcards' && (
          <FlashcardsModule decks={unit.flashcardDecks} />
        )}

        {activeStep === 'practice' && (
          <PracticeTestModule variants={unit.practiceTests} />
        )}

        {/* Bottom Comfort-Step Footer Bar */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              currentIdx > 0 && goToStep(STUDIO_STEPS[currentIdx - 1].id)
            }
            disabled={currentIdx === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-[#0b2545] hover:bg-slate-50 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>
              {currentIdx > 0
                ? `Zurück: ${STUDIO_STEPS[currentIdx - 1].label}`
                : 'Erster Schritt'}
            </span>
          </button>

          <span className="text-xs font-mono text-slate-500 tabular-nums">
            Lerneinheit Schritt {currentIdx + 1} / {STUDIO_STEPS.length}
          </span>

          {currentIdx < STUDIO_STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => goToStep(STUDIO_STEPS[currentIdx + 1].id)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0d9488] hover:bg-[#0f766e] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              <span>Weiter: {STUDIO_STEPS[currentIdx + 1].label}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-sm font-semibold cursor-pointer"
            >
              <span>Lernstudio abschließen</span>
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
