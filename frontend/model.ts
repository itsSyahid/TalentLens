export type Activity = {
  more: boolean;
  items: { sha: string; date: string; message: string; author: string }[];
};
export type Repo = {
  full_name: string;
  description: string | null;
  homepage: string | null;
  updated_at: string;
  pushed_at: string;
  default_branch: string;
  archived: boolean;
  size: number;
  forks_count: number;
  stargazers_count: number;
  issues: number | null;
  contributors: number;
  languages: Record<string, number>;
  paths: string[];
  partial: boolean;
  readme: { exists: boolean; text: string | null };
  activity: Activity;
  demo?: boolean;
};
export const day = 86400000,
  iso = (n: number) => new Date(n).toISOString().slice(0, 10),
  today = iso(Date.now()),
  start = iso(Date.now() - 89 * day);
export function normalize(raw: string) {
  const id = raw
    .trim()
    .replace(/^https?:\/\/github\.com\//i, "")
    .replace(/\/$/, "")
    .replace(/\.git$/i, "");
  if (
    !/^[a-z0-9][a-z0-9-]{0,38}\/[\w.-]{1,100}$/i.test(id) ||
    /\/\.{1,2}$/.test(id)
  )
    throw Error("Enter a public github.com URL or owner/repository.");
  return id;
}
export async function api<T>(id: string, path: string): Promise<T> {
  const res = await fetch("/api/" + id + "/" + path, {
    headers: { Accept: "application/json" },
  }).catch(() => {
    throw Error("Connection failed. Check your network.");
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data)
    throw Error(
      res.status === 429
        ? "Request limit or access restriction. Try again later."
        : data?.message || "Server unavailable. Please retry.",
    );
  return data;
}
export const commits = (id: string, from = start, to = today, page = 1) =>
  api<Activity>(id, "commits?from=" + from + "&to=" + to + "&page=" + page);
export const stages = [
  "Fetching repository information",
  "Analyzing languages",
  "Mapping project structure",
  "Reviewing documentation",
  "Processing commit history",
  "Generating insights",
];
export async function analyze(raw: string, step: (i: number) => void) {
  const id = normalize(raw);
  step(0);
  const info = await api<Repo>(id, "info");
  step(1);
  const languages = await api<Repo["languages"]>(id, "languages");
  step(2);
  const tree = await api<Pick<Repo, "paths" | "partial">>(id, "tree");
  step(3);
  const readme = await api<Repo["readme"]>(id, "readme");
  step(4);
  const activity = await commits(id);
  step(5);
  const repo = { ...info, languages, ...tree, readme, activity };
  review(repo);
  return repo;
}
export const manifest =
  /(^|\/)(package\.json|composer\.json|go\.mod|cargo\.toml|requirements\.txt|pyproject\.toml|pom\.xml|dockerfile|[\w.-]+\.config\.\w+|tsconfig\.json)$/i;
export function review(r: Repo) {
  const file = (p: RegExp) =>
    r.paths.some((x) => p.test(x)) || (r.partial ? null : false);
  const read = (p: RegExp) =>
    r.readme.text === null
      ? r.readme.exists
        ? null
        : false
      : p.test(r.readme.text);
  const tests = file(
      /(^|[/.])(tests?|specs?|__tests__|pytest|phpunit|jest|vitest)([/.]|$)/i,
    ),
    ci = file(
      /^(\.github\/workflows\/.+\.ya?ml|\.gitlab-ci.yml|\.travis.yml)$/i,
    );
  const checks: [string, boolean | null, string, number][] = [
    ["README", r.readme.exists, "Introduce the project in README.md.", 0],
    [
      "Description",
      !!r.description?.trim(),
      "Describe the problem your project solves.",
      0,
    ],
    [
      "Installation",
      read(/install|getting started|setup|instalasi/i),
      "List prerequisites and setup commands.",
      0,
    ],
    [
      "Usage",
      read(/usage|how to use|penggunaan|quick start|npm run/i),
      "Show one working usage example.",
      1,
    ],
    [
      "Features",
      read(/features|fitur|capabilities/i),
      "Summarize the main features.",
      2,
    ],
    [
      "Screenshots or demo",
      !!r.homepage || read(/demo|screenshot|!\[|<img/i),
      "Add a screenshot or demo URL.",
      2,
    ],
    [
      "License",
      file(/(^|\/)(licen[sc]e|copying)(\..+)?$/i),
      "Clarify reuse terms in a LICENSE file.",
      0,
    ],
    [
      "CONTRIBUTING.md",
      file(/(^|\/)contributing\.md$/i),
      "Explain how to submit changes.",
      2,
    ],
    [
      "CHANGELOG.md",
      file(/(^|\/)changelog\.md$/i),
      "Document release changes.",
      2,
    ],
    [
      "Test instructions",
      read(
        /npm (run )?test|pytest|running tests|pengujian|##+ tests?|phpunit|artisan test/i,
      ),
      "Document the test command.",
      1,
    ],
    ["Test files", tests, "Add tests or identify the test configuration.", 1],
    ["CI workflow", ci, "Document or configure automated checks.", 1],
  ];
  const docs = checks.slice(0, 10),
    known = docs.filter((c) => c[1] !== null),
    count = known.filter((c) => c[1]).length;
  const age = Math.floor((Date.now() - Date.parse(r.pushed_at)) / day);
  const compact = r.paths.length <= 12;
  const scores: [string, number, number, string][] = [
    [
      "Documentation",
      Math.round((30 * count) / known.length),
      30,
      count + " of " + known.length + " verifiable checks",
    ],
    [
      "Structure",
      10 * Number(compact || r.paths.some((x) => x.includes("/"))) +
        10 * Number(compact || r.paths.some((x) => manifest.test(x))),
      20,
      "10 each for folders and recognized configuration. Compact trees (≤12 files) qualify for both.",
    ],
    [
      "Maintenance",
      r.archived ? 20 : age <= 90 ? 20 : age <= 365 ? 14 : 8,
      20,
      r.archived
        ? "Archived · exempt with full credit"
        : "Last push " +
          r.pushed_at.slice(0, 10) +
          " · ≤90 days 20, ≤365 days 14, older 8. Document maintenance status.",
    ],
    [
      "Tests & CI",
      10 * Number(!!tests) + 10 * Number(!!ci),
      20,
      "10 each for test and CI file patterns.",
    ],
    [
      "License & contribution",
      5 * Number(!!docs[6][1]) + 5 * Number(!!docs[7][1]),
      10,
      "5 each for license and contribution files.",
    ],
  ];
  return {
    checks,
    docs,
    count,
    verified: known.length,
    scores,
    score: scores.reduce((s, x) => s + x[1], 0),
  };
}
