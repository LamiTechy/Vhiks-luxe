import type { Metadata } from "next";
import { safeAuth } from "@/auth";
import { getOrdersByEmail } from "@/lib/orders";
import { ProfileView } from "@/components/profile/ProfileView";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "Your Vhiks Luxe account — order history, saved scents and bag, on every device.",
};

export const instant = false;

export default async function ProfilePage() {
  const session = await safeAuth();
  const email = session?.user?.email ?? null;
  const user = email
    ? { name: session?.user?.name ?? "", email }
    : null;
  const orders = email ? await getOrdersByEmail(email) : [];
  return <ProfileView user={user} orders={orders} />;
}
