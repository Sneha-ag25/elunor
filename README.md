# Elunor

A Next.js web app for viewing PDFs side-by-side and asking questions about the active document using Groq.

Author: Sneha Agarwal

Live demo: https://elunor-opal.vercel.app

## Overview

Reading PDFs alongside an AI chat usually means switching between separate apps and copying text into prompts by hand. Elunor brings PDF viewing, local client-side text extraction, and Q&A into one split-screen workspace so you can upload PDFs for the current session, preview them next to the chat, switch between them, and ask questions about whichever document is active.

## What Works Right Now (Stage 1: Reliability)

- **Local PDF.js text extraction**: Upload PDF files (`application/pdf`) using the attachment icon (`📎`) in the message input. Text is extracted page-by-page in the browser using `pdfjs-dist` and a locally served worker (`/pdf.worker.min.mjs`), so extraction works without calling an external CDN.
- **Processing, ready, and failed states**: Uploaded documents display clear `Processing…`, `Ready · Np`, or `Failed` states in both the chat card and the Documents menu. Send is disabled while text is extracting or when the active PDF failed to extract (with a **Clear** button to dismiss a failed file).
- **Empty-text / scanned PDF detection**: PDFs with no selectable text (such as scanned or image-only PDFs), password-protected PDFs, invalid PDFs, and oversized files (`> 20 MB`) show clear error messages instead of silently sending empty text.
- **Document switching & preview**: Clicking a document in the Documents dropdown (`📚 N Documents`) or clicking its file attachment card in the chat activates that exact document and opens it in the side-by-side `<iframe>` PDF preview. The active document is highlighted in the dropdown.
- **AI Q&A via Groq (`openai/gpt-oss-120b`)**: Send questions with Enter or the `↑` button (`Shift+Enter` inserts a newline). Requests go to `POST /api/chat`, which forwards the question and the active PDF's extracted text inside a structured prompt with system instructions to Groq using the model configured in `lib/config.ts`.
- **Helpful API error handling**: Clear, actionable error messages are returned and displayed in the chat for missing or invalid `GROQ_API_KEY`, rate limits (HTTP `429`), oversized requests/documents (HTTP `413`), invalid requests (`400`), and network errors.
- **Request limits**: Enforces single-request limits in `lib/config.ts` (`20 MB` max PDF file size, `24,000` max extracted text characters, `4,000` max message characters, `128 KB` max API body size).
- **Clean dependency footprint**: Unused packages (`@google/genai`, `openai`, `react-pdf`) have been removed, and `next`, `eslint-config-next`, and `pdfjs-dist` are updated with `0` reported `npm audit` vulnerabilities.

## How It Works

```text
PDF upload → Local browser extraction (pdfjs-dist + /pdf.worker.min.mjs) → POST /api/chat → Groq (openai/gpt-oss-120b) → Answer
```

1. **PDF upload**: Selecting a file in `components/ChatArea/MessageInput.tsx` triggers `handlePDFUpload` in `components/ChatArea/ChatArea.tsx`, resets the file input (so the same file can be re-uploaded), creates an object URL, opens the PDF preview, and sets the document status to `processing`.
2. **Text extraction**: `extractTextFromPDF` in `lib/pdf.ts` uses `pdfjs-dist` with the local worker `/pdf.worker.min.mjs` to extract text from every page, validates that selectable text exists, and releases PDF resources in a `finally` block.
3. **API route**: Submitting a question sends `POST /api/chat` with `{ message, pdfText, documentName }` to `app/api/chat/route.ts`. The route validates `GROQ_API_KEY`, body size, message length, and text length before calling Groq.
4. **Groq**: The route calls `groq.chat.completions.create` using `APP_CONFIG.aiModel` (`openai/gpt-oss-120b`) with a system prompt tailored to whether readable PDF text is attached.
5. **Answer or error**: Returns `{ reply }` or `{ error }` with an appropriate HTTP status code (`400`, `401`, `413`, `429`, `502`, `503`, `500`), rendered directly in the chat.

## Tech Stack

- **Framework**: Next.js `^16.5.3` (App Router), React `19.2.4`, TypeScript (`^5`)
- **Styling**: Tailwind CSS `^4` (`@tailwindcss/postcss`)
- **LLM API**: `groq-sdk` (`^1.2.1`) with model `openai/gpt-oss-120b` (configured in `lib/config.ts`)
- **PDF text extraction**: `pdfjs-dist` (`^6.5.438`) with local worker `public/pdf.worker.min.mjs`
- **PDF display**: Browser `<iframe>` with `URL.createObjectURL`
- **Linting**: ESLint `^9` (`eslint-config-next` `^16.5.3`)

## Project Structure

```text
app/
  api/chat/route.ts          # POST /api/chat handler calling Groq with validation & friendly errors
  globals.css                # Global styles
  layout.tsx                 # Root layout, Geist fonts, and metadata
  page.tsx                   # Top-level state and object URL cleanup
components/
  ChatArea/
    ChatArea.tsx             # Upload handling, processing states, switcher, chat messages, API calls
    FileAttachment.tsx       # File card with processing/ready/failed status badges
    MessageBubble.tsx        # User, AI, and error message bubbles
    MessageInput.tsx         # Textarea, PDF upload input (📎), disabled states, send button (↑)
    WelcomeScreen.tsx        # Initial empty-chat screen
  PDFViewer.tsx              # Side-by-side <iframe> PDF preview
  Sidebar.tsx                # Minimal sidebar displaying the Elunor title
lib/
  config.ts                  # Single config place (AI model, worker path, size limits)
  pdf.ts                     # Client-side PDF text extraction and error classification
types/
  Document.ts                # Document and DocumentStatus types
public/
  pdf.worker.min.mjs         # Local PDF.js worker matching installed pdfjs-dist version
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
- `npm run start` — Run the production server
- `npm run lint` — Run ESLint

> Note: After upgrading `pdfjs-dist`, copy `node_modules/pdfjs-dist/build/pdf.worker.min.mjs` to `public/pdf.worker.min.mjs` so the local worker version matches.

## AI and Privacy

- PDF files stay in the browser: `URL.createObjectURL` powers the local `<iframe>` preview and `pdfjs-dist` extracts text client-side using the local `/pdf.worker.min.mjs` worker.
- When you send a question, the extracted text of the active PDF (`pdfText`), document name, and your message are sent to `POST /api/chat`, which forwards them to Groq's API (`openai/gpt-oss-120b`) using the server-side `GROQ_API_KEY`.
- Avoid uploading confidential or sensitive PDFs unless you are comfortable with their extracted text being sent to Groq.

## Current Limitations

- **No persistence or auth yet**: Documents and chats live in React state and clear on refresh (IndexedDB saving is planned for Stage 4).
- **No chunking or RAG yet**: The active PDF's text is sent in one request up to `24,000` characters (page-by-page chunking, keyword retrieval, citations, and notes-only mode are planned for Stage 3).
- **Single-turn context**: Previous chat messages are not yet sent as conversation history (planned for Stage 3).
- **Basic UI layout**: Resizable divider, collapsible document sidebar, markdown/formula rendering, and study tools are planned for Stages 2 and 4.
- **Text-based PDFs only**: No OCR is performed for scanned or image-only PDFs.
- **No public deployment rate limiting**: Before deploying publicly, add per-user/IP rate limiting alongside the existing request size limits.
- **No automated tests**: No test runner or test suite is currently configured.
