"use client";

import { useState } from "react";

interface Props {
  onSend: (message: string) => void;
  onPDFUpload?: (file: File) => void;
}

export default function MessageInput({
  onSend,
  onPDFUpload,
}: Props) {
  const [message, setMessage] = useState("");

  function handleSubmit() {
    if (!message.trim()) return;

    onSend(message);

    setMessage("");
  }

  return (
  <div className="p-6">
    <div className="max-w-4xl mx-auto bg-zinc-900 border border-zinc-800 rounded-3xl p-4">
      
      <textarea
        placeholder="Ask Elunor anything..."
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
        className="
          w-full
          bg-transparent
          resize-none
          outline-none
          min-h-[50px]
          text-white 
          placeholder:text-zinc-500
        "
      />

      <div className="flex items-center justify-between mt-3">
        
        <input
         type="file"
         accept="application/pdf"
         className="hidden"
         id="chat-pdf-upload"
         onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
         const file = e.target.files?.[0];

         if (file && onPDFUpload) {
            console.log("FILE SELECTED:", file.name);
            onPDFUpload(file);
         }
        }}
        />
        <label
         htmlFor="chat-pdf-upload"
         onClick={() => console.log("CLIP CLICKED")}
         className="
           text-zinc-400
             hover:text-white
             text-xl
             cursor-pointer
          "
        >
        📎
        </label>

        <button
          onClick={handleSubmit}
          className="
          w-10
          h-10
          rounded-xl
          bg-violet-500
         hover:bg-violet-400
          shadow-lg
          shadow-violet-500/60
          flex
    items-center
    justify-center
    text-white
    font-bold
    transition-all
  "
>
  ↑
</button>

      </div>
    </div>
  </div>
);
}