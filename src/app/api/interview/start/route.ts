import { NextResponse } from "next/server";
import { z } from "zod";
import { v4 as uuid } from "uuid";
import { getCurrentUserId } from "@/lib/auth";
import { generateFirstQuestion } from "@/lib/interview-ai";
import { canStartSession } from "@/lib/plans";
import {
  createSession,
  getUserById,
  updateUser,
} from "@/lib/store";
import type { InterviewSession } from "@/lib/types";

const schema = z.object({
  jobTitle: z.string().min(2).max(120),
  jobDescription: z.string().min(20).max(10000),
  requiredSkills: z.string().min(3).max(2000),
  resumeText: z.string().min(50).max(50000),
  industry: z.string().max(80).optional(),
});

export async function POST(request: Request) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  try {
    const body = schema.parse(await request.json());
    const user = await getUserById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (!canStartSession(user.plan, user.sessionsUsedThisMonth)) {
      return NextResponse.json(
        {
          error:
            "You've used your free sessions this month. Upgrade to Premium for unlimited practice.",
        },
        { status: 403 }
      );
    }

    const context = {
      jobTitle: body.jobTitle,
      jobDescription: body.jobDescription,
      requiredSkills: body.requiredSkills,
      resumeText: body.resumeText,
      industry: body.industry,
    };

    const firstQuestion = await generateFirstQuestion(context);
    const now = new Date().toISOString();
    const maxQuestions = user.plan === "free" ? 5 : 7;

    const session: InterviewSession = {
      id: uuid(),
      userId,
      context,
      messages: [
        {
          role: "interviewer",
          content: firstQuestion,
          timestamp: now,
        },
      ],
      status: "active",
      questionCount: 1,
      maxQuestions,
      createdAt: now,
    };

    await createSession(session);
    await updateUser(userId, {
      sessionsUsedThisMonth: user.sessionsUsedThisMonth + 1,
    });

    return NextResponse.json({ session });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Please fill in all required fields with enough detail." },
        { status: 400 }
      );
    }
    console.error(e);
    return NextResponse.json(
      { error: "Could not start interview." },
      { status: 500 }
    );
  }
}
