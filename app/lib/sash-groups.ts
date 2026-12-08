// Groups sash products into colour collections by their name (then description),
// so new products the admin adds land in the right row automatically.

export type SashGroupKey = "heritage" | "wine" | "gold" | "emerald" | "mono" | "special";

export const SASH_GROUPS: Array<{
  key: SashGroupKey;
  title: string;
  blurb: string;
  /** colour chips shown next to the title */
  swatch: string[];
  match: RegExp;
}> = [
  {
    key: "heritage",
    title: "Kente & Ghana Heritage",
    blurb: "Red, gold and green — the colours of home.",
    swatch: ["#C8102E", "#E9B824", "#0B6B3A"],
    match: /heritage|ghana|kente/i,
  },
  {
    key: "wine",
    title: "Wine & Crimson",
    blurb: "Deep reds and rose-wine for a bold ceremonial look.",
    swatch: ["#7B1E3A", "#B3122B", "#E8B4C0"],
    match: /wine|crimson|rose|red|burgundy|maroon/i,
  },
  {
    key: "gold",
    title: "Royal Gold",
    blurb: "Black and gold — excellence and prestige.",
    swatch: ["#111111", "#E9B824"],
    match: /gold|yellow/i,
  },
  {
    key: "emerald",
    title: "Emerald",
    blurb: "Green and white for growth and distinction.",
    swatch: ["#0B6B3A", "#FFFFFF"],
    match: /emerald|green/i,
  },
  {
    key: "mono",
    title: "Monochrome",
    blurb: "Crisp black and white — clean and timeless.",
    swatch: ["#111111", "#FFFFFF"],
    match: /monochrome|white|silver|classic black/i,
  },
  {
    key: "special",
    title: "Special Orders",
    blurb: "Something different in mind? We'll make it.",
    swatch: ["#E9B824"],
    match: /.*/,
  },
];

export function groupSashes<T extends { name: string; description?: string }>(
  products: T[]
): Array<(typeof SASH_GROUPS)[number] & { items: T[] }> {
  const buckets = new Map<SashGroupKey, T[]>(SASH_GROUPS.map((g) => [g.key, []]));
  for (const p of products) {
    // Name decides first ("Prestige Wine" mentions gold in its description).
    const group =
      SASH_GROUPS.find((g) => g.key !== "special" && g.match.test(p.name)) ??
      SASH_GROUPS.find((g) => g.key !== "special" && g.match.test(p.description ?? "")) ??
      SASH_GROUPS[SASH_GROUPS.length - 1];
    buckets.get(group.key)!.push(p);
  }
  return SASH_GROUPS.map((g) => ({ ...g, items: buckets.get(g.key)! })).filter(
    (g) => g.items.length > 0
  );
}
