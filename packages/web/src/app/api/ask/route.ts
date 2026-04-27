import { getAnswer } from "@confluence-ai/core";
import type { ChatMessage } from "@confluence-ai/core";
import { NextRequest } from "next/server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { question, history } = await req.json();

    if (!question) {
      return new Response(JSON.stringify({ error: "Question is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const chatHistory = Array.isArray(history) ? (history as ChatMessage[]) : [];
    const answer = await getAnswer(question, chatHistory);

    return new Response(JSON.stringify({ answer }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error processing question:", error);
    return new Response(
      JSON.stringify({ error: "Error processing your question" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
}
