import { NextResponse } from "next/server";
import { getOrder } from "@/lib/orders";

export async function GET(
  _request: Request,
  ctx: { params: Promise<{ reference: string }> }
) {
  const { reference } = await ctx.params;
  const order = await getOrder(decodeURIComponent(reference));
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }
  return NextResponse.json({ order });
}
