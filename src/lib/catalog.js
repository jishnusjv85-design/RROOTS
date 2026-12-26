// Shared catalog constants and helpers for the RootLab session library.

export const PRICE_INR = 20;
export const MAX_DURATION_SECONDS = 900; // 15 minutes per video

export const CATEGORIES = [
  {
    name: "Linux",
    path: "~/linux",
    blurb: "Shell, permissions, processes and services on a real box.",
    cover: "https://media.base44.com/images/public/6b28ea2d65034d54973d2558/224c6136dab133f3a9377ca8fde28207_generated_a5e806a4.png",
  },
  {
    name: "AWS",
    path: "~/aws",
    blurb: "EC2, IAM, S3 and the console habits that keep bills low.",
    cover: "https://media.base44.com/images/public/6b28ea2d65034d54973d2558/71a9f6b90976570630a63bbf71d949ab_generated_cb131e37.png",
  },
  {
    name: "Cloud",
    path: "~/cloud",
    blurb: "Networking, storage and architecture across providers.",
    cover: "https://media.base44.com/images/public/6b28ea2d65034d54973d2558/cab1c8ef430d33724b2041d490832d4b_generated_466b44d3.png",
  },
  {
    name: "DevOps",
    path: "~/devops",
    blurb: "Docker, CI/CD and pipelines that ship without drama.",
    cover: "https://media.base44.com/images/public/6b28ea2d65034d54973d2558/2898e68b73b8bb7961955381b03d5a62_generated_6bdfcf1b.png",
  },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

export function categoryCover(category) {
  return CATEGORIES.find((c) => c.name === category)?.cover ?? CATEGORIES[0].cover;
}

export function formatDuration(totalSeconds) {
  const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

export function formatRupees(amount) {
  return `₹${Number(amount ?? PRICE_INR)}`;
}