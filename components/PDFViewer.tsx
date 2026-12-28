"use client";

type PDFViewerProps = {
  pdfUrl: string;
};

export default function PDFViewer({ pdfUrl }: PDFViewerProps) {
  return (
    <div className="h-full w-full p-2">
      <iframe
        src={pdfUrl}
        title="PDF preview"
        className="w-full h-full rounded-lg bg-zinc-900"
      />
    </div>
  );
}
