export const APP_CONFIG = {
  aiModel: "openai/gpt-oss-120b",
  pdfWorkerSrc: "/pdf.worker.min.mjs",
  maxPdfFileBytes: 20 * 1024 * 1024, // 20 MB client-side guard
  maxPdfTextChars: 24_000, // ~6,000 tokens before Stage 3 chunking/retrieval
  maxMessageChars: 4_000,
  maxRequestBodyBytes: 128 * 1024, // 128 KB API request body limit
} as const;
