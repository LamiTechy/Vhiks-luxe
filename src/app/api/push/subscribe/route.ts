import { NextResponse } from "next/server";
import { z } from "zod";
import { readState, writeState } from "@/lib/appstate";

/**
 * Web push subscription store for order updates / back-in-stock alerts.
 * VAPID keys come from `npx web-push generate-vapid-keys` (see README).
 * Without NEXT_PUBLIC_VAPID_PUBLIC_KEY the route answers 501 (demo mode).
 */

const SUBS_KEY = "push-subs.json";

const subSchema = z.object({
  endpoint: z.url(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

interface PushSub {
  endpoint: string;
  keys: { p256dh: string; auth: string };
  slugs: string[];
  at: string;
}

function readSubs(): Promise<PushSub[]> {
  return readState<PushSub[]>(SUBS_KEY, []);
}

function writeSubs(subs: PushSub[]): Promise<void> {
  return writeState(SUBS_KEY, subs);
}

function vapidConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);
}

/** POST — save (or update) a push subscription. Body: { subscription, slugs? } */
export async function POST(request: Request) {
  if (!vapidConfigured()) {
    return NextResponse.json(
      { error: "Web push is not configured. Generate VAPID keys (see README)." },
      { status: 501 }
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = subSchema.safeParse((json as { subscription?: unknown })?.subscription);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid subscription." }, { status: 400 });
  }

  const slugs = Array.isArray((json as { slugs?: unknown })?.slugs)
    ? ((json as { slugs: unknown[] }).slugs)
        .filter((s): s is string => typeof s === "string")
        .slice(0, 20)
    : [];

  const subs = await readSubs();
  const existing = subs.findIndex((s) => s.endpoint === parsed.data.endpoint);
  const row: PushSub = {
    endpoint: parsed.data.endpoint,
    keys: parsed.data.keys,
    slugs,
    at: new Date().toISOString(),
  };
  if (existing >= 0) subs[existing] = row;
  else subs.push(row);
  await writeSubs(subs.slice(-500));

  return NextResponse.json({ ok: true });
}

/** DELETE — remove a subscription by endpoint (query param). */
export async function DELETE(request: Request) {
  const endpoint = new URL(request.url).searchParams.get("endpoint");
  if (!endpoint) {
    return NextResponse.json({ error: "Missing endpoint." }, { status: 400 });
  }
  const subs = await readSubs();
  await writeSubs(subs.filter((s) => s.endpoint !== endpoint));
  return NextResponse.json({ ok: true });
}
