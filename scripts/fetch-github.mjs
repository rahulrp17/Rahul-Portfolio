/**
 * Build-time GitHub sync.
 *
 * Fetches the public profile, repositories and commit total once per build and
 * writes a real snapshot to src/Data/githubSnapshot.json. The section then has
 * genuine data even when a visitor's browser is rate-limited by GitHub.
 *
 * Run manually with: npm run github:sync
 * Optional: add GITHUB_TOKEN to .env / your host's env for higher rate limits.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GITHUB_USERNAME, REPO_COPY, SKIP_REPOS } from "../src/Data/github.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const snapshotPath = path.join(root, "src/Data/githubSnapshot.json");
const API = "https://api.github.com";

try {
  process.loadEnvFile?.(path.join(root, ".env"));
} catch {
  // .env is optional.
}

const token = process.env.GITHUB_TOKEN;
const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "rahul-portfolio-build",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

const formatDate = (iso) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
};

const monthYear = (iso) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
};

async function getJson(url) {
  const response = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.json();
}

const previous = fs.existsSync(snapshotPath)
  ? JSON.parse(fs.readFileSync(snapshotPath, "utf8"))
  : null;

async function sync() {
  const [profile, repos, commitSearch] = await Promise.all([
    getJson(`${API}/users/${GITHUB_USERNAME}`),
    getJson(`${API}/users/${GITHUB_USERNAME}/repos?per_page=100&sort=pushed`),
    getJson(`${API}/search/commits?q=author:${GITHUB_USERNAME}&per_page=1`).catch(() => null),
  ]);

  if (!profile || !Array.isArray(repos)) throw new Error("Unexpected GitHub response");

  const owned = repos.filter((repo) => !repo.fork);
  const languages = new Set(owned.map((repo) => repo.language).filter(Boolean));
  const sorted = [...owned].sort(
    (a, b) => new Date(b.pushed_at || 0) - new Date(a.pushed_at || 0)
  );
  const recent = sorted.filter((repo) => !SKIP_REPOS.includes(repo.name)).slice(0, 4);

  if (!recent.length) throw new Error("No repositories returned");

  const commits = commitSearch?.total_count ?? previous?.stats?.commits ?? null;

  const snapshot = {
    updatedAt: new Date().toISOString(),
    stats: {
      repos: profile.public_repos ?? owned.length,
      commits,
      languages: languages.size || previous?.stats?.languages || 0,
      since: new Date(profile.created_at || Date.now()).getUTCFullYear(),
      lastPush: sorted[0]?.pushed_at
        ? monthYear(sorted[0].pushed_at)
        : (previous?.stats?.lastPush ?? ""),
    },
    repos: recent.map((repo) => ({
      name: repo.name,
      description:
        REPO_COPY[repo.name] ||
        repo.description ||
        "A public repository from my GitHub profile.",
      language: repo.language || "Code",
      updated: formatDate(repo.pushed_at),
      url: repo.html_url,
    })),
  };

  fs.writeFileSync(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(
    `[github] snapshot updated: ${snapshot.stats.repos} repos · ` +
      `${snapshot.stats.commits ?? "?"} commits · last push ${snapshot.stats.lastPush}`
  );
}

sync().catch((error) => {
  // Never fail the build: the committed snapshot stays in place.
  console.warn(`[github] sync skipped (${error.message}) — keeping the existing snapshot`);
});
