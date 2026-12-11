import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  RotateCcw,
  Shuffle,
} from 'lucide-react';
import type { FlashcardDeck, FlashcardDifficulty } from '../../types';

interface FlashcardsModuleProps {
  decks: FlashcardDeck[];
}

const LEVEL_STYLES: Record<
  FlashcardDifficulty,
  {
    tabActive: string;
    tabIdle: string;
    cardBorder: string;
    cardTopBar: string;
    badgeBg: string;
    accentText: string;
    progressFill: string;
    levelLabel: string;
    colorName: string;
  }
> = {
  easy: {
    tabActive: 'bg-emerald-600 text-white border-emerald-700 shadow-sm',
    tabIdle:
      'bg-emerald-50 text-emerald-950 border-emerald-200 hover:bg-emerald-100',
    cardBorder: 'border-emerald-400',
    cardTopBar: 'bg-emerald-600',
    badgeBg: 'bg-emerald-100 text-emerald-950 border border-emerald-300',
    accentText: 'text-emerald-700',
    progressFill: 'bg-emerald-600',
    levelLabel: 'Level 1 · Leicht',
    colorName: 'Grün',
  },
  medium: {
    tabActive: 'bg-orange-500 text-white border-orange-600 shadow-sm',
    tabIdle:
      'bg-orange-50 text-orange-950 border-orange-200 hover:bg-orange-100',
    cardBorder: 'border-orange-400',
    cardTopBar: 'bg-orange-500',
    badgeBg: 'bg-orange-100 text-orange-950 border border-orange-300',
    accentText: 'text-orange-700',
    progressFill: 'bg-orange-500',
    levelLabel: 'Level 2 · Mittel',
    colorName: 'Orange',
  },
  hard: {
    tabActive: 'bg-red-600 text-white border-red-700 shadow-sm',
    tabIdle: 'bg-red-50 text-red-950 border-red-200 hover:bg-red-100',
    cardBorder: 'border-red-400',
    cardTopBar: 'bg-red-600',
    badgeBg: 'bg-red-100 text-red-950 border border-red-300',
    accentText: 'text-red-700',
    progressFill: 'bg-red-600',
    levelLabel: 'Level 3 · Schwer',
    colorName: 'Rot',
  },
};

