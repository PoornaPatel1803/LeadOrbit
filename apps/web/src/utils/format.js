export const stages = [
  "new",
  "contacted",
  "qualified",
  "proposal",
  "won",
  "lost",
];

export const stageMeta = {
  new: { label: "New", color: "#2f6fed" },
  contacted: { label: "Contacted", color: "#7c5cff" },
  qualified: { label: "Qualified", color: "#e08a1e" },
  proposal: { label: "Proposal", color: "#0ea5b7" },
  won: { label: "Won", color: "#1f9d76" },
  lost: { label: "Lost", color: "#e0473b" },
};

export const planRadius = {
  basic: "10 km",
  go: "20 km",
  pro: "100 km",
  max: "Unlimited",
};

export function title(value) {
  return value
    ? value
        .replaceAll("_", " ")
        .replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "";
}

export function currency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);
}

export function timeAgo(date) {
  if (!date) return "";
  const now = Date.now();
  const diff = now - new Date(date).getTime();
  const mins = Math.round(diff / 60000);

  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m ago`;

  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;

  const days = Math.round(hrs / 24);
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.round(days / 7)}w ago`;
  if (days < 365) return `${Math.round(days / 30)}mo ago`;

  return new Date(date).toLocaleDateString();
}

export function initials(name = "LO") {
  if (!name) return "LO";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

export function compactNumber(value) {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number(value) || 0);
}
