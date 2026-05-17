import { NextResponse } from "next/server";
import { getCurrentUserId, sanitizeUser } from "@/lib/auth";
import { getSessionsForUser, getUserById } from "@/lib/store";

export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await getUserById(userId);
  if (!user) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const sessions = await getSessionsForUser(userId);
  return NextResponse.json({
    user: sanitizeUser(user),
    sessions,
  });
}
