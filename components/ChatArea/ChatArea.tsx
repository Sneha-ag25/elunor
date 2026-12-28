"use client";

import { useRef, useState } from "react";
import WelcomeScreen from "./WelcomeScreen";
import MessageBubble from "./MessageBubble";
import FileAttachment from "./FileAttachment";
import MessageInput from "./MessageInput";
import { APP_CONFIG } from "@/lib/config";
import { extractTextFromPDF, PDFExtractionError } from "@/lib/pdf";
import { Document } from "@/types/Document";

type ChatAreaProps = {
  documents: Document[];
  setDocuments: React.Dispatch<React.SetStateAction<Document[]>>;
  activeDocument: Document | null;
  setActiveDocument: React.Dispatch<React.SetStateAction<Document | null>>;
  setPdfUrl: (url: string) => void;
  setShowPdf: (value: boolean) => void;
};

type Message =
  | { id: string; role: "user" | "ai" | "error"; text: string }
  | { id: string; role: "file"; documentId: string; text: string };

export default function ChatArea({
  documents,
  setDocuments,
  activeDocument,
  setActiveDocument,
  setPdfUrl,
  setShowPdf,
}: ChatAreaProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDocuments, setShowDocuments] = useState(false);
  const activeDocIdRef = useRef<string | null>(null);

  function selectDocument(doc: Document) {
    activeDocIdRef.current = doc.id;
    setActiveDocument(doc);
    setPdfUrl(doc.url);
    setShowPdf(true);
  }

  function clearActiveDocument() {
    activeDocIdRef.current = null;
    setActiveDocument(null);
    setPdfUrl("");
    setShowPdf(false);
  }

  async function handlePDFUpload(file: File) {
    const docId = crypto.randomUUID();
    const fileUrl = URL.createObjectURL(file);

    const processingDoc: Document = {
      id: docId,
      name: file.name,
      url: fileUrl,
      text: "",
      status: "processing",
    };

    activeDocIdRef.current = docId;
    setDocuments((prev) => [...prev, processingDoc]);
    setActiveDocument(processingDoc);
    setPdfUrl(fileUrl);
    setShowPdf(true);

    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: "file",
        documentId: docId,
        text: file.name,
      },
    ]);

    try {
      const result = await extractTextFromPDF(file);
      const readyDoc: Document = {
        ...processingDoc,
        status: "ready",
        text: result.text,
        pageCount: result.pageCount,
        charCount: result.charCount,
      };

      setDocuments((prev) =>
        prev.map((doc) => (doc.id === docId ? readyDoc : doc))
      );

      if (activeDocIdRef.current === docId) {
        setActiveDocument(readyDoc);
      }

      if (result.charCount > APP_CONFIG.maxPdfTextChars) {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "error",
            text: `"${file.name}" has ${result.charCount.toLocaleString()} characters of text, which exceeds the current single-request limit (${APP_CONFIG.maxPdfTextChars.toLocaleString()} characters). Asking about it may fail until Stage 3 adds chunking and retrieval.`,
          },
        ]);
      }
    } catch (error) {
      const errorMessage =
        error instanceof PDFExtractionError
          ? error.message
          : "Failed to read this PDF. Please try a different text-based PDF.";

      const failedDoc: Document = {
        ...processingDoc,
        status: "failed",
        error: errorMessage,
      };

      setDocuments((prev) =>
        prev.map((doc) => (doc.id === docId ? failedDoc : doc))
      );

      if (activeDocIdRef.current === docId) {
        setActiveDocument(failedDoc);
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "error",
          text: `${file.name}: ${errorMessage}`,
        },
      ]);
    }
  }

  async function handleSend(message: string) {
    if (!message.trim()) return;
    if (
      activeDocument?.status === "processing" ||
      activeDocument?.status === "failed"
    ) {
      return;
    }

    setIsLoading(true);
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", text: message },
    ]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          pdfText: activeDocument?.status === "ready" ? activeDocument.text : "",
          documentName:
            activeDocument?.status === "ready" ? activeDocument.name : undefined,
        }),
      });

      const contentType = response.headers.get("content-type") ?? "";
      let data: { reply?: string; error?: string } | null = null;

      if (contentType.includes("application/json")) {
        data = (await response.json()) as { reply?: string; error?: string };
      }

      if (!response.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: crypto.randomUUID(),
            role: "error",
            text:
              data?.error ||
              (response.status === 413
                ? "This document is too large to send in one request. Please try a shorter PDF."
                : response.status === 429
                ? "Rate limit reached. Please wait a moment and try again."
                : `Request failed (HTTP ${response.status}). Please try again.`),
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "ai",
          text: data?.reply ?? "No response received from the model.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "error",
          text: "Network error: could not reach the chat API. Make sure the dev server is running and try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  const isActiveProcessing = activeDocument?.status === "processing";
  const isActiveFailed = activeDocument?.status === "failed";
  const sendDisabled = isActiveProcessing || isActiveFailed;
  const disabledReason = isActiveProcessing
    ? `Extracting text from ${activeDocument.name}… Send unlocks when ready.`
    : isActiveFailed
    ? "This PDF could not be read. Upload another PDF or clear it to chat."
    : undefined;

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
        <div className="min-w-0 text-xs text-zinc-400">
          {activeDocument ? (
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  activeDocument.status === "ready"
                    ? "bg-emerald-400"
                    : activeDocument.status === "processing"
                    ? "bg-amber-400 animate-pulse"
                    : "bg-red-400"
                }`}
              />
              <span className="truncate text-zinc-200 font-medium">
                {activeDocument.name}
              </span>
              {activeDocument.status === "processing" && (
                <span className="shrink-0 text-amber-300">Processing…</span>
              )}
              {activeDocument.status === "ready" && activeDocument.pageCount && (
                <span className="shrink-0 text-zinc-500">
                  {activeDocument.pageCount}{" "}
                  {activeDocument.pageCount === 1 ? "page" : "pages"}
                </span>
              )}
              {activeDocument.status === "failed" && (
                <button
                  type="button"
                  onClick={clearActiveDocument}
                  className="shrink-0 rounded-md border border-zinc-700 px-2 py-0.5 text-[11px] text-zinc-300 hover:bg-zinc-800 cursor-pointer"
                >
                  Clear
                </button>
              )}
            </div>
          ) : (
            <span>No document selected</span>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setShowDocuments((prev) => !prev)}
            className="text-sm bg-zinc-900 border border-zinc-800 hover:border-zinc-700 px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
          >
            📚 {documents.length}{" "}
            {documents.length === 1 ? "Document" : "Documents"}
          </button>

          {showDocuments && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl border border-zinc-800 bg-zinc-950 p-2 shadow-2xl z-20">
              {documents.length === 0 ? (
                <p className="px-2 py-3 text-xs text-zinc-500 text-center">
                  No PDFs uploaded yet. Click 📎 below to add one.
                </p>
              ) : (
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {documents.map((doc) => {
                    const isActive = activeDocument?.id === doc.id;
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => {
                          selectDocument(doc);
                          setShowDocuments(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                          isActive
                            ? "bg-violet-500/20 text-white border border-violet-500/40"
                            : "text-zinc-300 hover:bg-zinc-900"
                        }`}
                      >
                        <span className="truncate">{doc.name}</span>
                        <span
                          className={`shrink-0 text-[10px] font-medium ${
                            doc.status === "ready"
                              ? "text-emerald-400"
                              : doc.status === "processing"
                              ? "text-amber-300"
                              : "text-red-400"
                          }`}
                        >
                          {doc.status === "ready"
                            ? "Ready"
                            : doc.status === "processing"
                            ? "Processing"
                            : "Failed"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full">
            <WelcomeScreen />
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              if (msg.role === "file") {
                const doc = documents.find((d) => d.id === msg.documentId);
                return (
                  <FileAttachment
                    key={msg.id}
                    fileName={msg.text}
                    status={doc?.status ?? "failed"}
                    pageCount={doc?.pageCount}
                    error={doc?.error}
                    isActive={activeDocument?.id === msg.documentId}
                    onClick={() => {
                      if (doc) selectDocument(doc);
                    }}
                  />
                );
              }

              return (
                <MessageBubble key={msg.id} role={msg.role} text={msg.text} />
              );
            })}

            {isLoading && (
              <div className="bg-zinc-900 border border-zinc-800 text-zinc-300 px-4 py-3 rounded-2xl max-w-[80%] text-sm">
                Thinking…
              </div>
            )}
          </>
        )}
      </div>

      <MessageInput
        onSend={handleSend}
        onPDFUpload={handlePDFUpload}
        disabled={sendDisabled}
        disabledReason={disabledReason}
        isSending={isLoading}
      />
    </div>
  );
}
