export interface JournalPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readingTime: string;
  category: string;
  /** Local cover image (public/journal/) — Pexels placeholder, swap when shoot lands */
  cover?: string;
  body: { heading?: string; paragraphs: string[] }[];
}

export const JOURNAL_POSTS: JournalPost[] = [
  {
    slug: "how-to-choose-a-signature-scent",
    title: "How to choose a signature scent in five minutes",
    excerpt:
      "Skin chemistry, season and occasion — a quick framework for picking the one fragrance that becomes yours.",
    date: "2026-11-18",
    readingTime: "5 min read",
    category: "Guides",
    cover: "/journal/how-to-choose-a-signature-scent.jpg",
    body: [
      {
        paragraphs: [
          "A signature scent is not the loudest thing in the room — it is the thing people associate with you. Choosing one should take five minutes, not five shopping trips. The framework below is the same one our fragrance advisors use at the Lekki counter.",
        ],
      },
      {
        heading: "1. Start with the family you already reach for",
        paragraphs: [
          "Open your cabinet. Which bottle is always half-empty? That is your family. Fresh and aquatic scents say clean and confident; woody and oud say warm and grounded; florals say soft and approachable. Buying outside your family is how bottles end up unused.",
        ],
      },
      {
        heading: "2. Match the season, not the mood board",
        paragraphs: [
          "In Lagos heat, heavy orientals sit on the skin and turn sharp after two hours. Reach for citrus, light woods and aquatic notes from March to October, then rotate into oud, amber and vanilla for harmattan evenings. One bottle per season beats one bottle for everything.",
        ],
      },
      {
        heading: "3. Test on skin, never on paper",
        paragraphs: [
          "Paper strips show the top notes only. Wear the sample for a full day — check it at hour one, hour four and hour eight. If you still like it at hour eight, it is a keeper. If it turns soapy or alcoholic, walk away.",
        ],
      },
      {
        heading: "4. Commit to the smallest full size",
        paragraphs: [
          "A 50ml bottle lasts most people a year of daily wear. Graduate to 100ml only after you have finished one bottle. Our discovery sets exist for exactly this reason — three or five minis, one of which will become the one.",
        ],
      },
    ],
  },
  {
    slug: "the-art-of-layering-fragrances",
    title: "The art of layering fragrances without clashing",
    excerpt:
      "Oud over vanilla, citrus over woods — how to build a two-scent combination that reads as one.",
    date: "2026-10-02",
    readingTime: "4 min read",
    category: "Craft",
    cover: "/journal/the-art-of-layering-fragrances.jpg",
    body: [
      {
        paragraphs: [
          "Layering is how you get a scent nobody can quite place. Done badly, it is two arguments happening on your wrist. Done well, it is a single chord you cannot buy anywhere.",
        ],
      },
      {
        heading: "The one rule: share a note",
        paragraphs: [
          "Two fragrances layer cleanly when they have at least one note in common. Vanilla and oud both carry warm amber undertones — they agree. Citrus and heavy leather do not; one erases the other. Read the pyramid on our scent list and find the overlap before you spray.",
        ],
      },
      {
        heading: "Order matters",
        paragraphs: [
          "Apply the lighter scent first — citrus, aquatic, light florals — then the heavier one over it. Heavier molecules fix the lighter ones to the skin. Reverse the order and the top notes vanish in twenty minutes.",
        ],
      },
      {
        heading: "Three combinations that work",
        paragraphs: [
          "Noir Oud over a vanilla body cream: the oud softens, the vanilla gains depth. Velvet Rose over Citrus Vetiver: the rose keeps its edge while the vetiver dries it down. Amber Rush alone, layered over unscented oil: longer wear with zero clash.",
        ],
      },
    ],
  },
  {
    slug: "how-to-make-perfume-last-all-day",
    title: "How to make your perfume last all day",
    excerpt:
      "Pulse points, moisturised skin, fabric spray — the six habits that double the life of a spray.",
    date: "2026-08-21",
    readingTime: "4 min read",
    category: "Guides",
    cover: "/journal/how-to-make-perfume-last-all-day.jpg",
    body: [
      {
        paragraphs: [
          "Most people do not have a fragrance problem — they have an application problem. The same bottle that fades by lunch on one person lasts until evening on another. Six habits account for almost all of the difference.",
        ],
      },
      {
        heading: "Moisturise first",
        paragraphs: [
          "Fragrance clings to hydrated skin and evaporates off dry skin. Apply an unscented lotion to pulse points two minutes before you spray. This single change adds two to three hours of wear for most people.",
        ],
      },
      {
        heading: "Spray, do not rub",
        paragraphs: [
          "Rubbing wrists together generates heat that shatters the top notes and speeds evaporation. Spray, let it air-dry, and move on.",
        ],
      },
      {
        heading: "Hit the right points",
        paragraphs: [
          "Wrists, base of the throat, behind the ears, and — the one everyone misses — the back of the neck and inner elbows. Warm, pulsing areas project; flat areas merely hold.",
        ],
      },
      {
        heading: "Layer the system",
        paragraphs: [
          "Matching body lotion, then the eau de parfum, then a light mist on your scarf or shirt collar, builds three layers of release. Fabric holds scent longer than skin — a spray on a cotton collar can survive a full workday.",
        ],
      },
      {
        heading: "Store it properly",
        paragraphs: [
          "Heat, humidity and sunlight degrade fragrance oil within months. Keep bottles in a drawer or cabinet, not the bathroom shelf. Stored well, a good eau de parfum holds its character for years.",
        ],
      },
    ],
  },
];

export function getPost(slug: string): JournalPost | undefined {
  return JOURNAL_POSTS.find((p) => p.slug === slug);
}
