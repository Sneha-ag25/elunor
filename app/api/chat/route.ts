import Groq from "groq-sdk";
import { NextResponse } from "next/server";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const message = body.message;
    const pdfText = body.pdfText;
    const completion = await groq.chat.completions.create({
      messages: [
  {
    role: "user",
    content: `
PDF CONTENT:
${pdfText}

QUESTION:
${message}
`,
  },
],
      model: "llama-3.3-70b-versatile",
    });

    const reply =
      completion.choices[0]?.message?.content ||
      "No response received.";

    return NextResponse.json({
      reply,
    });

  } catch (error: any) {
    console.error("GROQ ERROR:", error);

    return NextResponse.json(
      {
        error: error.message,
      },
      {
        status: 500,
      }
    );
  }
}