"use client";

import { useState } from "react";
import Sidebar from "../components/Sidebar";
import ChatArea from "../components/ChatArea/ChatArea";
import PDFViewer from "../components/PDFViewer";

export default function Home() {
  const [pdfText, setPdfText] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [showPdf, setShowPdf] = useState(false);
  console.log("pdfText length:", pdfText.length);

  return (
  <main className="h-screen bg-black text-white flex">
    <Sidebar />

    <div className="flex-1 flex items-center justify-center">
      <div className="w-full max-w-4xl px-8">
        <ChatArea
           pdfText={pdfText}
           setPdfText={setPdfText}
           pdfUrl={pdfUrl}
           setPdfUrl={setPdfUrl}
           showPdf={showPdf}
           setShowPdf={setShowPdf}
        />
      </div>
    </div>
  </main>
);
}