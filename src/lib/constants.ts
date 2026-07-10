import type { PopularService } from "@/types";

export const POPULAR_SERVICES: PopularService[] = [
  { name: "Netflix", category: "Hiburan", defaultPrice: 54000 },
  { name: "Spotify", category: "Musik", defaultPrice: 54990 },
  { name: "YouTube Premium", category: "Hiburan", defaultPrice: 59000 },
  { name: "Disney+", category: "Hiburan", defaultPrice: 49000 },
  { name: "iCloud+", category: "Penyimpanan", defaultPrice: 15000 },
  { name: "Canva Pro", category: "Produktivitas", defaultPrice: 85000 },
  { name: "Microsoft 365", category: "Produktivitas", defaultPrice: 99000 },
  { name: "Adobe Creative Cloud", category: "Produktivitas", defaultPrice: 350000 },
  { name: "Duolingo Plus", category: "Edukasi", defaultPrice: 89000 },
  { name: "Notion", category: "Produktivitas", defaultPrice: 48000 },
];

export const FREE_TIER_LIMIT = 5;

export const SUBSCRIPTION_CATEGORIES = [
  "Hiburan",
  "Musik",
  "Penyimpanan",
  "Produktivitas",
  "Edukasi",
  "Kesehatan",
  "Gaming",
  "Berita",
  "Lainnya",
  "Uncategorized",
] as const;
