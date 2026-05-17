import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/lib/auth";
import { getOpenAIClient, hasOpenAI } from "@/lib/openai";

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  if (!hasOpenAI()) {
    return NextResponse.json(
      { error: "Server transcription requires OPENAI_API_KEY in .env" },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const audio = formData.get("audio");

    if (!audio || !(audio instanceof Blob) || audio.size === 0) {
      return NextResponse.json({ error: "No audio received." }, { status: 400 });
    }

    const file = new File([audio], "recording.webm", {
      type: audio.type || "audio/webm",
    });

    const client = getOpenAIClient();
    const result = await client.audio.transcriptions.create({
      file,
      model: "whisper-1",
      language: "en",
    });

    return NextResponse.json({ text: result.text?.trim() || "" });
  } catch (e) {
    console.error("Transcription error:", e);
    return NextResponse.json(
      { error: "Could not transcribe audio. Try typing your answer." },
      { status: 500 }
    );
  }
}
