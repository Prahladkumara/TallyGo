import { NextResponse } from "next/server";

const MAX_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 1500;

export async function POST(request) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  if (!apiKey) {
    return NextResponse.json(
      { error: "Chat is not configured yet. Add GEMINI_API_KEY to the server environment." },
      { status: 503 },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The request body must be valid JSON." }, { status: 400 });
  }

  if (!Array.isArray(body?.messages)) {
    return NextResponse.json({ error: "Messages must be provided as a list." }, { status: 400 });
  }

  const messages = body.messages
    .filter((message) =>
      message
      && (message.role === "user" || message.role === "assistant")
      && typeof message.text === "string",
    )
    .slice(-MAX_MESSAGES)
    .map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.text.trim().slice(0, MAX_MESSAGE_LENGTH) }],
    }))
    .filter((message) => message.parts[0].text);

  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "Send a message to start the conversation." }, { status: 400 });
  }

  let geminiResponse;
  try {
    geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "You are the helpful TallyGo assistant. Answer clearly and concisely, especially questions about tracking and splitting group trip expenses, balances, and settling up. Do not claim to see a user's trip data unless it is included in their message.",
            }],
          },
          contents: messages,
          generationConfig: { maxOutputTokens: 512 },
        }),
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Could not connect to the chat service. Please try again." },
      { status: 502 },
    );
  }

  let result;
  try {
    result = await geminiResponse.json();
  } catch {
    return NextResponse.json(
      { error: "The chat service returned an invalid response. Please try again." },
      { status: 502 },
    );
  }

  if (!geminiResponse.ok) {
    console.error("Gemini chat request failed:", geminiResponse.status, result?.error?.message);
    return NextResponse.json(
      { error: "The chat service couldn’t answer right now. Please try again later." },
      { status: 502 },
    );
  }

  const reply = result?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text)
    .filter((text) => typeof text === "string")
    .join("")
    .trim();

  if (!reply) {
    return NextResponse.json(
      { error: "The chat service returned an empty response. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ reply });
}
