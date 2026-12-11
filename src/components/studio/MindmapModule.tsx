import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Minimize2,
  Network,
} from 'lucide-react';
import type { MindmapNode } from '../../types';

interface MindmapModuleProps {
  root: MindmapNode;
  externalUrl: string;
  externalLabel: string;
}

function collectAllIds(node: MindmapNode): string[] {
  const ids = [node.id];
  node.children?.forEach((child) => {
    ids.push(...collectAllIds(child));
  });
  return ids;
}

function findNodeById(node: MindmapNode, id: string): MindmapNode | null {
  if (node.id === id) return node;
  if (!node.children) return null;
  for (const child of node.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return null;
}

export function MindmapModule({
  root,
  externalUrl,
  externalLabel,
}: MindmapModuleProps) {
  const allIds = useMemo(() => collectAllIds(root), [root]);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    allIds.forEach((id) => {
      initial[id] = true;
    });
    return initial;
  });
  const [selectedNodeId, setSelectedNodeId] = useState<string>(root.id);

  const selectedNode = useMemo(
    () => findNodeById(root, selectedNodeId) || root,
    [root, selectedNodeId]
  );

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const setAllExpanded = (value: boolean) => {
    const next: Record<string, boolean> = {};
    allIds.forEach((id) => {
      next[id] = value;
    });
    next[root.id] = true;
    setExpandedIds(next);
  };

  return (
    <div className="space-y-6">
      {/* Header + 1:1 NotebookLM Link */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#0d9488] mb-1">
            <Network className="w-4 h-4" />
            <span>Interaktive Wissensstruktur · 1:1 verknüpft mit NotebookLM</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0b2545]">
            Mindmap: Aufbau &amp; Funktion unserer Knochen
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            Klicke Zweige auf oder zu, um alle Zusammenhänge vom Skelett bis zu den 5 Knochentypen durchzugehen.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAllExpanded(true)}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            <span>Alle ausklappen</span>
          </button>
          <button
            type="button"
            onClick={() => setAllExpanded(false)}
            className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>Kompakt</span>
          </button>
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-xl bg-[#0b2545] hover:bg-[#133868] text-white text-xs font-semibold transition-colors whitespace-nowrap"
          >
            <span>{externalLabel}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>

      {/* Interactive Split: Tree Canvas + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <div className="order-2 lg:order-1 lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4 sm:space-y-5">
          {/* Root Node */}
          <button
            type="button"
            onClick={() => setSelectedNodeId(root.id)}
            className={`w-full text-left rounded-2xl p-4 sm:p-5 border transition-colors cursor-pointer ${
              selectedNodeId === root.id
                ? 'bg-[#0b2545] text-white border-[#0b2545]'
                : 'bg-slate-50 text-[#0b2545] border-slate-200 hover:border-[#0d9488]'
            }`}
          >
            <div className="text-xs font-semibold opacity-80">Zentralknoten</div>
            <div className="font-display text-lg font-bold mt-0.5">{root.title}</div>
            <p
              className={`text-sm mt-1 ${
                selectedNodeId === root.id ? 'text-white/85' : 'text-slate-600'
              }`}
            >
              {root.summary}
            </p>
          </button>

          {/* Main Branches */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {root.children?.map((branch) => {
              const isOpen = Boolean(expandedIds[branch.id]);
              const isSelected = selectedNodeId === branch.id;
              return (
                <div
                  key={branch.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(branch.id)}
                      className={`text-left flex-1 rounded-xl p-2 -m-2 transition-colors cursor-pointer ${
                        isSelected ? 'bg-emerald-50' : 'hover:bg-white'
                      }`}
                    >
                      <h4 className="font-display text-sm font-bold text-[#0b2545]">
                        {branch.title}
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                        {branch.summary}
                      </p>
                    </button>

                    {branch.children && branch.children.length > 0 && (
                      <button
                        type="button"
                        onClick={() => toggleExpand(branch.id)}
                        aria-label={
                          isOpen
                            ? `${branch.title} einklappen`
                            : `${branch.title} ausklappen`
                        }
                        className="w-7 h-7 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:text-[#0b2545] shrink-0 cursor-pointer"
                      >
                        {isOpen ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>

                  {isOpen && branch.children && (
                    <div className="space-y-2 pt-2 border-t border-slate-200/80">
                      {branch.children.map((leaf) => {
                        const leafSelected = selectedNodeId === leaf.id;
                        return (
                          <button
                            key={leaf.id}
                            type="button"
                            onClick={() => setSelectedNodeId(leaf.id)}
                            className={`w-full text-left rounded-xl px-3.5 py-2.5 border transition-colors cursor-pointer ${
                              leafSelected
                                ? 'bg-[#0d9488] text-white border-[#0d9488]'
                                : 'bg-white text-slate-800 border-slate-200 hover:border-[#0d9488]'
                            }`}
                          >
                            <div className="text-xs font-bold">{leaf.title}</div>
                            <div
                              className={`text-xs mt-0.5 leading-relaxed ${
                                leafSelected ? 'text-white/90' : 'text-slate-600'
                              }`}
                            >
                              {leaf.summary}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Sticky Detail Inspector (shown first on mobile for quick glance) */}
        <aside className="order-1 lg:order-2 lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4 lg:sticky lg:top-24">
          <div className="text-xs font-semibold text-[#0d9488]">
            Ausgewählter Knoten
          </div>
          <h4 className="font-display text-lg font-bold text-[#0b2545]">
            {selectedNode.title}
          </h4>
          <p className="text-sm text-slate-700 leading-relaxed">
            {selectedNode.summary}
          </p>

          {selectedNode.children && selectedNode.children.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-2">
              <div className="text-xs font-semibold text-slate-500">
                Unterpunkte ({selectedNode.children.length})
              </div>
              <div className="space-y-1.5">
                {selectedNode.children.map((child) => (
                  <button
                    key={child.id}
                    type="button"
                    onClick={() => setSelectedNodeId(child.id)}
                    className="w-full text-left px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-[#0b2545] cursor-pointer"
                  >
                    {child.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100">
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0b2545]"
            >
              <span>Auch 1:1 in NotebookLM öffnen</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
