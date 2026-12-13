"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button, Modal, SegmentedControl } from "glisse";
import {
  COMPARATIVE_MATRIX,
  EVIDENCE_SECTIONS,
  type EvidenceTopicId,
} from "@/data/content";

interface EvidenceKeyDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  focusTopic?: EvidenceTopicId | null;
}

const FILTER_ITEMS = [
  { value: "all", label: "All" },
  { value: "essays", label: "Essays" },
  { value: "matrix", label: "Matrix" },
];

export default function EvidenceKeyDrawer({
  open,
  onOpenChange,
  focusTopic = null,
}: EvidenceKeyDrawerProps) {
  const [view, setView] = useState("all");
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let innerFrame = 0;
    const outerFrame = window.requestAnimationFrame(() => {
      innerFrame = window.requestAnimationFrame(() => {
        if (focusTopic) {
          setView("all");
          const target = document.getElementById(`evidence-topic-${focusTopic}`);
          target?.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (bodyRef.current) {
          bodyRef.current.scrollTop = 0;
        }
      });
    });
    return () => {
      window.cancelAnimationFrame(outerFrame);
      window.cancelAnimationFrame(innerFrame);
    };
  }, [open, focusTopic]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <Modal
        open={open}
        onOpenChange={onOpenChange}
        data-lenis-prevent=""
        data-glisse-refraction="off"
        className="evidence-modal no-print"
        style={
          {
            "--lg-modal-width": "980px",
            "--lg-modal-height": "86vh",
          } as CSSProperties
        }
      >
        <Modal.Header>
          <Modal.Title className="font-serif">
            Evidence Key &middot; &ldquo;a lineage&rdquo; (p. 24) &amp; &ldquo;Passed Down&rdquo; (p. 36)
          </Modal.Title>
          <div className="flex items-center gap-2.5" data-glisse-refraction="on">
            <Button variant="filled" size="sm" onClick={handlePrint}>
              Print / Save PDF
            </Button>
            <Modal.Close />
          </div>
        </Modal.Header>

        <Modal.Body ref={bodyRef} data-lenis-prevent className="space-y-10">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div data-glisse-refraction="on">
              <SegmentedControl
                aria-label="Evidence Key view"
                items={FILTER_ITEMS}
                value={view}
                onValueChange={setView}
                size="sm"
              />
            </div>
            <span className="font-sans text-sm text-[#FAF6EE]/75">
              Clint Smith, <span className="font-serif italic text-[#F3CE7A]">Counting Descent</span>{" "}
              (pp. 24, 36) &middot; Sultan, Mohammad, Joud, and Elijah
            </span>
          </div>

          {(view === "all" || view === "matrix") && (
            <div>
              <h3 className="mb-4 font-serif text-xl sm:text-2xl font-semibold text-[#F3CE7A]">
                Complete 18-Technique Comparative Matrix
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left font-sans text-[14px] leading-[1.55]">
                  <thead>
                    <tr className="border-y border-[rgba(212,175,55,0.35)] text-xs uppercase tracking-[0.1em] font-semibold text-[#E6BE67]">
                      <th className="w-[18%] py-3 pr-4">Core Comparative Idea</th>
                      <th className="w-[31%] py-3 pr-4">
                        &ldquo;a lineage&rdquo; (p. 24) - 3 IB Techniques
                      </th>
                      <th className="w-[31%] py-3 pr-4">
                        &ldquo;Passed Down&rdquo; (p. 36) - 3 IB Techniques
                      </th>
                      <th className="w-[20%] py-3">Conceptual Synthesis</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgba(212,175,55,0.22)] text-[#FAF6EE]">
                    {COMPARATIVE_MATRIX.map((row) => (
                      <tr key={row.coreIdea} className="align-top">
                        <td className="py-4 pr-4 font-serif text-[15px] font-semibold text-[#FFFFFF]">
                          {row.coreIdea}
                        </td>
                        <td className="py-4 pr-4 font-normal">
                          <ul className="space-y-2.5">
                            {row.lineage.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </td>
                        <td className="py-4 pr-4 font-normal">
                          <ul className="space-y-2.5">
                            {row.passedDown.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </td>
                        <td className="py-4 font-normal text-[#F3CE7A]/95">{row.synthesis}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {(view === "all" || view === "essays") && (
            <div className="space-y-9">
              {EVIDENCE_SECTIONS.map((section) => {
                const isFocused = focusTopic === section.id;
                return (
                  <article
                    key={section.id}
                    id={`evidence-topic-${section.id}`}
                    className={`scroll-mt-4 space-y-3 transition-colors ${
                      isFocused ? "border-l-2 border-[#FF8A38] pl-5" : ""
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[rgba(212,175,55,0.26)] pb-2.5">
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#F3CE7A]">
                        {section.title}
                      </h3>
                      <span className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-[#FAF6EE]/78">
                        {section.author}
                      </span>
                    </div>
                    <p className="font-sans text-[15.5px] sm:text-[16.5px] font-normal leading-[1.78] text-[#FAF6EE]/95">
                      {section.body}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </Modal.Body>

        <Modal.Footer data-glisse-refraction="on">
          <Modal.Close>Close</Modal.Close>
          <Button variant="filled" onClick={handlePrint}>
            Print / Save PDF
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Dedicated white-paper PDF export root (always complete regardless of modal state or active tab) */}
      <article className="print-only evidence-print-root">
        <div className="evidence-print-body">
          <div className="mb-4 border-b border-black/25 pb-2">
            <h1 className="font-serif text-[15pt] font-bold text-black">
              &ldquo;a lineage&rdquo; (p. 24) and &ldquo;Passed Down&rdquo; (p. 36)
            </h1>
            <p className="text-[8.5pt] text-neutral-700">
              Clint Smith, Counting Descent (Sultan, Mohammad, Joud, and Elijah)
            </p>
          </div>

          <div className="evidence-matrix mb-5">
            <h3 className="font-serif">Complete 18-Technique Comparative Matrix</h3>
            <table className="w-full border-collapse text-left font-serif">
              <thead>
                <tr className="border-y">
                  <th>Core Comparative Idea</th>
                  <th>&ldquo;a lineage&rdquo; (p. 24) - 3 IB Techniques</th>
                  <th>&ldquo;Passed Down&rdquo; (p. 36) - 3 IB Techniques</th>
                  <th>Conceptual Synthesis</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {COMPARATIVE_MATRIX.map((row) => (
                  <tr key={row.coreIdea} className="align-top">
                    <td className="font-semibold">{row.coreIdea}</td>
                    <td>
                      <ul className="space-y-1">
                        {row.lineage.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </td>
                    <td>
                      <ul className="space-y-1">
                        {row.passedDown.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </td>
                    <td>{row.synthesis}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="evidence-paragraphs space-y-6">
            {EVIDENCE_SECTIONS.map((section) => (
              <article key={section.title} className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-2 pb-1">
                  <h3 className="font-serif">{section.title}</h3>
                  <span className="font-serif italic">{section.author}</span>
                </div>
                <p className="font-serif">{section.body}</p>
              </article>
            ))}
          </div>
        </div>
      </article>
    </>
  );
}
