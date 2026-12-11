import React from 'react';
import { BookOpenCheck, Lightbulb } from 'lucide-react';
import type { SummarySection } from '../../types';

interface SummaryModuleProps {
  intro: string;
  sections: SummarySection[];
  sourceNote: string;
}

const BONE_TYPE_MATRIX = [
  {
    type: 'Röhrenknochen',
    features: 'Hohl · 2 verdickte Enden · außen dicht (Kompakta) · innen locker (Spongiosa)',
    examples: 'Humerus (Oberarm), Ulna (Elle), Radius (Speiche), Femur (Oberschenkel), Tibia (Schienbein), Fibula (Wadenbein)',
  },
  {
    type: 'Kurze Knochen',
    features: 'Würfel- bis quaderförmig · dünnere Außenschicht · keine scharfe Grenze zu Spongiosa',
    examples: 'Karpalknochen (Handwurzelknochen), Tarsalknochen (Fußwurzelknochen)',
  },
  {
    type: 'Platte Knochen',
    features: 'Flach, kompakt · feste Außenschicht · schmale Innenschicht',
    examples: 'Sternum (Brustbein), Scapula (Schulterblätter), Costae (Rippen), Os ilium (Darmbeinschaufel)',
  },
  {
    type: 'Irreguläre Knochen',
    features: 'Unregelmäßig geformt · passen in kein Schema',
    examples: 'Wirbel der Wirbelsäule',
  },
  {
    type: 'Sesambeine',
    features: 'Klein, in Muskelsehnen eingebettet · Anzahl variabel (Ausnahme: Kniescheiben)',
    examples: 'Patella (Kniescheibe)',
  },
];

export function SummaryModule({ intro, sections, sourceNote }: SummaryModuleProps) {
  return (
    <div className="space-y-8">
      {/* Intro Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0d9488] mb-2">
          <BookOpenCheck className="w-4 h-4" />
          <span>Prüfungs-Synthese · Alle 12 PowerPoint-Folien &amp; Audio abgedeckt</span>
        </div>
        <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0b2545] text-balance">
          Lernzusammenfassung: Aufbau &amp; Funktion unserer Knochen
        </h3>
        <p className="text-base text-slate-700 leading-relaxed mt-3 max-w-3xl">
          {intro}
        </p>
      </div>

      {/* Editorial Numbered Sections */}
      <div className="space-y-6">
        {sections.map((section) => (
          <article
            key={section.id}
            className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5"
          >
            <div className="border-b border-slate-100 pb-4">
              <div className="text-xs font-mono font-bold text-[#0d9488] tabular-nums mb-1">
                Kapitel {section.number}
              </div>
              <h4 className="font-display text-xl font-bold text-[#0b2545]">
                {section.title}
              </h4>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                {section.lead}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {section.keyPoints.map((kp, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-50/80 border border-slate-200/80 p-4"
                >
                  <h5 className="font-display text-sm font-bold text-[#0b2545]">
                    {kp.term}
                  </h5>
                  <p className="text-sm text-slate-700 leading-relaxed mt-1">
                    {kp.detail}
                  </p>
                </div>
              ))}
            </div>

            {section.examTip && (
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 px-4 py-3 flex items-start gap-2.5 text-sm text-emerald-950">
                <Lightbulb className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <strong className="font-semibold">Prüfungstipp: </strong>
                  <span>{section.examTip}</span>
                </div>
              </div>
            )}
          </article>
        ))}
      </div>

      {/* Eselsbrücken & Röntgen Quick-Check */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <p className="text-xs font-semibold text-[#0d9488]">Folie 6 · Merksätze</p>
          <h4 className="font-display text-lg font-bold text-[#0b2545]">
            Bänder &amp; Sehnen sicher unterscheiden
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="font-mono text-lg font-extrabold text-[#0b2545] tracking-wider">
                B-K-B
              </div>
              <div className="text-xs font-semibold text-[#0d9488] mt-1">
                Bänder (Knochen–Band–Knochen)
              </div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Bindegewebsartige Strukturen, die zwei Knochen miteinander verbinden und Gelenke führen.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="font-mono text-lg font-extrabold text-[#0b2545] tracking-wider">
                K-S-M-S-K
              </div>
              <div className="text-xs font-semibold text-[#0d9488] mt-1">
                Sehnen (Knochen–Sehne–Muskel–Sehne–Knochen)
              </div>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Übertragen die Muskelkraft direkt auf den Knochen (z. B. Quadrizepssehne mit Patella).
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <p className="text-xs font-semibold text-[#0d9488]">Folie 5 · Röntgen-Check</p>
          <h4 className="font-display text-lg font-bold text-[#0b2545]">
            Epiphysenfuge offen oder geschlossen?
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="text-sm font-bold text-emerald-900">
                Offene Epiphysenfuge
              </div>
              <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                Im Röntgenbild sieht man eine dunkle, durchlässige Knorpellinie zwischen Epiphyse und Metaphyse → <strong>Der Knochen wächst noch.</strong>
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="text-sm font-bold text-[#0b2545]">
                Geschlossene Fuge („epiphyseal scar“)
              </div>
              <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                Die Fuge ist komplett verknöchert (nur helle Narbenlinie an Femur &amp; Tibia sichtbar) → <strong>Wachstum abgeschlossen.</strong>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Complete 5 Bone Types Reference Table */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-4 overflow-hidden">
        <div>
          <p className="text-xs font-semibold text-[#0d9488]">Folien 7–12 · Prüfungsmatrix</p>
          <h4 className="font-display text-xl font-bold text-[#0b2545] mt-0.5">
            Alle 5 Knochentypen mit Latein- &amp; Deutsch-Begriffen
          </h4>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                <th className="py-3 pr-4">Knochentyp</th>
                <th className="py-3 px-4">Merkmale aus der PowerPoint</th>
                <th className="py-3 pl-4">Lateinische &amp; deutsche Beispiele</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {BONE_TYPE_MATRIX.map((row) => (
                <tr key={row.type} className="align-top">
                  <td className="py-3.5 pr-4 font-display font-bold text-[#0b2545] whitespace-nowrap">
                    {row.type}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 leading-relaxed">
                    {row.features}
                  </td>
                  <td className="py-3.5 pl-4 text-slate-800 font-medium leading-relaxed">
                    {row.examples}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
          {sourceNote}
        </p>
      </div>
    </div>
  );
}
