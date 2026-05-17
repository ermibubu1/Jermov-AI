import { hash } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  sanitizeUser,
  setAuthCookie,
} from "@/lib/auth";
import { createUser, getUserByEmail } from "@/lib/store";
import type { User } from "@/lib/types";
import { v4 as uuid } from "uuid";

const schema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(100),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const existing = await getUserByEmail(body.email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const user: User = {
      id: uuid(),
      email: body.email.toLowerCase(),
      name: body.name,
      passwordHash: await hash(body.password, 10),
      plan: "free",
      sessionsUsedThisMonth: 0,
      createdAt: new Date().toISOString(),
    };

    await createUser(user);
    const token = await createSessionToken(user);
    await setAuthCookie(token);

    return NextResponse.json({ user: sanitizeUser(user) });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid input." }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Registration failed." },
      { status: 500 }
    );
  }
}
