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
      {/* Single whisper-quiet fixed trigger in top-right corner, zero navbar behind it */}
      <button
        type="button"
        onClick={open ? onClose : onOpen}
        aria-expanded={open}
        aria-controls="evidence-key-drawer"
        className="no-print fixed right-6 top-6 z-40 cursor-pointer border border-[#D4A853]/35 bg-[#050505]/85 px-4 py-1.5 font-serif text-sm tracking-[0.06em] text-[#F4EFE6] transition-colors hover:border-[#D4A853] hover:text-[#D4A853] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#D4A853] sm:right-8 sm:top-7"
      >
        Evidence Key
      </button>

      {/* Subtle dim backdrop when drawer is open */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`no-print fixed inset-0 z-40 bg-black/70 transition-opacity duration-300 ${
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
        className={`evidence-print-root fixed inset-y-0 right-0 z-50 flex w-full max-w-3xl flex-col border-l border-[#D4A853]/25 bg-[#0A0908] text-[#F4EFE6] transition-transform duration-500 ease-out ${
          open ? "translate-x-0" : "translate-x-full pointer-events-none"
        }`}
      >
        {/* Sticky header inside drawer */}
        <div className="no-print flex items-center justify-between border-b border-[#D4A853]/20 px-7 py-5 sm:px-10">
          <div>
            <p className="font-sans text-[11px] uppercase tracking-[0.24em] text-[#D4A853]">
              IB English Language &amp; Literature &middot; Evidence Key
            </p>
            <h2 className="mt-1 font-serif text-2xl font-light text-[#F4EFE6]">
              &ldquo;a lineage&rdquo; and &ldquo;Passed Down&rdquo;
            </h2>
          </div>

          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={handlePrint}
              className="cursor-pointer border border-[#D4A853]/45 px-3.5 py-1.5 font-sans text-xs tracking-[0.08em] text-[#D4A853] transition-colors hover:border-[#FF7F2A] hover:text-[#FF7F2A] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#D4A853]"
            >
              Print / Save 1-Page PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Evidence Key"
              className="cursor-pointer px-1.5 py-1 font-serif text-2xl leading-none text-[#F4EFE6]/65 transition-colors hover:text-[#F4EFE6] focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#D4A853]"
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
            <p className="text-[8.5pt] uppercase tracking-[0.18em] text-neutral-600">
              Clint Smith &middot; Counting Descent &middot; Comparative Showcase Evidence Key
            </p>
            <h1 className="font-serif text-[16pt] font-semibold text-black">
              &ldquo;a lineage&rdquo; (p. 24) and &ldquo;Passed Down&rdquo; (p. 36)
            </h1>
            <p className="text-[8.5pt] text-neutral-700">
              Sultan, Mohammad, Joud, and Elijah
            </p>
          </div>

          {/* All 5 verbatim written analytical paragraphs */}
          <div className="evidence-paragraphs space-y-7">
            {EVIDENCE_SECTIONS.map((section) => (
              <article key={section.title} className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#D4A853]/18 pb-1.5">
                  <h3 className="font-serif text-xl font-normal text-[#D4A853]">
                    {section.title}
                  </h3>
                  <span className="font-sans text-[11px] uppercase tracking-[0.16em] text-[#F4EFE6]/55">
                    {section.author}
                  </span>
                </div>
                <p className="font-sans text-[14px] font-light leading-[1.72] text-[#F4EFE6]/86">
                  {section.body}
                </p>
              </article>
            ))}
          </div>

          {/* 3x3 Quick Reference Comparative Matrix */}
          <div className="evidence-matrix mt-10">
            <h3 className="mb-4 font-serif text-xl font-normal text-[#D4A853]">
              Comparative Reference Matrix
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left font-sans text-xs leading-relaxed">
                <thead>
                  <tr className="border-y border-[#D4A853]/35 text-[11px] uppercase tracking-[0.14em] text-[#D4A853]">
                    <th className="py-2.5 pr-4 font-medium">Core Idea</th>
                    <th className="py-2.5 pr-4 font-medium">
                      &ldquo;a lineage&rdquo; Technique &amp; Quote
                    </th>
                    <th className="py-2.5 pr-4 font-medium">
                      &ldquo;Passed Down&rdquo; Technique &amp; Quote
                    </th>
                    <th className="py-2.5 font-medium">Why the Comparison Matters (The HOW)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4A853]/15 text-[#F4EFE6]/84">
                  {COMPARATIVE_MATRIX.map((row) => (
                    <tr key={row.coreIdea} className="align-top">
                      <td className="py-3 pr-4 font-medium text-[#F4EFE6]">{row.coreIdea}</td>
                      <td className="py-3 pr-4 font-light">{row.lineage}</td>
                      <td className="py-3 pr-4 font-light">{row.passedDown}</td>
                      <td className="py-3 font-light">{row.comparison}</td>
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
