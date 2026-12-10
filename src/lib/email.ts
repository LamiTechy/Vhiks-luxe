import { SITE } from "./site";
import type { Order } from "./types";
import { money, formatDate } from "./format";

/**
 * Transactional email via Brevo (SMTP API). Degrades to a logged no-op
 * whenever BREVO_API_KEY is missing — the app must run with an empty .env.
 */

export interface SendResult {
  sent: boolean;
  demo: boolean;
}

async function send(opts: {
  to: string | string[];
  subject: string;
  html: string;
  text: string;
}): Promise<SendResult> {
  const key = process.env.BREVO_API_KEY;
  if (!key) {
    console.log(
      `[email:demo] to=${Array.isArray(opts.to) ? opts.to.join(",") : opts.to} subject="${opts.subject}"`
    );
    return { sent: false, demo: true };
  }
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-key": key,
      },
      body: JSON.stringify({
        sender: { name: SITE.name, email: SITE.email },
        to: (Array.isArray(opts.to) ? opts.to : [opts.to]).map((email) => ({ email })),
        subject: opts.subject,
        htmlContent: opts.html,
        textContent: opts.text,
      }),
    });
    if (!res.ok) {
      console.error(`[email] Brevo ${res.status}: ${await res.text()}`);
      return { sent: false, demo: false };
    }
    return { sent: true, demo: false };
  } catch (err) {
    console.error("[email] failed:", err);
    return { sent: false, demo: false };
  }
}

function shell(title: string, body: string, footerNote?: string): string {
  return `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#efe6d9;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#efe6d9;padding:24px 0;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#f7f2ea;border:1px solid #e3d7c5;">
        <tr><td style="background:#0f0d0c;padding:26px 32px;text-align:center;">
          <div style="font-family:Georgia,'Times New Roman',serif;font-size:26px;color:#c9a96a;letter-spacing:0.14em;">VHIKS LUXE</div>
          <div style="font-size:11px;color:#f7f2ea;opacity:0.7;margin-top:6px;letter-spacing:0.2em;text-transform:uppercase;">${SITE.tagline}</div>
        </td></tr>
        <tr><td style="padding:32px;">
          <h1 style="font-family:Georgia,'Times New Roman',serif;font-size:24px;color:#0f0d0c;margin:0 0 16px;font-weight:normal;">${title}</h1>
          ${body}
        </td></tr>
        <tr><td style="background:#0f0d0c;padding:20px 32px;text-align:center;">
          <p style="margin:0;font-size:12px;color:#f7f2ea;opacity:0.75;line-height:1.6;">
            ${footerNote ?? `${SITE.name} · ${SITE.street}, ${SITE.city}<br>${SITE.email} · ${SITE.phone}`}
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function orderRows(order: Order): string {
  return order.items
    .map(
      (i) => `<tr>
        <td style="padding:8px 0;font-size:14px;color:#0f0d0c;">${i.name} <span style="color:#8a7f70;">(${i.size}) × ${i.qty}</span></td>
        <td style="padding:8px 0;font-size:14px;color:#0f0d0c;text-align:right;">${money(i.price * i.qty)}</td>
      </tr>`
    )
    .join("");
}

export function orderConfirmationEmail(order: Order): Promise<SendResult> {
  const deliveryLine =
    order.method === "pickup"
      ? "Studio pickup — 14 Admiralty Way, Lekki Phase 1"
      : order.method === "lagos"
        ? `Lagos same-day to ${order.city || "Lagos"}`
        : `Nationwide courier to ${order.city || order.state || "your city"}`;

  const paymentNote =
    order.payment === "transfer"
      ? `<p style="font-size:14px;color:#0f0d0c;line-height:1.7;">Send the transfer to <strong>GTBank · 0123456789 · Vhiks Luxe Ltd</strong> with your reference <strong>${order.reference}</strong> as the description. We’ll confirm and pack as soon as it lands.</p>`
      : order.payment === "delivery"
        ? `<p style="font-size:14px;color:#0f0d0c;line-height:1.7;">You’ll pay cash when your order arrives.</p>`
        : `<p style="font-size:14px;color:#0f0d0c;line-height:1.7;">Your payment is being confirmed — we’ll email you the moment it’s settled.</p>`;

  const body = `
    <p style="font-size:15px;color:#0f0d0c;line-height:1.7;margin:0 0 18px;">Thank you, ${order.name.split(" ")[0]}. Your order is in — we’re picking it now.</p>
    <p style="font-size:13px;color:#8a7f70;margin:0 0 4px;">Reference</p>
    <p style="font-size:20px;color:#0f0d0c;margin:0 0 20px;letter-spacing:0.08em;">${order.reference}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e3d7c5;border-bottom:1px solid #e3d7c5;padding:8px 0;">
      ${orderRows(order)}
      <tr><td style="padding:8px 0;font-size:14px;color:#0f0d0c;">Subtotal</td><td style="padding:8px 0;font-size:14px;text-align:right;">${money(order.subtotal)}</td></tr>
      ${order.discount > 0 ? `<tr><td style="padding:4px 0;font-size:14px;color:#a9884d;">Discount (${order.promo})</td><td style="padding:4px 0;font-size:14px;color:#a9884d;text-align:right;">−${money(order.discount)}</td></tr>` : ""}
      <tr><td style="padding:4px 0;font-size:14px;color:#0f0d0c;">Delivery</td><td style="padding:4px 0;font-size:14px;text-align:right;">${order.deliveryFee === 0 ? "Free" : money(order.deliveryFee)}</td></tr>
      <tr><td style="padding:12px 0;font-size:16px;font-weight:bold;color:#0f0d0c;">Total</td><td style="padding:12px 0;font-size:16px;font-weight:bold;text-align:right;color:#0f0d0c;">${money(order.total)}</td></tr>
    </table>
    <p style="font-size:14px;color:#0f0d0c;line-height:1.7;margin:20px 0 4px;"><strong>${deliveryLine}</strong></p>
    <p style="font-size:14px;color:#0f0d0c;line-height:1.7;margin:0 0 8px;">Track anytime: ${SITE.url ?? ""}/order/${order.reference}</p>
    <p style="font-size:14px;color:#0f0d0c;line-height:1.7;margin:0 0 8px;">Create an account with <strong>${order.email}</strong> to see this order and your full history on any device: <a href="${SITE.url ?? ""}/profile" style="color:#806233;">${SITE.url ?? ""}/profile</a></p>
    ${paymentNote}`;

  return send({
    to: order.email,
    subject: `Order ${order.reference} received · ${SITE.name}`,
    html: shell(`Merci — order received`, body),
    text: `Thank you, ${order.name}. Order ${order.reference} received.\n\n${order.items
      .map((i) => `${i.name} (${i.size}) x${i.qty} — ${money(i.price * i.qty)}`)
      .join("\n")}\n\nTotal: ${money(order.total)}\n${deliveryLine}\n\nTrack: ${SITE.url}/order/${order.reference}\nCreate an account to see all your orders: ${SITE.url}/profile`,
  });
}

export function passwordResetEmail(resetUrl: string): Promise<SendResult> {
  const body = `
    <p style="font-size:15px;color:#0f0d0c;line-height:1.7;margin:0 0 18px;">We received a request to reset your Vhiks Circle password.</p>
    <p style="text-align:center;margin:24px 0;">
      <a href="${resetUrl}" style="background:#0f0d0c;color:#f7f2ea;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:14px;letter-spacing:0.04em;">Reset password</a>
    </p>
    <p style="font-size:13px;color:#8a7f70;line-height:1.7;margin:0;">This link expires in 1 hour. If you didn’t request it, you can safely ignore this email.</p>`;
  return send({
    to: "customer@example.com",
    subject: `Reset your ${SITE.name} password`,
    html: shell("Reset your password", body),
    text: `Reset your password: ${resetUrl}\n\nThis link expires in 1 hour.`,
  });
}

export function newsletterWelcomeEmail(email: string): Promise<SendResult> {
  const body = `
    <p style="font-size:15px;color:#0f0d0c;line-height:1.7;margin:0 0 18px;">Welcome to the Vhiks Circle. You’ll be first to hear about new drops, restocks and members-only offers.</p>
    <p style="font-size:14px;color:#0f0d0c;line-height:1.7;margin:0;">— The Vhiks Luxe team</p>`;
  return send({
    to: email,
    subject: `Welcome to the Vhiks Circle`,
    html: shell("You’re in the Circle", body),
    text: `Welcome to the Vhiks Circle — you'll hear about new drops and restocks first.`,
  });
}

