"use client";

import { useEffect } from "react";
import { COMPARATIVE_MATRIX, EVIDENCE_SECTIONS } from "@/data/content";

interface EvidenceKeyDrawerProps {
  open: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export default function EvidenceKeyDrawer({
  open,
  onOpen,
  onClose,
}: EvidenceKeyDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      {/* Single quiet high-contrast trigger in top-right corner, zero navbar behind it */}
      <button
        type="button"
        onClick={open ? onClose : onOpen}
        aria-expanded={open}
        aria-controls="evidence-key-drawer"
        className="no-print fixed right-6 top-6 z-40 cursor-pointer border border-[#F3CE7A]/50 bg-[#050505]/90 px-5 py-2 font-serif text-base font-medium tracking-[0.03em] text-[#FFFFFF] transition-colors hover:border-[#FF8A38] hover:text-[#FF8A38] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#F3CE7A] sm:right-8 sm:top-7"
      >
        Evidence Key
      </button>

      {/* Subtle dim backdrop when drawer is open */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`no-print fixed inset-0 z-40 bg-black/75 transition-opacity duration-300 ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Obsidian slide-over Evidence Key panel */}
      <aside
        id="evidence-key-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Comparative Evidence Key"
        aria-hidden={!open}
        data-lenis-prevent
        className={`evidence-print-root fixed inset-y-0 right-0 z-50 flex w-full max-w-3xl flex-col border-l border-[#F3CE7A]/30 bg-[#0A0908] text-[#FAF6EE] transition-transform duration-500 ease-out ${
          open ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        {/* Sticky header inside drawer */}
        <div className="no-print flex items-center justify-between border-b border-[#F3CE7A]/25 px-7 py-5 sm:px-10">
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FFFFFF]">
            &ldquo;a lineage&rdquo; and &ldquo;Passed Down&rdquo;
          </h2>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handlePrint}
              className="cursor-pointer border border-[#F3CE7A]/55 px-4 py-1.5 font-serif text-sm font-medium text-[#F3CE7A] transition-colors hover:border-[#FF8A38] hover:text-[#FF8A38] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A]"
            >
              Print / Save 1-Page PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Evidence Key"
              className="cursor-pointer px-1.5 py-1 font-serif text-3xl leading-none text-[#FAF6EE]/80 transition-colors hover:text-[#FFFFFF] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#F3CE7A]"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Independently scrollable analytical body */}
        <div
          data-lenis-prevent
          className="evidence-print-body flex-1 overflow-y-auto overscroll-contain px-7 py-8 sm:px-10"
        >
          {/* Print-only monograph header */}
          <div className="print-only mb-4 border-b border-black/25 pb-2">
            <h1 className="font-serif text-[16pt] font-bold text-black">
              &ldquo;a lineage&rdquo; (p. 24) and &ldquo;Passed Down&rdquo; (p. 36)
            </h1>
            <p className="text-[8.5pt] text-neutral-700">
              Clint Smith, Counting Descent (Sultan, Mohammad, Joud, and Elijah)
            </p>
          </div>

          {/* All 5 verbatim written analytical paragraphs */}
          <div className="evidence-paragraphs space-y-8">
            {EVIDENCE_SECTIONS.map((section) => (
              <article key={section.title} className="space-y-2.5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#F3CE7A]/22 pb-2">
                  <h3 className="font-serif text-2xl font-semibold text-[#F3CE7A]">
                    {section.title}
                  </h3>
                  <span className="font-serif italic text-base text-[#FAF6EE]/75">
                    {section.author}
                  </span>
                </div>
                <p className="font-serif text-[17px] font-normal leading-[1.72] text-[#FAF6EE]">
                  {section.body}
                </p>
              </article>
            ))}
          </div>

          {/* 3x3 Quick Reference Comparative Matrix */}
          <div className="evidence-matrix mt-12">
            <h3 className="mb-4 font-serif text-2xl font-semibold text-[#F3CE7A]">
              Comparative Reference Matrix
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left font-serif text-[15px] leading-relaxed">
                <thead>
                  <tr className="border-y border-[#F3CE7A]/40 text-sm font-semibold text-[#F3CE7A]">
                    <th className="py-3 pr-4">Core Idea</th>
                    <th className="py-3 pr-4">&ldquo;a lineage&rdquo; Technique &amp; Quote</th>
                    <th className="py-3 pr-4">&ldquo;Passed Down&rdquo; Technique &amp; Quote</th>
                    <th className="py-3">Why the Comparison Matters (The HOW)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3CE7A]/18 text-[#FAF6EE]">
                  {COMPARATIVE_MATRIX.map((row) => (
                    <tr key={row.coreIdea} className="align-top">
                      <td className="py-3.5 pr-4 font-semibold text-[#FFFFFF]">{row.coreIdea}</td>
                      <td className="py-3.5 pr-4 font-normal">{row.lineage}</td>
                      <td className="py-3.5 pr-4 font-normal">{row.passedDown}</td>
                      <td className="py-3.5 font-normal">{row.comparison}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
