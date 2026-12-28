# Elunor

A Next.js web app for viewing PDFs side-by-side and asking questions about the active document using Groq.

**Author:** Sneha Agarwal

## Overview

Reading PDFs alongside an AI chat usually means switching between separate apps and copying text into prompts by hand. Elunor brings PDF viewing, client-side text extraction, and Q&A into one split-screen workspace so you can upload PDFs for the current session, preview them next to the chat, switch between them, and ask questions about whichever document is active.

## Key Features

- **PDF upload & client-side text extraction**: Upload PDF files (`application/pdf`) using the attachment icon (`📎`) in the message input. Text is extracted page-by-page in the browser with `pdfjs-dist`.
- **Session document list & switching**: Toggle the Documents list (`📚 N Documents`) to switch between PDFs uploaded during the current session. Selecting a document updates the PDF preview, the active document, and the extracted text sent with your next question.
- **Side-by-side PDF preview**: Clicking a document in the Documents list (or a file attachment card in the chat) opens the PDF in an embedded `<iframe>` viewer next to the chat.
- **AI Q&A via Groq**: Send questions with Enter or the `↑` button (`Shift+Enter` inserts a newline). Requests go to `POST /api/chat`, which forwards the question and the active PDF's extracted text to Groq's `openai/gpt-oss-120b` model and displays a `Thinking...` indicator while waiting for the reply.

## How It Works

```text
PDF upload → Browser text extraction (pdfjs-dist) → POST /api/chat → Groq (openai/gpt-oss-120b) → Answer
```

1. **PDF upload**: Selecting a file in `components/ChatArea/MessageInput.tsx` triggers `handlePDFUpload` in `components/ChatArea/ChatArea.tsx`, creates an object URL with `URL.createObjectURL(file)`, adds a file card to the chat, and saves the document in React state.
2. **Text extraction**: `extractTextFromPDF` in `lib/pdf.ts` uses `pdfjs-dist` in the browser to read each page and join its text items into a single string (`pdfText`).
3. **API route**: Submitting a question sends a `POST /api/chat` request with `{ message, pdfText }` to `app/api/chat/route.ts`.
4. **Groq**: The route handler reads `process.env.GROQ_API_KEY` via `groq-sdk` and calls `groq.chat.completions.create` using `openai/gpt-oss-120b`, passing `PDF CONTENT` and `QUESTION` in a single user message.
5. **Answer**: The route returns `{ reply }` (or `{ error }` with HTTP `500` on failure), and `ChatArea` renders the reply as a message bubble in the chat.

## Tech Stack

- **Framework**: Next.js `16.2.6` (App Router), React `19.2.4`, TypeScript (`^5`)
- **Styling**: Tailwind CSS `^4` (`@tailwindcss/postcss`)
- **LLM API**: `groq-sdk` (`^1.2.1`) with model `openai/gpt-oss-120b`
- **PDF text extraction**: `pdfjs-dist` (`^6.0.227`)
- **PDF display**: Browser `<iframe>` with `URL.createObjectURL`
- **Linting**: ESLint `^9` (`eslint-config-next` `16.2.6`)

> Note: `@google/genai`, `openai`, and `react-pdf` are listed in `package.json` but are not currently imported or used in the app.

## Project Structure

```text
app/
  api/chat/route.ts          # POST /api/chat handler calling Groq (openai/gpt-oss-120b)
  globals.css                # Global styles
  layout.tsx                 # Root layout and Geist font setup
  page.tsx                   # Top-level state (pdfText, pdfUrl, showPdf, documents, activeDocument)
components/
  ChatArea/
    ChatArea.tsx             # Upload handling, document switcher, chat messages, API calls
    FileAttachment.tsx       # File card rendered inside the chat
    MessageBubble.tsx        # User and AI message bubbles
    MessageInput.tsx         # Textarea, PDF upload input (📎), and send button (↑)
    WelcomeScreen.tsx        # Initial empty-chat screen
  PDFViewer.tsx              # Side-by-side <iframe> PDF preview
  Sidebar.tsx                # Minimal sidebar displaying the Elunor title
lib/
  pdf.ts                     # Client-side PDF text extraction using pdfjs-dist
types/
  Document.ts                # Document type ({ id, name, url, text })
public/                      # Static assets (includes pdf.worker files not currently referenced by lib/pdf.ts)
```

