import { APP_CONFIG } from "@/lib/config";

export type PDFExtractionErrorCode =
  | "EMPTY_TEXT"
  | "FILE_TOO_LARGE"
  | "INVALID_PDF"
  | "PASSWORD_PROTECTED"
  | "WORKER_ERROR"
  | "UNKNOWN";

export class PDFExtractionError extends Error {
  code: PDFExtractionErrorCode;

  constructor(code: PDFExtractionErrorCode, message: string) {
    super(message);
    this.name = "PDFExtractionError";
    this.code = code;
  }
}

export type PDFExtractionResult = {
  text: string;
  pageCount: number;
  charCount: number;
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function extractTextFromPDF(
  file: File
): Promise<PDFExtractionResult> {
  if (file.type && file.type !== "application/pdf") {
    throw new PDFExtractionError(
      "INVALID_PDF",
      "Please select a valid PDF file (.pdf)."
    );
  }

  if (file.size > APP_CONFIG.maxPdfFileBytes) {
    throw new PDFExtractionError(
      "FILE_TOO_LARGE",
      `This PDF is ${formatBytes(file.size)}, which exceeds the ${formatBytes(
        APP_CONFIG.maxPdfFileBytes
      )} limit. Please upload a smaller PDF.`
    );
  }

  let loadingTask: {
    promise: Promise<{
      numPages: number;
      getPage: (pageNumber: number) => Promise<{
        getTextContent: () => Promise<{ items: unknown[] }>;
      }>;
    }>;
    destroy: () => Promise<void>;
  } | null = null;

  try {
    const pdfjsLib = await import("pdfjs-dist");
    pdfjsLib.GlobalWorkerOptions.workerSrc = APP_CONFIG.pdfWorkerSrc;

    const arrayBuffer = await file.arrayBuffer();
    const task = pdfjsLib.getDocument({ data: arrayBuffer });
    loadingTask = task;
    const pdf = await task.promise;

    const pages: string[] = [];

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => {
          if (item && typeof item === "object" && "str" in item) {
            return String((item as { str: unknown }).str);
          }
          return "";
        })
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      pages.push(pageText);
    }

    const text = pages.join("\n\n").trim();

    if (!text) {
      throw new PDFExtractionError(
        "EMPTY_TEXT",
        "This PDF has no selectable text. It may be scanned or image-only. Please upload a text-based PDF (OCR is planned for a later phase)."
      );
    }

    return {
      text,
      pageCount: pdf.numPages,
      charCount: text.length,
    };
  } catch (error) {
    if (error instanceof PDFExtractionError) {
      throw error;
    }

    const errName = error instanceof Error ? error.name : "";
    const errMessage = error instanceof Error ? error.message : String(error);

    if (
      errName === "PasswordException" ||
      /password/i.test(errMessage)
    ) {
      throw new PDFExtractionError(
        "PASSWORD_PROTECTED",
        "This PDF is password-protected. Please remove the password and upload it again."
      );
    }

    if (
      errName === "InvalidPDFException" ||
      /invalid pdf/i.test(errMessage) ||
      /missing pdf/i.test(errMessage)
    ) {
      throw new PDFExtractionError(
        "INVALID_PDF",
        "Could not read this PDF. The file may be corrupted or not a valid PDF."
      );
    }

    if (/worker/i.test(errMessage) || /fetch.*pdf\.worker/i.test(errMessage)) {
      throw new PDFExtractionError(
        "WORKER_ERROR",
        "The local PDF reader failed to start. Refresh the page and try again."
      );
    }

    throw new PDFExtractionError(
      "UNKNOWN",
      "Failed to extract text from this PDF. Please try another file."
    );
  } finally {
    if (loadingTask) {
      await loadingTask.destroy().catch(() => {
        // Ignore cleanup errors
      });
    }
  }
}
