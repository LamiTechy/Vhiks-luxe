import type { Product } from "@/lib/types";

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

interface Props {
  product: Product;
  className?: string;
  /** Hide the wordmark label (for tiny thumbnails) */
  bare?: boolean;
  sizes?: string;
  priority?: boolean;
}

/**
 * Editorial bottle plate. Uses real photography when `product.photo` exists,
 * otherwise renders a procedural silk/marble/smoke backdrop with the bottle —
 * so the storefront looks finished before the shoot lands.
 */
export function ProductImage({
  product,
  className = "",
  bare = false,
  sizes,
  priority = false,
}: Props) {
  const seed = hash(product.slug);
  const tilt = ((seed % 7) - 3) * 1.4;
  const glowX = 62 + (seed % 30);
  const uid = product.slug.replace(/[^a-z0-9]/gi, "");

  if (product.photo) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={product.photo}
        alt={`${product.name} perfume bottle`}
        className={`h-full w-full object-cover ${className}`}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
      />
    );
  }

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      <svg
        viewBox="0 0 480 600"
        role="img"
        aria-label={`${product.name} — ${product.brand} perfume bottle`}
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="0.6" y2="1">
            <stop offset="0%" stopColor={lighten(product.accent, 0.55)} />
            <stop offset="55%" stopColor={lighten(product.accent, 0.28)} />
            <stop offset="100%" stopColor={darken(product.accent, 0.35)} />
          </linearGradient>
          <radialGradient id={`leak-${uid}`} cx={`${glowX}%`} cy="18%" r="70%">
            <stop offset="0%" stopColor="#F7F2EA" stopOpacity="0.75" />
            <stop offset="45%" stopColor="#E8D5CC" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#0F0D0C" stopOpacity="0.12" />
          </radialGradient>
          <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.7" />
            <stop offset="42%" stopColor={lighten(product.accent, 0.45)} stopOpacity="0.55" />
            <stop offset="100%" stopColor={darken(product.accent, 0.2)} stopOpacity="0.75" />
          </linearGradient>
          <linearGradient id={`liquid-${uid}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={lighten(product.accent, 0.3)} stopOpacity="0.85" />
            <stop offset="100%" stopColor={darken(product.accent, 0.15)} stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#EADFC4" />
            <stop offset="38%" stopColor="#C9A96A" />
            <stop offset="70%" stopColor="#8F7440" />
            <stop offset="100%" stopColor="#DFC793" />
          </linearGradient>
          <filter id={`cloud-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.006 0.014"
              numOctaves="4"
              seed={seed % 100}
              result="n"
            />
            <feColorMatrix
              in="n"
              type="matrix"
              values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.9 0.6 0.4 0 -0.55"
            />
          </filter>
          <filter id={`blur-${uid}`}>
            <feGaussianBlur stdDeviation="16" />
          </filter>
          <filter id={`grain-${uid}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed % 50} />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          {product.bottle === "tall" && (
            <clipPath id={`clip-${uid}`}>
              <rect x="176" y="214" width="128" height="330" rx="16" />
            </clipPath>
          )}
          {product.bottle === "square" && (
            <clipPath id={`clip-${uid}`}>
              <rect x="150" y="236" width="180" height="300" rx="12" />
            </clipPath>
          )}
          {product.bottle === "round" && (
            <clipPath id={`clip-${uid}`}>
              <rect x="156" y="252" width="168" height="268" rx="84" />
            </clipPath>
          )}
          {product.bottle === "flacon" && (
            <clipPath id={`clip-${uid}`}>
              <path d="M152 268c0-26 14-40 40-47l96 0c26 7 40 21 40 47v236c0 24-14 38-40 38l-96 0c-26 0-40-14-40-38Z" />
            </clipPath>
          )}
        </defs>

        {/* backdrop */}
        <rect width="480" height="600" fill={`url(#bg-${uid})`} />
        {product.backdrop === "smoke" && (
          <g opacity="0.5" filter={`url(#blur-${uid})`}>
            <rect width="480" height="600" filter={`url(#cloud-${uid})`} />
            <ellipse cx="140" cy="470" rx="200" ry="90" fill="#0F0D0C" opacity="0.35" />
          </g>
        )}
        {product.backdrop === "marble" && (
          <g opacity="0.4" filter={`url(#blur-${uid})`}>
            <rect width="480" height="600" filter={`url(#cloud-${uid})`} />
            <path
              d="M-40 140C120 90 220 220 520 120"
              stroke="#FFFFFF"
              strokeWidth="10"
              fill="none"
              opacity="0.35"
            />
            <path
              d="M-40 420C160 360 300 500 520 400"
              stroke="#FFFFFF"
              strokeWidth="6"
              fill="none"
              opacity="0.25"
            />
          </g>
        )}
        {product.backdrop === "silk" && (
          <g opacity="0.55">
            <path
              d="M-60 210C120 130 260 300 540 190"
              stroke="#FFFFFF"
              strokeWidth="46"
              fill="none"
              opacity="0.28"
              filter={`url(#blur-${uid})`}
            />
            <path
              d="M-60 380C140 320 300 460 540 350"
              stroke="#F7F2EA"
              strokeWidth="30"
              fill="none"
              opacity="0.3"
              filter={`url(#blur-${uid})`}
            />
          </g>
        )}
        {product.backdrop === "petals" && (
          <g filter={`url(#blur-${uid})`} opacity="0.7">
            {[0, 1, 2, 3, 4].map((i) => (
              <ellipse
                key={i}
                cx={70 + ((seed >> i) % 360)}
                cy={90 + ((seed >> (i + 3)) % 440)}
                rx={34 + (i % 3) * 12}
                ry={22 + (i % 2) * 10}
                fill={i % 2 ? "#E8D5CC" : "#FFFFFF"}
                opacity="0.5"
                transform={`rotate(${(seed >> i) % 60 - 30} ${70 + ((seed >> i) % 360)} ${90 + ((seed >> (i + 3)) % 440)})`}
              />
            ))}
          </g>
        )}
        {product.backdrop === "sand" && (
          <g opacity="0.4">
            {[0, 1, 2, 3].map((i) => (
              <path
                key={i}
                d={`M-40 ${300 + i * 70}C120 ${260 + i * 70} 320 ${360 + i * 70} 520 ${290 + i * 70}`}
                stroke="#F7F2EA"
                strokeWidth="3"
                fill="none"
                opacity="0.5"
              />
            ))}
          </g>
        )}
        <rect width="480" height="600" fill={`url(#leak-${uid})`} />

        {/* stage shadow */}
        <ellipse
          cx="240"
          cy="556"
          rx="130"
          ry="22"
          fill="#0F0D0C"
          opacity="0.32"
          filter={`url(#blur-${uid})`}
        />

        <g transform={`rotate(${tilt} 240 400)`}>
          {/* cap */}
          <rect
            x={product.bottle === "flacon" ? 204 : 214}
            y={product.bottle === "flacon" ? 118 : 124}
            width={product.bottle === "flacon" ? 72 : 52}
            height={product.bottle === "flacon" ? 66 : 58}
            rx="9"
            fill={`url(#gold-${uid})`}
          />
          <rect
            x={product.bottle === "flacon" ? 204 : 214}
            y={product.bottle === "flacon" ? 118 : 124}
            width={product.bottle === "flacon" ? 72 : 52}
            height="10"
            rx="5"
            fill="#EADFC4"
            opacity="0.7"
          />
          {/* neck */}
          <rect x="226" y="176" width="28" height="52" fill={`url(#glass-${uid})`} />

          {/* body */}
          <g>
            {product.bottle === "tall" && (
              <rect x="176" y="214" width="128" height="330" rx="16" fill={`url(#glass-${uid})`} />
            )}
            {product.bottle === "square" && (
              <rect x="150" y="236" width="180" height="300" rx="12" fill={`url(#glass-${uid})`} />
            )}
            {product.bottle === "round" && (
              <rect x="156" y="252" width="168" height="268" rx="84" fill={`url(#glass-${uid})`} />
            )}
            {product.bottle === "flacon" && (
              <path
                d="M152 268c0-26 14-40 40-47l96 0c26 7 40 21 40 47v236c0 24-14 38-40 38l-96 0c-26 0-40-14-40-38Z"
                fill={`url(#glass-${uid})`}
              />
            )}

            {/* liquid */}
            <g clipPath={`url(#clip-${uid})`}>
              <rect x="120" y="330" width="240" height="240" fill={`url(#liquid-${uid})`} />
              <rect x="120" y="330" width="240" height="8" fill="#FFFFFF" opacity="0.35" />
              {/* highlight */}
              <rect x="190" y="220" width="16" height="330" fill="#FFFFFF" opacity="0.35" />
              <rect x="316" y="240" width="7" height="300" fill="#FFFFFF" opacity="0.16" />
            </g>

            {/* outline */}
            {product.bottle === "tall" && (
              <rect
                x="176"
                y="214"
                width="128"
                height="330"
                rx="16"
                fill="none"
                stroke="#C9A96A"
                strokeOpacity="0.55"
              />
            )}
            {product.bottle === "square" && (
              <rect
                x="150"
                y="236"
                width="180"
                height="300"
                rx="12"
                fill="none"
                stroke="#C9A96A"
                strokeOpacity="0.55"
              />
            )}
            {product.bottle === "round" && (
              <rect
                x="156"
                y="252"
                width="168"
                height="268"
                rx="84"
                fill="none"
                stroke="#C9A96A"
                strokeOpacity="0.55"
              />
            )}
            {product.bottle === "flacon" && (
              <path
                d="M152 268c0-26 14-40 40-47l96 0c26 7 40 21 40 47v236c0 24-14 38-40 38l-96 0c-26 0-40-14-40-38Z"
                fill="none"
                stroke="#C9A96A"
                strokeOpacity="0.55"
              />
            )}
          </g>

          {/* label */}
          {!bare && (
            <g>
              <rect
                x="196"
                y={product.bottle === "tall" ? 360 : 366}
                width="88"
                height="104"
                rx="4"
                fill="#F7F2EA"
                opacity="0.94"
              />
              <rect
                x="202"
                y={product.bottle === "tall" ? 366 : 372}
                width="76"
                height="92"
                rx="2"
                fill="none"
                stroke="#C9A96A"
                strokeOpacity="0.8"
              />
              <text
                x="240"
                y={product.bottle === "tall" ? 412 : 418}
                textAnchor="middle"
                fontFamily="Georgia, 'Times New Roman', serif"
                fontSize="44"
                fill="#4A2E24"
              >
                V
              </text>
              <text
                x="240"
                y={product.bottle === "tall" ? 440 : 446}
                textAnchor="middle"
                fontFamily="Georgia, serif"
                fontSize="10"
                letterSpacing="3.5"
                fill="#4A2E24"
                opacity="0.85"
              >
                VHIKS LUXE
              </text>
            </g>
          )}
        </g>

        {/* film grain */}
        <rect width="480" height="600" filter={`url(#grain-${uid})`} opacity="0.16" style={{ mixBlendMode: "overlay" }} />
      </svg>
    </div>
  );
}

function clamp(n: number) {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parse(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function lighten(hex: string, amount: number): string {
  const [r, g, b] = parse(hex);
  return `rgb(${clamp(r + (255 - r) * amount)} ${clamp(g + (255 - g) * amount)} ${clamp(b + (255 - b) * amount)})`;
}

function darken(hex: string, amount: number): string {
  const [r, g, b] = parse(hex);
  return `rgb(${clamp(r * (1 - amount))} ${clamp(g * (1 - amount))} ${clamp(b * (1 - amount))})`;
}