export function stockAlertEmail(to: string, productName: string, size: string): Promise<SendResult> {
  const body = `
    <p style="font-size:15px;color:#0f0d0c;line-height:1.7;margin:0 0 18px;">Good news — <strong>${productName} (${size})</strong> is back in stock and waiting.</p>
    <p style="text-align:center;margin:24px 0;">
      <a href="${SITE.url}/product" style="background:#0f0d0c;color:#f7f2ea;text-decoration:none;padding:14px 28px;border-radius:999px;font-size:14px;">Shop it now</a>
    </p>`;
  return send({
    to,
    subject: `${productName} is back in stock`,
    html: shell("It’s back", body),
    text: `${productName} (${size}) is back in stock.`,
  });
}

export function orderStatusEmail(order: Order): Promise<SendResult> {
  const labels: Record<string, string> = {
    confirmed: "Your order is confirmed",
    packed: "Your order is packed",
    out: "Your order is on its way",
    delivered: "Your order has been delivered",
  };
  const body = `
    <p style="font-size:15px;color:#0f0d0c;line-height:1.7;margin:0 0 18px;">${labels[order.status] ?? "Your order status changed"} — reference <strong>${order.reference}</strong>.</p>
    <p style="font-size:14px;color:#0f0d0c;margin:0;">Ordered ${formatDate(order.createdAt)} · ${money(order.total)}</p>`;
  return send({
    to: order.email,
    subject: `${labels[order.status] ?? "Order update"} · ${order.reference}`,
    html: shell("Order update", body),
    text: `${labels[order.status] ?? "Order update"} — ${order.reference}.`,
  });
}
