"use client";

import { useState } from "react";
import { extractTextFromPDF } from "@/lib/pdf";

type PDFViewerProps = {
  onPDFTextExtracted: (text: string) => void;
};

export default function PDFViewer({
  onPDFTextExtracted,
}: PDFViewerProps) {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  return (
    <div className="h-full border-l border-zinc-800 p-2 overflow-auto">
    
    <label
  htmlFor="pdf-upload"
  className="inline-block bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-xl cursor-pointer mb-4"
>
  Upload PDF
</label>
      <input
    id="pdf-upload"
    type="file"
    accept="application/pdf"
    className="hidden"
    onChange={async (e: React.ChangeEvent<HTMLInputElement>) => {
    console.log("FILE INPUT TRIGGERED");
    const file = e.target.files?.[0];
    console.log("File:", file?.name);

    if (file) {
      const fileUrl = URL.createObjectURL(file);
      setPdfUrl(fileUrl);
      setFileName(file.name);

      try {
        const text = await extractTextFromPDF(file);
        console.log("Extracted text length:", text.length);      // ✅ use text
        console.log("First 200 chars:", text.slice(0, 200)); 
        

        onPDFTextExtracted(text);
      } catch (err) {
        console.error("PDF ERROR:", err);
      }
    }
  }}
/>
  {fileName && (
  <div className="mt-3 mb-4 p-3 bg-zinc-900 rounded-xl text-sm text-zinc-300">
    📄 {fileName}
  </div>
)}
      {pdfUrl ? (
        <iframe
  src={pdfUrl}
  className="w-full h-[calc(100vh-180px)] rounded-xl"
/>
      ) : (
        <p className="text-zinc-400">
          Upload a PDF to view it here.
        </p>
      )}
    </div>
  );
}