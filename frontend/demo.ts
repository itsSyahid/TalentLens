import { day, iso, type Repo } from "./model";
export const files: Record<string, string> = {
  "README.md":
    "# Orbit\nA toolkit for teams.\n## Installation\nnpm install\n## Usage\nnpm run dev\n## Features\nShared spaces and activity feeds.\n## Tests\nnpm test",
  "src/index.ts": 'export const version = "2.1.0"',
  "src/theme.css": "body { color: #fff; }",
  "package.json": '{"name":"orbit","scripts":{"test":"vitest"}}',
  "tests/version.test.ts": "expect(version).toBeDefined()",
  LICENSE: "MIT License",
  "CHANGELOG.md": "## 2.1.0\nNew workspace tools.",
};
export const demo: Repo = {
  demo: true,
  full_name: "studio/orbit",
  description: "A collaborative workspace for modern engineering teams.",
  default_branch: "main",
  homepage: null,
  updated_at: iso(Date.now()),
  pushed_at: iso(Date.now()),
  archived: false,
  size: 14336,
  stargazers_count: 2846,
  forks_count: 318,
  contributors: 42,
  issues: 16,
  languages: {
    TypeScript: 625000,
    JavaScript: 181000,
    CSS: 124000,
    HTML: 70000,
  },
  paths: Object.keys(files),
  partial: false,
  readme: { exists: true, text: files["README.md"] },
  activity: {
    more: false,
    items: Array.from({ length: 90 }, (_, i) =>
      Array.from(
        { length: [3, 2, 5, 4, 6, 3, 0, 1, 4, 2, 2, 1, 0, 0, 2, 1, 3][i % 17] },
        (_, j) => ({
          sha: "example" + i + j,
          date: iso(Date.now() - i * day),
          author: ["mia", "alex", "sam"][(i + j) % 3],
          message: [
            "Refresh workspace navigation",
            "Add keyboard shortcuts",
            "Update tests",
            "Clean up styles",
          ][(i + j) % 4],
        }),
      ),
    ).flat(),
  },
};
