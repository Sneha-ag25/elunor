"use client";

type PDFViewerProps = {
  pdfUrl: string;
};

export default function PDFViewer({
  pdfUrl,
}: PDFViewerProps) {
  return (
    <div className="h-full border-l border-zinc-800 p-2">
      <iframe
        src={pdfUrl}
        className="w-full h-screen"
      />
    </div>
  );
}