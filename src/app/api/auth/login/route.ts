import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  createSessionToken,
  sanitizeUser,
  setAuthCookie,
} from "@/lib/auth";
import { getUserByEmail } from "@/lib/store";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const user = await getUserByEmail(body.email);
    if (!user || !(await compare(body.password, user.passwordHash))) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = await createSessionToken(user);
    await setAuthCookie(token);

    return NextResponse.json({ user: sanitizeUser(user) });
  } catch {
    return NextResponse.json({ error: "Login failed." }, { status: 400 });
  }
}