export function FlashcardsModule({ decks }: FlashcardsModuleProps) {
  const [selectedLevel, setSelectedLevel] = useState<FlashcardDifficulty>('easy');
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownIds, setKnownIds] = useState<Record<string, boolean>>({});
  const [shuffledOrder, setShuffledOrder] = useState<Record<string, string[]>>({});
  const [onlyRemaining, setOnlyRemaining] = useState(false);

  const activeDeck = useMemo(
    () => decks.find((d) => d.level === selectedLevel) || decks[0],
    [decks, selectedLevel]
  );

  const orderedCards = useMemo(() => {
    const order = shuffledOrder[activeDeck.level];
    const base = order
      ? order
          .map((id) => activeDeck.cards.find((c) => c.id === id))
          .filter((c): c is NonNullable<typeof c> => Boolean(c))
      : activeDeck.cards;

    if (!onlyRemaining) return base;
    const filtered = base.filter((c) => !knownIds[c.id]);
    return filtered.length > 0 ? filtered : base;
  }, [activeDeck, shuffledOrder, onlyRemaining, knownIds]);

  const safeIndex = Math.min(cardIndex, Math.max(orderedCards.length - 1, 0));
  const currentCard = orderedCards[safeIndex];
  const style = LEVEL_STYLES[activeDeck.level];

  const knownCount = activeDeck.cards.filter((c) => knownIds[c.id]).length;
  const progressPct = Math.round(
    (knownCount / Math.max(activeDeck.cards.length, 1)) * 100
  );

  const switchDeck = (level: FlashcardDifficulty) => {
    setSelectedLevel(level);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handleShuffle = () => {
    const ids = activeDeck.cards.map((c) => c.id);
    for (let i = ids.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder((prev) => ({ ...prev, [activeDeck.level]: ids }));
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handleNext = useCallback(() => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % orderedCards.length);
  }, [orderedCards.length]);

  const handlePrev = useCallback(() => {
    setIsFlipped(false);
    setCardIndex(
      (prev) => (prev - 1 + orderedCards.length) % orderedCards.length
    );
  }, [orderedCards.length]);

  const markCard = (known: boolean) => {
    if (!currentCard) return;
    setKnownIds((prev) => ({ ...prev, [currentCard.id]: known }));
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % orderedCards.length);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  return (
    <div className="space-y-6">
      {/* 3 Color-Coded NotebookLM Levels: Grün = Leicht, Orange = Mittel, Rot = Schwer */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {decks.map((deck) => {
          const st = LEVEL_STYLES[deck.level];
          const isSelected = deck.level === activeDeck.level;
          const deckKnown = deck.cards.filter((c) => knownIds[c.id]).length;
          return (
            <button
              key={deck.level}
              type="button"
              onClick={() => switchDeck(deck.level)}
              className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                isSelected ? st.tabActive : st.tabIdle
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold tracking-wide">
                  {st.levelLabel} · {st.colorName}
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums opacity-95">
                  {deckKnown}/{deck.cards.length}
                </span>
              </div>
              <div className="font-display font-bold text-base leading-snug">
                {deck.title.replace(/^Level \d+ · /, '')}
              </div>
              <p
                className={`text-xs mt-1 line-clamp-2 ${
                  isSelected ? 'text-white/90' : 'opacity-85'
                }`}
              >
                {deck.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Active Deck Stage */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap text-xs">
              <span className={`px-2.5 py-0.5 rounded-md font-bold ${style.badgeBg}`}>
                {activeDeck.badgeLabel} ({style.colorName})
              </span>
              <span className="font-mono text-slate-500 tabular-nums">
                Karte {safeIndex + 1} von {orderedCards.length} · Beherrscht: {knownCount}/
                {activeDeck.cards.length} ({progressPct}%)
              </span>
            </div>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0b2545] mt-1.5">
              {activeDeck.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setOnlyRemaining((v) => !v);
                setCardIndex(0);
                setIsFlipped(false);
              }}
              className={`px-3 min-h-[40px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                onlyRemaining
                  ? 'bg-[#0b2545] text-white border-[#0b2545]'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {onlyRemaining ? 'Alle Karten zeigen' : 'Nur offene üben'}
            </button>

            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg text-xs font-semibold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Mischen</span>
            </button>

            <a
              href={activeDeck.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 text-[#0b2545] hover:bg-slate-100 whitespace-nowrap"
            >
              <span>1:1 in NotebookLM öffnen</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden my-4">
          <div
            className={`h-full transition-all duration-300 ${style.progressFill}`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {currentCard && (
          <div className="max-w-2xl mx-auto py-2">
            <button
              type="button"
              onClick={() => setIsFlipped((f) => !f)}
              className={`w-full min-h-[230px] sm:min-h-[270px] rounded-2xl border-2 ${style.cardBorder} bg-white shadow-sm hover:shadow-md transition-all text-left overflow-hidden flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0d9488]`}
              aria-label="Karteikarte umdrehen"
            >
              <div className={`h-2 w-full ${style.cardTopBar}`} />

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-center">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-500 mb-3">
                  <span className={style.accentText}>
                    {isFlipped ? 'Lösung' : 'Frage'} · {activeDeck.badgeLabel} ({style.colorName})
                  </span>
                  {knownIds[currentCard.id] && (
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Gewusst
                    </span>
                  )}
                </div>

                {!isFlipped ? (
                  <div>
                    <p className="font-display text-xl sm:text-2xl font-bold text-[#0b2545] leading-snug text-balance">
                      {currentCard.front}
                    </p>
                    {currentCard.hint && (
                      <p className="text-xs text-slate-500 mt-4">
                        Hinweis: {currentCard.hint}
                      </p>
                    )}
                  </div>
                ) : (
                  <div>
                    <p className="text-base sm:text-lg text-slate-800 leading-relaxed font-medium">
                      {currentCard.back}
                    </p>
                  </div>
                )}
              </div>

              <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span>
                  {isFlipped
                    ? 'Klicken oder Leertaste: zurück zur Frage'
                    : 'Klicken oder Leertaste: Antwort aufdecken'}
                </span>
                <span className="font-mono tabular-nums">
                  {safeIndex + 1}/{orderedCards.length}
                </span>
              </div>
            </button>

            <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Zurück</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <span>Weiter</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => markCard(false)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Nochmal</span>
                </button>
                <button
                  type="button"
                  onClick={() => markCard(true)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[44px] rounded-xl bg-[#0b2545] text-white text-sm font-semibold hover:bg-[#133868] cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Gewusst</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
