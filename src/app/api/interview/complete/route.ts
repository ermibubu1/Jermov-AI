import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUserId } from "@/lib/auth";
import { generateReport } from "@/lib/interview-ai";
import { getSession, updateSession } from "@/lib/store";

const schema = z.object({
  sessionId: z.string().uuid(),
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

    if (session.report) {
      return NextResponse.json({ session });
    }

    const report = await generateReport(session.context, session.messages);
    const updated = await updateSession(session.id, {
      status: "completed",
      completedAt: new Date().toISOString(),
      report,
    });

    return NextResponse.json({ session: updated });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to generate report." },
      { status: 500 }
    );
  }
}
