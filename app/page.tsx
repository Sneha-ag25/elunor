"use client";

import { Document } from "@/types/Document";
import { useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea/ChatArea";
import PDFViewer from "../components/PDFViewer";

export default function Home() {
  const [pdfText, setPdfText] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [showPdf, setShowPdf] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocument, setActiveDocument] =
  useState<Document | null>(null);
  console.log("pdfText length:", pdfText.length);

  return (
  <main className="h-screen bg-black text-white flex">
    <Sidebar />

    <div className="flex-1 flex">
      <div className="w-full max-w-4xl px-8">
  <ChatArea
     pdfText={pdfText}
     setPdfText={setPdfText}
     pdfUrl={pdfUrl}
     setPdfUrl={setPdfUrl}
     showPdf={showPdf}
     setShowPdf={setShowPdf}

     documents={documents}
     setDocuments={setDocuments}
     activeDocument={activeDocument}
     setActiveDocument={setActiveDocument}
  />
      </div>
      {showPdf && pdfUrl && (
        <div className="w-1/2 border-l border-zinc-800">
         <PDFViewer pdfUrl={pdfUrl} />
        </div>
      )}
    </div>
  </main>
);
}