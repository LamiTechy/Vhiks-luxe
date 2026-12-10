import { NextResponse } from "next/server";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashPassword, newId } from "@/lib/auth-users";

const bodySchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name.").max(80),
  email: z.email("Enter a valid email address.").max(200),
  password: z.string().min(8, "Use at least 8 characters.").max(100),
});

/**
 * Customer signup. Requires the Neon database (accounts are DB-backed);
 * orders are tied to the email, so signing in later surfaces order history.
 */
export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return NextResponse.json({ error: first?.message ?? "Please check your details." }, { status: 400 });
  }

  if (!db) {
    return NextResponse.json(
      { error: "Accounts aren't available right now — try again later." },
      { status: 503 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  try {
    const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (existing) {
      return NextResponse.json(
        { error: "An account already exists for this email — sign in instead." },
        { status: 409 }
      );
    }
    const passwordHash = await hashPassword(parsed.data.password);
    await db.insert(users).values({
      id: newId("user"),
      name: parsed.data.name,
      email,
      passwordHash,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    console.error("[register] failed:", err);
    return NextResponse.json(
      { error: "Could not create the account right now — try again." },
      { status: 500 }
    );
  }
}
