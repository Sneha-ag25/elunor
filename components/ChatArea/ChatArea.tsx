"use client";
import WelcomeScreen from "./WelcomeScreen";
import MessageBubble from "./MessageBubble";
import FileAttachment from "./FileAttachment";
import { extractTextFromPDF } from "@/lib/pdf";
import { useState } from "react";
import MessageInput from "./MessageInput";

type ChatAreaProps = {
  pdfText: string;
  setPdfText: (text: string) => void;
};

export default function ChatArea({
  pdfText,
  setPdfText,
}: ChatAreaProps) {
  type Message = {
  role: "user" | "ai" | "file";
  text: string;
};

const [messages, setMessages] = useState<Message[]>([]);

const [isLoading, setIsLoading] = useState(false);
const [fileName, setFileName] = useState("");
  async function handlePDFUpload(file: File) {
  console.log("HANDLE PDF CALLED");

setFileName(file.name);
setMessages((prev) => [
  ...prev,
  {
    role: "file",
    text: file.name,
  },
]);
  const text = await extractTextFromPDF(file);
  setPdfText(text);

  console.log("PDF uploaded:", file.name);
  console.log("Text length:", text.length);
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
      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
         <div className="flex flex-col items-center justify-center h-full">
          <WelcomeScreen />
         </div>
        ) : (
  <>
    {messages.map((msg, index) => (
       <MessageBubble
         key={index}
         role={msg.role}
          text={msg.text}
      />
    ))}

    {isLoading && (
      <div className="bg-zinc-900 text-white p-4 rounded-2xl max-w-[80%]">
        Thinking...
      </div>
    )}
  </>
)}

        
      </div>

      {/* Uploaded File */}
{fileName && (
  <FileAttachment fileName={fileName} />
)}


{/* Input */}
<MessageInput
  onSend={handleSend}
  onPDFUpload={handlePDFUpload}
/>
    </div>
  );
}