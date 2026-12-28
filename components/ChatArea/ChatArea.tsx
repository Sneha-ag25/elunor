"use client";
import WelcomeScreen from "./WelcomeScreen";
import MessageBubble from "./MessageBubble";
import { Document } from "@/types/Document";
import FileAttachment from "./FileAttachment";
import { extractTextFromPDF } from "@/lib/pdf";
import { useState } from "react";
import MessageInput from "./MessageInput";

type ChatAreaProps = {
  pdfText: string;
  setPdfText: (text: string) => void;

  documents: Document[];
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
  activeDocument: Document | null;
  setActiveDocument: React.Dispatch<
  React.SetStateAction<Document | null>
>;
  pdfUrl: string;
  setPdfUrl: (url: string) => void;

  showPdf: boolean;
  setShowPdf: (value: boolean) => void;
};

export default function ChatArea({
  pdfText,
  setPdfText,
  pdfUrl,
  setPdfUrl,
  showPdf,
  setShowPdf,
  documents,
  setDocuments,
  activeDocument,
  setActiveDocument,
}: ChatAreaProps){
  type Message = {
  role: "user" | "ai" | "file";
  text: string;
};

const [messages, setMessages] = useState<Message[]>([]);
const [isLoading, setIsLoading] = useState(false);
const [fileName, setFileName] = useState("");
const [showDocuments, setShowDocuments] = useState(false);
  async function handlePDFUpload(file: File) {
  console.log("HANDLE PDF CALLED");

setFileName(file.name);
const fileUrl = URL.createObjectURL(file);
setPdfUrl(fileUrl);
setMessages((prev) => [
  ...prev,
  {
    role: "file",
    text: file.name,
  },
]);
  const text = await extractTextFromPDF(file);
  setDocuments((prev) => [
  ...prev,
  
  {
    id: crypto.randomUUID(),
    name: file.name,
    url: fileUrl,
    text,
  },
]);
  console.log("Uploaded:", file.name);
  console.log("Documents before upload:", documents.length);
  setPdfText(text);

  console.log("PDF uploaded:", file.name);
  console.log("Text length:", text.length);
  console.log("showPdf =", showPdf);
}

  async function handleSend(message: string) {
    if (!message.trim()) return;
    setIsLoading(true);

    // Add user message
    setMessages((prev) => [
      ...prev,
      { role: "user", text: message },
  ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
         message,
         pdfText,
        }),
      });

      const data = await response.json();

setIsLoading(false);

// Add AI response
setMessages((prev) => [
  ...prev,
  {
    role: "ai",
    text: data.reply ?? data.error ?? "Something went wrong.",
  },
]);
    
    } catch (error) {
  setIsLoading(false);
  console.error(error);
}
  }

  return (
    <div className="flex flex-col h-full">
    <div className="flex justify-end p-4">
  <button
    onClick={() => setShowDocuments(!showDocuments)}
    className="text-sm bg-zinc-900 px-3 py-2 rounded-xl"
  >
    📚 {documents.length} Documents
  </button>
</div>
{showDocuments && (
  <div className="mt-3 bg-zinc-900 rounded-xl p-3">
    {documents.map((doc) => (
      <div
        key={doc.id}
        onClick={() => {
          setPdfUrl(doc.url);
          setPdfText(doc.text);
          setShowPdf(true);
          setActiveDocument(doc);
        }}
        className="cursor-pointer p-2 rounded-lg hover:bg-zinc-800"
      >
        {doc.name}
      </div>
    ))}
  </div>
)}
  
      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
         <div className="flex flex-col items-center justify-center h-full">
          <WelcomeScreen />
         </div>
        ) : (
  <>
    {messages.map((msg, index) => {
  if (msg.role === "file") {
  return (
    <FileAttachment
      key={index}
      fileName={msg.text}
      onClick={() => {
         console.log("PDF CARD CLICKED");
         setShowPdf(true);
}}
    />
  );
}

  return (
    <MessageBubble
      key={index}
      role={msg.role}
      text={msg.text}
    />
  );
})}

    {isLoading && (
      <div className="bg-zinc-900 text-white p-4 rounded-2xl max-w-[80%]">
        Thinking...
      </div>
    )}
  </>
)}
      </div>

<MessageInput
  onSend={handleSend}
  onPDFUpload={handlePDFUpload}
/>
    </div>
  );
}