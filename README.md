# Elunor

A Next.js web app for uploading PDF documents, previewing them side-by-side, and asking questions about the active document's text via Groq.

## Features

- **PDF upload & client-side text extraction**: Upload PDFs using the attachment icon (`📎`) in the message input. Text is extracted in the browser with `pdfjs-dist`.
- **Multiple document switching**: Toggle the Documents list (`📚 N Documents`) to switch between PDFs uploaded during the current session. Selecting a document updates the preview, active document, and extracted text sent with your next question.
- **Side-by-side PDF preview**: Clicking a document in the Documents list (or a file attachment card in the chat) opens the PDF in an embedded `<iframe>` viewer next to the chat.
- **AI Q&A via Groq**: Send questions (Enter or send button; Shift+Enter for a newline) to `POST /api/chat`, which forwards the question and the active PDF's extracted text to Groq's `openai/gpt-oss-120b` model.

## Tech Stack

- **Framework**: Next.js 16 (App Router), React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **LLM API**: `groq-sdk` (`openai/gpt-oss-120b`)
- **PDF parsing**: `pdfjs-dist` (client-side text extraction)
- **PDF display**: Browser `<iframe>` with `URL.createObjectURL`

> Note: `@google/genai`, `openai`, and `react-pdf` are listed in `package.json` but are not currently used in the app.

## Setup

### Prerequisites

- Node.js and npm
- A [Groq API key](https://console.groq.com/)

### Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env.local` file in the project root with your Groq API key:

   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

   `.env*` files are ignored by Git — never commit API keys.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create a production build
- `npm start` — Run the production server
- `npm run lint` — Run ESLint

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
