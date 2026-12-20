import React, { useState } from 'react';
import { Download, FileText, ExternalLink } from 'lucide-react';
import { portfolioConfig } from '../config/portfolioConfig';

export default function ResumeSection() {
  const [pdfMissing, setPdfMissing] = useState(false);
  const pdfPath = portfolioConfig.profile.resumePdfPath;

  return (
    <section id="resume" className="py-24 px-6 sm:px-12 max-w-7xl mx-auto border-t border-white/[0.08]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#D4AF37]">04 // Curriculum Vitae</span>
          <h2 className="font-serif text-4xl sm:text-5xl text-[#F4F4F6] mt-3">Live Resume Preview</h2>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={pdfPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-white/[0.15] text-xs font-mono uppercase tracking-wider text-[#F4F4F6] hover:border-[#D4AF37] transition-colors"
          >
            <ExternalLink className="w-4 h-4" /> Open Fullscreen
          </a>
          <a
            href={pdfPath}
            download="Abhishek_Gupta_Professional_Resume.pdf"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#D4AF37] text-[#0A0A0C] text-xs font-mono font-medium uppercase tracking-wider hover:bg-[#e2be46] transition-colors"
          >
            <Download className="w-4 h-4" /> Download PDF
          </a>
        </div>
      </div>

      <div className="border border-white/[0.1] bg-[#0F0F13]">
        {!pdfMissing ? (
          <object data={pdfPath} type="application/pdf" className="w-full h-[640px]" onError={() => setPdfMissing(true)}>
            <div className="p-10 text-center space-y-4">
              <FileText className="w-10 h-10 text-[#D4AF37] mx-auto" />
              <p className="text-sm text-[#A1A1AA]">
                Inline PDF preview is unavailable in this browser or the resume file has not yet been placed at{' '}
                <code className="text-[#F4F4F6]">{pdfPath}</code>.
              </p>
              <a
                href={pdfPath}
                download="Abhishek_Gupta_Professional_Resume.pdf"
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#D4AF37] text-[#D4AF37] font-mono text-xs"
              >
                <Download className="w-4 h-4" /> Download Resume PDF
              </a>
            </div>
          </object>
        ) : (
          <div className="p-12 text-center">
            <p className="font-mono text-xs text-[#A1A1AA]">
              Place your official PDF resume at <span className="text-[#F4F4F6]">client/public/resume.pdf</span> to enable live preview.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
