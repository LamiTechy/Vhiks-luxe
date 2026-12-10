export type Gender = "him" | "her" | "unisex";

export type ScentFamily =
  | "floral"
  | "woody"
  | "oriental"
  | "fresh"
  | "gourmand"
  | "aquatic"
  | "oud";

export type Intensity = "light" | "moderate" | "strong";

export type Occasion =
  | "daily"
  | "office"
  | "date"
  | "night"
  | "wedding"
  | "owambe"
  | "gifting";

export type Season = "day" | "night" | "all";

export type CollectionKey =
  | "bestsellers"
  | "new"
  | "gift-sets"
  | "discovery";

export interface ProductSize {
  label: string;
  price: number;
  stock: number;
}

export interface ScentNotes {
  top: string[];
  heart: string[];
  base: string[];
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  body: string;
  photo?: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string;
  line: string;
  gender: Gender;
  family: ScentFamily;
  notes: ScentNotes;
  occasions: Occasion[];
  longevity: Intensity;
  projection: Intensity;
  season: Season;
  sizes: ProductSize[];
  tags: string[];
  story: string;
  description: string;
  collections: CollectionKey[];
  featured?: boolean;
  rating: number;
  reviewCount: number;
  reviews: Review[];
  layering: string[];
  accent: string;
  backdrop: "marble" | "silk" | "smoke" | "petals" | "sand";
  bottle: "tall" | "square" | "round" | "flacon";
  giftWrap?: boolean;
  /** Set to a real photograph URL when the shoot lands — the plate swaps automatically. */
  photo?: string;
}

export interface CartLine {
  slug: string;
  size: string;
  qty: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "out"
  | "delivered"
  | "cancelled";

export interface Order {
  id: string;
  reference: string;
  email: string;
  phone: string;
  name: string;
  address: string;
  city: string;
  state: string;
  method: "lagos" | "nationwide" | "pickup";
  payment: "paystack" | "delivery" | "transfer";
  items: { slug: string; name: string; size: string; qty: number; price: number }[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  promo?: string;
  status: OrderStatus;
  giftWrap: boolean;
  giftMessage?: string;
  createdAt: string;
  history: { status: OrderStatus; at: string }[];
}
