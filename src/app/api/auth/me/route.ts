import { NextResponse } from "next/server";
import { getCurrentUserId, sanitizeUser } from "@/lib/auth";
import { getUserById } from "@/lib/store";
import { hasOpenAI } from "@/lib/openai";

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ user: null, aiEnabled: hasOpenAI() });
  }
  const user = await getUserById(userId);
  if (!user) {
    return NextResponse.json({ user: null, aiEnabled: hasOpenAI() });
  }
  return NextResponse.json({
    user: sanitizeUser(user),
    aiEnabled: hasOpenAI(),
  });
}
