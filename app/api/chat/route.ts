import Groq from "groq-sdk";
import { NextResponse } from "next/server";
import { APP_CONFIG } from "@/lib/config";

type ChatRequestBody = {
  message?: unknown;
  pdfText?: unknown;
  documentName?: unknown;
};

function getFriendlyGroqError(error: unknown): {
  message: string;
  status: number;
} {
  const errObj =
    error && typeof error === "object"
      ? (error as {
          status?: number;
          code?: string;
          message?: string;
          headers?: { get?: (name: string) => string | null } | Record<string, string>;
        })
      : null;

  const statusCode = errObj?.status;
  const rawMessage = errObj?.message ?? "";
  const lower = rawMessage.toLowerCase();

  if (statusCode === 401 || lower.includes("invalid api key")) {
    return {
      status: 401,
      message:
        "Invalid GROQ_API_KEY. Please check your key in .env.local and restart the dev server.",
    };
  }

  if (
    statusCode === 429 ||
    errObj?.code === "rate_limit_exceeded" ||
    lower.includes("rate limit") ||
    lower.includes("tokens per minute")
  ) {
    let retryHint = "";
    const headerVal =
      errObj?.headers &&
      typeof errObj.headers === "object" &&
      "get" in errObj.headers &&
      typeof errObj.headers.get === "function"
        ? errObj.headers.get("retry-after")
        : null;

    if (headerVal) {
      const secs = Math.ceil(Number(headerVal));
      if (Number.isFinite(secs) && secs > 0) {
        retryHint = ` Try again in about ${secs}s.`;
      }
    } else {
      const match = rawMessage.match(/try again in\s+([0-9.]+(?:ms|s|m))/i);
      if (match) {
        retryHint = ` Try again in about ${match[1]}.`;
      }
    }

    return {
      status: 429,
      message: `Groq rate limit reached.${retryHint} Large documents use more tokens per minute, so waiting briefly or uploading a shorter PDF can help.`,
    };
  }

  if (
    statusCode === 413 ||
    lower.includes("request too large") ||
    lower.includes("context_length") ||
    lower.includes("reduce the length") ||
    lower.includes("maximum context")
  ) {
    return {
      status: 413,
      message:
        "This document is too large to send in a single Groq request. Try a shorter PDF or fewer pages for now.",
    };
  }

  if (
    lower.includes("enotfound") ||
    lower.includes("econnrefused") ||
    lower.includes("fetch failed") ||
    lower.includes("network") ||
    lower.includes("timeout")
  ) {
    return {
      status: 502,
      message:
        "Could not reach Groq right now. Please check your internet connection and try again.",
    };
  }

  return {
    status: 500,
    message:
      "Something went wrong while generating a reply. Please try again in a moment.",
  };
}

export async function POST(req: Request) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "Missing GROQ_API_KEY. Add GROQ_API_KEY=your_key to .env.local and restart the dev server.",
      },
      { status: 503 }
    );
  }

  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (
      Number.isFinite(contentLength) &&
      contentLength > APP_CONFIG.maxRequestBodyBytes
    ) {
      return NextResponse.json(
        {
          error: `Request is too large (limit is ${Math.round(
            APP_CONFIG.maxRequestBodyBytes / 1024
          )} KB). Try a shorter PDF or fewer pages.`,
        },
        { status: 413 }
      );
    }
  }

  let rawBody: string;
  try {
    rawBody = await req.text();
  } catch {
    return NextResponse.json(
      { error: "Could not read the request body." },
      { status: 400 }
    );
  }

  const bodyBytes = new TextEncoder().encode(rawBody).length;
  if (bodyBytes > APP_CONFIG.maxRequestBodyBytes) {
    return NextResponse.json(
      {
        error: `Request is too large (limit is ${Math.round(
          APP_CONFIG.maxRequestBodyBytes / 1024
        )} KB). Try a shorter PDF or fewer pages.`,
      },
      { status: 413 }
    );
  }

  let body: ChatRequestBody;
  try {
    body = JSON.parse(rawBody) as ChatRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const message =
    typeof body.message === "string" ? body.message.trim() : "";
  const pdfText =
    typeof body.pdfText === "string" ? body.pdfText.trim() : "";
  const documentName =
    typeof body.documentName === "string" && body.documentName.trim()
      ? body.documentName.trim()
      : "attached document";

  if (!message) {
    return NextResponse.json(
      { error: "Please enter a question before sending." },
      { status: 400 }
    );
  }

  if (message.length > APP_CONFIG.maxMessageChars) {
    return NextResponse.json(
      {
        error: `Your message is too long (${message.length.toLocaleString()} characters). Please keep it under ${APP_CONFIG.maxMessageChars.toLocaleString()} characters.`,
      },
      { status: 400 }
    );
  }

  if (pdfText.length > APP_CONFIG.maxPdfTextChars) {
    return NextResponse.json(
      {
        error: `This document is too large for a single request (${pdfText.length.toLocaleString()} characters; current limit is ${APP_CONFIG.maxPdfTextChars.toLocaleString()} characters). Try a shorter PDF for now — chunking and retrieval are planned for Stage 3.`,
      },
      { status: 413 }
    );
  }

  const hasDocument = pdfText.length > 0;
  const systemPrompt = hasDocument
    ? `You are Elunor, a helpful AI study assistant. The student has uploaded a PDF named "${documentName}". Its extracted text is provided inside <document_text> tags. Use this text directly to answer the student's question accurately and clearly. Do not claim you cannot see or access the PDF.`
    : `You are Elunor, a helpful AI study assistant. No readable PDF text is currently attached to this request. If the student asks about "this PDF", "the uploaded file", or specific notes, let them know no readable PDF is currently attached and ask them to upload a text-based PDF.`;

  const userContent = hasDocument
    ? `<document_text name="${documentName}">\n${pdfText}\n</document_text>\n\nSTUDENT QUESTION:\n${message}`
    : message;

  try {
    const groq = new Groq({ apiKey });
    const completion = await groq.chat.completions.create({
      model: APP_CONFIG.aiModel,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userContent },
      ],
    });

    const reply =
      completion.choices[0]?.message?.content?.trim() ||
      "No response received from the model.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("GROQ ERROR:", error);
    const friendly = getFriendlyGroqError(error);
    return NextResponse.json(
      { error: friendly.message },
      { status: friendly.status }
    );
  }
}
