import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUserId } from "@/lib/auth";
import { generateFollowUp, getRealtimeHint } from "@/lib/interview-ai";
import { getSession, updateSession } from "@/lib/store";

const schema = z.object({
  sessionId: z.string().uuid(),
  answer: z.string().min(1).max(10000),
});

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = schema.parse(await request.json());
    const session = await getSession(body.sessionId);

    if (!session || session.userId !== userId) {
      return NextResponse.json({ error: "Session not found." }, { status: 404 });
    }
    if (session.status !== "active") {
      return NextResponse.json(
        { error: "Interview already completed." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const messages = [
      ...session.messages,
      { role: "candidate" as const, content: body.answer, timestamp: now },
    ];

    const nextQuestion = await generateFollowUp(
      session.context,
      messages,
      session.questionCount,
      session.maxQuestions
    );

    const updatedMessages = [
      ...messages,
      {
        role: "interviewer" as const,
        content: nextQuestion,
        timestamp: new Date().toISOString(),
      },
    ];

    const isComplete = session.questionCount >= session.maxQuestions;
    const updated = await updateSession(session.id, {
      messages: updatedMessages,
      questionCount: session.questionCount + 1,
      status: isComplete ? "completed" : "active",
      completedAt: isComplete ? new Date().toISOString() : undefined,
    });

    let hint: string | null = null;
    const lastInterviewer = messages
      .filter((m) => m.role === "interviewer")
      .at(-1);
    if (lastInterviewer && !isComplete) {
      hint = await getRealtimeHint(session.context, lastInterviewer.content);
    }

    return NextResponse.json({
      session: updated,
      hint,
      isComplete,
    });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid answer." }, { status: 400 });
    }
    console.error(e);
    return NextResponse.json({ error: "Failed to process answer." }, { status: 500 });
  }
}
