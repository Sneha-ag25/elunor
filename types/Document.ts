export type DocumentStatus = "processing" | "ready" | "failed";

export type Document = {
  id: string;
  name: string;
  url: string;
  text: string;
  status: DocumentStatus;
  error?: string;
  pageCount?: number;
  charCount?: number;
};
