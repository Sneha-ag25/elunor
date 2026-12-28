"use client";

import { useState } from "react";

interface Props {
  onSend: (message: string) => void;
  onPDFUpload?: (file: File) => void;
  disabled?: boolean;
  disabledReason?: string;
  isSending?: boolean;
}

export default function MessageInput({
  onSend,
  onPDFUpload,
  disabled = false,
  disabledReason,
  isSending = false,
}: Props) {
  const [message, setMessage] = useState("");

  const canSend = !disabled && !isSending && message.trim().length > 0;

  function handleSubmit() {
    if (!canSend) return;
    onSend(message.trim());
    setMessage("");
  }

  return (
    <div className="p-4 sm:p-6">
      <div className="max-w-4xl mx-auto bg-zinc-900 border border-zinc-800 rounded-3xl p-4">
        <textarea
          placeholder={
            disabled && disabledReason
              ? disabledReason
              : "Ask Elunor about your PDF..."
          }
          value={message}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setMessage(e.target.value)
          }
          onKeyDown={(e: React.KeyboardEvent<HTMLTextAreaElement>) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
          rows={1}
          disabled={isSending}
          className="
            w-full
            bg-transparent
            resize-none
            outline-none
            min-h-[50px]
            text-sm
            text-white
            placeholder:text-zinc-500
            disabled:opacity-60
          "
        />

        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-3 min-w-0">
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              id="chat-pdf-upload"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                const file = e.target.files?.[0];
                e.target.value = "";

                if (file && onPDFUpload) {
                  onPDFUpload(file);
                }
              }}
            />
            <label
              htmlFor="chat-pdf-upload"
              title="Upload PDF"
              className="
                text-zinc-400
                hover:text-white
                text-xl
                cursor-pointer
                transition-colors
              "
            >
              📎
            </label>
            {disabled && disabledReason && (
              <span className="truncate text-xs text-amber-300/90">
                {disabledReason}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSend}
            aria-label="Send message"
            title={
              disabled && disabledReason
                ? disabledReason
                : isSending
                ? "Waiting for reply..."
                : "Send message"
            }
            className="
              w-10
              h-10
              shrink-0
              rounded-xl
              bg-violet-500
              hover:bg-violet-400
              disabled:bg-zinc-700
              disabled:text-zinc-400
              disabled:shadow-none
              disabled:cursor-not-allowed
              shadow-lg
              shadow-violet-500/40
              flex
              items-center
              justify-center
              text-white
              font-bold
              transition-all
              cursor-pointer
            "
          >
            ↑
          </button>
        </div>
      </div>
    </div>
  );
}
