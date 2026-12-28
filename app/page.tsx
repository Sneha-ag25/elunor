"use client";

import { useEffect, useRef, useState } from "react";
import { Document } from "@/types/Document";
import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea/ChatArea";
import PDFViewer from "../components/PDFViewer";

export default function Home() {
  const [pdfUrl, setPdfUrl] = useState("");
  const [showPdf, setShowPdf] = useState(false);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [activeDocument, setActiveDocument] = useState<Document | null>(null);
  const urlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    for (const doc of documents) {
      urlsRef.current.add(doc.url);
    }
  }, [documents]);

  useEffect(() => {
    const urls = urlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
      urls.clear();
    };
  }, []);

  return (
    <main className="h-screen bg-black text-white flex overflow-hidden">
      <Sidebar />

      <div className="flex-1 flex min-w-0">
        <div
          className={`${
            showPdf && pdfUrl ? "w-1/2" : "w-full max-w-4xl mx-auto"
          } min-w-0 flex flex-col`}
        >
          <ChatArea
            documents={documents}
            setDocuments={setDocuments}
            activeDocument={activeDocument}
            setActiveDocument={setActiveDocument}
            setPdfUrl={setPdfUrl}
            setShowPdf={setShowPdf}
          />
        </div>
        {showPdf && pdfUrl && (
          <div className="w-1/2 border-l border-zinc-800 h-full">
            <PDFViewer pdfUrl={pdfUrl} />
          </div>
        )}
      </div>
    </main>
  );
}
