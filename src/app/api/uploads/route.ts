import { NextResponse } from "next/server";
import { createHash, createHmac } from "node:crypto";
import { requireAdmin } from "@/auth";

/**
 * Presigned PUT for Cloudflare R2 (S3-compatible, no region).
 * Only active when all R2_* env vars are present — otherwise 501 in demo mode.
 *
 * Flow: admin client requests a key → gets a presigned URL → PUTs the file
 * directly to R2 → uses `${R2_PUBLIC_URL}/${key}` as the image src.
 */

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
};

function r2Config() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKey = process.env.R2_ACCESS_KEY;
  const secretKey = process.env.R2_SECRET_KEY;
  const bucket = process.env.R2_BUCKET;
  if (!accountId || !accessKey || !secretKey || !bucket) return null;
  return { accountId, accessKey, secretKey, bucket };
}

function sha256Hex(data: string | Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

function hmac(key: Buffer | string, data: string): Buffer {
  return createHmac("sha256", key).update(data).digest();
}

/** AWS SigV4 presigned URL (unsigned payload, R2 requires x-amz-content-sha256). */
function presignPut(opts: {
  accountId: string;
  accessKey: string;
  secretKey: string;
  bucket: string;
  key: string;
  expiresIn: number;
}): string {
  const host = `${opts.accountId}.r2.cloudflarestorage.com`;
  const region = "auto";
  const service = "s3";
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateStamp = amzDate.slice(0, 8);
  const scope = `${dateStamp}/${region}/${service}/aws4_request`;

  const payloadHash = "UNSIGNED-PAYLOAD";
  const canonicalUri = `/${opts.bucket}/${opts.key
    .split("/")
    .map((s) => encodeURIComponent(s))
    .join("/")}`;

  const queryParams: [string, string][] = [
    ["X-Amz-Algorithm", "AWS4-HMAC-SHA256"],
    ["X-Amz-Credential", `${opts.accessKey}/${scope}`],
    ["X-Amz-Date", amzDate],
    ["X-Amz-Expires", String(opts.expiresIn)],
    ["X-Amz-SignedHeaders", "host"],
  ];
  const canonicalQuery = queryParams
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .sort()
    .join("&");

  const canonicalHeaders = `host:${host}\n`;
  const signedHeaders = "host";
  const canonicalRequest = [
    "PUT",
    canonicalUri,
    canonicalQuery,
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");

  const stringToSign = [
    "AWS4-HMAC-SHA256",
    amzDate,
    scope,
    sha256Hex(canonicalRequest),
  ].join("\n");

  const kDate = hmac(`AWS4${opts.secretKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, "aws4_request");
  const signature = createHmac("sha256", kSigning).update(stringToSign).digest("hex");

  return `https://${host}${canonicalUri}?${canonicalQuery}&X-Amz-Signature=${signature}`;
}

export async function POST(request: Request) {
  const gate = await requireAdmin();
  if (!gate.ok) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const cfg = r2Config();
  if (!cfg) {
    return NextResponse.json(
      { error: "R2 is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY, R2_SECRET_KEY and R2_BUCKET." },
      { status: 501 }
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const contentType = String((json as { contentType?: string })?.contentType ?? "");
  const bytes = Number((json as { bytes?: number })?.bytes ?? 0);
  const folder = String((json as { folder?: string })?.folder ?? "products")
    .replace(/[^a-z0-9/_-]/gi, "")
    .replace(/^\/+|\/+$/g, "")
    .slice(0, 64) || "products";

  if (!(contentType in ALLOWED)) {
    return NextResponse.json(
      { error: "Unsupported file type. Use JPEG, PNG, WebP or AVIF." },
      { status: 415 }
    );
  }
  if (!Number.isFinite(bytes) || bytes <= 0 || bytes > MAX_BYTES) {
    return NextResponse.json(
      { error: "File must be between 1 byte and 5 MB." },
      { status: 413 }
    );
  }

  const ext = ALLOWED[contentType];
  const random = createHash("sha256")
    .update(`${Date.now()}-${Math.random()}`)
    .digest("hex")
    .slice(0, 16);
  const key = `${folder}/${random}${ext}`;

  const url = presignPut({
    ...cfg,
    key,
    expiresIn: 600,
  });

  const publicBase = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  const publicUrl = publicBase
    ? `${publicBase}/${key}`
    : `https://${cfg.accountId}.r2.cloudflarestorage.com/${cfg.bucket}/${key}`;

  return NextResponse.json({ key, url, publicUrl, expiresIn: 600 });
}