## Quickstart

### Prerequisites

- Node.js and npm
- A Groq API key

> `.env*` files are ignored by `.gitignore` — never commit API keys.

### Windows (PowerShell)

```powershell
git clone https://github.com/Sneha-ag25/elunor.git
cd elunor
npm install
Set-Content -Path .env.local -Value "GROQ_API_KEY=your_groq_api_key_here"
npm run dev
```

If PowerShell blocks `npm.ps1` due to script execution policy, use `npm.cmd install` and `npm.cmd run dev` instead.

### macOS / Linux

```bash
git clone https://github.com/Sneha-ag25/elunor.git
cd elunor
npm install
printf 'GROQ_API_KEY=your_groq_api_key_here\n' > .env.local
npm run dev
```

Open `http://localhost:3000` in your browser.

### Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create a production build
- `npm start` — Run the production server
- `npm run lint` — Run ESLint

## How to Try It

1. Start the dev server and open `http://localhost:3000`.
2. Click the attachment icon (`📎`) in the message input and select a text-based PDF.
3. Wait briefly for extraction to complete (you can confirm in browser DevTools via the `Extracted text length:` log from `lib/pdf.ts`).
4. Ask a question about the PDF and press Enter or click `↑`. The chat shows `Thinking...` and then displays the reply from Groq.
5. Upload a second PDF using `📎`, then click `📚 2 Documents` in the top-right and select the first PDF. Both the side-by-side preview and the text sent with your next question switch back to the first PDF.

## AI and Privacy

- PDF files are read in the browser: `URL.createObjectURL` powers the local `<iframe>` preview and `pdfjs-dist` extracts the text client-side. The app does not store uploaded PDF files in a server directory or database.
- When you send a question, the extracted text of the active PDF (`pdfText`) and your message are sent from the browser to the app's API route (`POST /api/chat`), which forwards them to Groq's API (`openai/gpt-oss-120b`) using the server's `GROQ_API_KEY`.
- `lib/pdf.ts` loads the PDF.js worker script from `unpkg.com` at runtime.
- Avoid uploading confidential or sensitive PDFs unless you are comfortable with their extracted text being sent to Groq.

## Limitations

- **No persistence or auth**: Uploaded documents, extracted text, and chat messages live only in client-side React state and are cleared on page refresh. There is no database, login, saved chat history, or multi-chat management.
- **Single-turn context**: `POST /api/chat` only sends the current message and the active PDF's text. Previous messages in the chat are not included as conversation history.
- **One active document at a time**: Only the currently active PDF's extracted text is sent to the model; querying across multiple PDFs simultaneously is not supported.
- **No chunking or RAG**: The entire extracted text of the active PDF is placed directly into the prompt, so very large PDFs may hit model token limits.
- **Text-based PDFs only**: No OCR is performed, so scanned or image-only PDFs will produce little or no extracted text.
- **External PDF.js worker**: `lib/pdf.ts` loads the worker script from `unpkg.com`, so PDF text extraction requires network access.
- **Attachment card click behavior**: Clicking an older file attachment card inside the chat opens the preview panel for whatever `pdfUrl` is currently active; use the Documents dropdown (`📚 N Documents`) to switch between uploaded PDFs.
- **No automated tests**: No test runner or test suite is currently configured.
- **Minimal error handling & UI state**: API/extraction issues are mostly logged to the console, the Documents list does not highlight the active document, object URLs are not revoked until unload, and the file input is not reset after selection (so re-selecting the exact same file back-to-back will not re-trigger `onChange`).
