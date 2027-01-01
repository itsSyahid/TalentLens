import React, { useState as use, useEffect } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  BarChart,
  Bar,
} from "recharts";
import { motion } from "framer-motion";
import { Highlight, themes } from "prism-react-renderer";
import {
  Star,
  GitFork,
  GitCommitHorizontal,
  Users,
  HardDrive,
  CircleDot,
  Folder,
  FileCode,
  FileText,
  Copy,
  Activity as Pulse,
  ChartPie,
  HeartPulse,
} from "lucide-react";
import {
  review,
  day,
  iso,
  start,
  today,
  api,
  commits,
  manifest,
  type Repo,
  type Activity,
} from "./model";
import { files } from "./demo";
type Props = { r: Repo };
export const link = (r: Repo) => "https://github.com/" + r.full_name;
export function copy(value: string) {
  navigator.clipboard
    ?.writeText(value)
    .then(() => toast("Copied to clipboard"))
    .catch(() => toast("Clipboard unavailable")) ??
    toast("Clipboard unavailable");
}
export function toast(s: string) {
  window.dispatchEvent(new CustomEvent("toast", { detail: s }));
}
const palette: Record<string, string> = {
  JavaScript: "#f7d858",
  TypeScript: "#3987ff",
  CSS: "#966aff",
  HTML: "#f87850",
  Python: "#4584b6",
  Java: "#e88032",
  PHP: "#858ccb",
  Go: "#00add8",
  Rust: "#dea584",
};
export function Languages({ r, mini = false }: Props & { mini?: boolean }) {
  const [focus, set] = use(-1);
  const total = Object.values(r.languages).reduce((a, b) => a + b, 0);
  let sum = 0;
  const data = Object.entries(r.languages).map(([name, n], i) => {
    const p = (n / total) * 100,
      offset = sum;
    sum += p;
    return {
      name,
      n,
      p,
      offset,
      color: Object.hasOwn(palette, name)
        ? palette[name]
        : "hsl(" + i * 137 + " 70% 62%)",
    };
  });
  if (!total) return <p>No language bytes reported.</p>;
  return (
    <>
      <div className="langs">
        <div className="ring">
          <svg viewBox="0 0 100 100">
            {data.map(({ p, offset, color, name }, i) => (
              <circle
                key={name}
                cx="50"
                cy="50"
                r="41"
                pathLength="100"
                stroke={color}
                strokeWidth={focus === i ? 14 : 11}
                strokeDasharray={Math.max(0.01, p - 0.35) + " 100"}
                strokeDashoffset={-offset}
                onMouseEnter={() => set(i)}
                onMouseLeave={() => set(-1)}
              >
                <title>
                  {name} {p.toFixed(2)}%
                </title>
              </circle>
            ))}
          </svg>
          <div>
            {data[focus]?.p.toFixed(1)
              ? data[focus].p.toFixed(1) + "%"
              : data.length}
            <small>{data[focus]?.name || "Languages"}</small>
          </div>
        </div>
        <div className="grow">
          {data
            .slice(0, mini ? 5 : undefined)
            .map(({ name, n, p, color }, i) => (
              <button
                key={name}
                className="legend"
                onFocus={() => set(i)}
                onBlur={() => set(-1)}
                onMouseEnter={() => set(i)}
                onMouseLeave={() => set(-1)}
                title={n + " bytes"}
              >
                <i style={{ background: color }} />
                {name}
                <b>{p.toFixed(1)}%</b>
                {!mini && <small>{n.toLocaleString()} bytes</small>}
              </button>
            ))}
        </div>
      </div>
      {!mini && (
        <div className="flex h-3 overflow-hidden rounded-full">
          {data.map((x) => (
            <span
              key={x.name}
              style={{ background: x.color, width: x.p + "%" }}
              title={x.name + " " + x.n}
            />
          ))}
        </div>
      )}
    </>
  );
}
function Score({ r }: Props) {
  const n = review(r).score;
  return (
    <div className="ring health">
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="43" stroke="var(--line)" strokeWidth="7" />
        <motion.circle
          cx="50"
          cy="50"
          r="43"
          stroke="#21d5a0"
          strokeWidth="7"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: n / 100 }}
          transition={{ duration: 0.85 }}
        />
      </svg>
      <div>
        {n}
        <small>out of 100</small>
      </div>
    </div>
  );
}
function series(a: Activity, from: string, to: string, mode = "Weekly") {
  const counts = new Map<string, number>();
  function key(t: number) {
    return mode === "Monthly"
      ? iso(t).slice(0, 7)
      : mode === "Daily"
        ? iso(t)
        : iso(t - ((new Date(t).getUTCDay() + 6) % 7) * day);
  }
  for (let t = Date.parse(from); t <= Date.parse(to); t += day)
    counts.set(key(t), 0);
  for (const c of a.items) {
    const k = key(Date.parse(c.date));
    counts.set(k, (counts.get(k) || 0) + 1);
  }
  return Array.from(counts, ([date, commits]) => ({ date, commits }));
}
function Chart({
  data,
  bars = false,
}: {
  data: ReturnType<typeof series>;
  bars?: boolean;
}) {
  const Frame = bars ? BarChart : AreaChart;
  return (
    <div style={{ height: 170 }}>
      <ResponsiveContainer>
        <Frame data={data}>
          <defs>
            <linearGradient id="blue" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#3987ff" stopOpacity=".52" />
              <stop offset="100%" stopColor="#3987ff" stopOpacity=".01" />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tickFormatter={(s) => s.slice(5)}
            minTickGap={18}
            fontSize={11}
            stroke="#899ab5"
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              background: "var(--card)",
              borderRadius: 10,
              border: "1px solid var(--line)",
            }}
          />
          {bars ? (
            <Bar dataKey="commits" fill="#8066ff" />
          ) : (
            <Area
              dataKey="commits"
              type="monotone"
              stroke="#448dff"
              strokeWidth={3}
              fill="url(#blue)"
            />
          )}
        </Frame>
      </ResponsiveContainer>
      <details>
        <summary>Chart data</summary>
        {data.map((d) => (
          <small key={d.date}>
            {d.date} · {d.commits} commits
          </small>
        ))}
      </details>
    </div>
  );
}
export function Overview({ r }: Props) {
  return (
    <>
      <div className="metrics">
        {[Star, GitFork, Users, CircleDot, HardDrive, GitCommitHorizontal].map(
          (Icon, i) => (
            <section key={i}>
              <small>
                <Icon />
                {
                  [
                    "Stars",
                    "Forks",
                    "Contributors",
                    "Open issues",
                    "Size (KB)",
                    "Commits · 90d",
                  ][i]
                }
              </small>
              <strong>
                {[
                  r.stargazers_count,
                  r.forks_count,
                  r.contributors,
                  r.issues,
                  r.size,
                  r.activity.items.length,
                ][i]?.toLocaleString() ?? "Unverified"}
                {i === 5 && r.activity.more && "+"}
              </strong>
            </section>
          ),
        )}
      </div>
      <div className="plots">
        <section>
          <h3>
            <Pulse />
            Commit activity
          </h3>
          <Chart data={series(r.activity, start, today)} />
        </section>
        <section>
          <h3>
            <ChartPie />
            Languages
          </h3>
          <Languages r={r} mini />
        </section>
        <section>
          <h3>
            <HeartPulse />
            Project health
          </h3>
          <Score r={r} />
        </section>
      </div>
    </>
  );
}
export function ActivityPage({ r }: Props) {
  const [state, set] = use({ from: start, to: today, page: 1, ...r.activity }),
    [busy, wait] = use(false);
  async function load(from: string, to: string, page: number) {
    if (from > to || Date.parse(to) - Date.parse(from) > 3660 * day)
      return toast("Choose an ordered range of up to ten years.");
    wait(true);
    try {
      const a = r.demo
        ? {
            items: r.activity.items.filter(
              (x) => x.date >= from && x.date <= to,
            ),
            more: false,
          }
        : await commits(r.full_name, from, to, page);
      set({
        from,
        to,
        page,
        items: page === 1 ? a.items : [...state.items, ...a.items],
        more: a.more,
      });
    } catch (e) {
      toast(String(e));
    } finally {
      wait(false);
    }
  }
  const { from, to, items } = state,
    leaders = new Map<string, number>();
  items.forEach((i) => leaders.set(i.author, (leaders.get(i.author) || 0) + 1));
  return (
    <>
      <form
        className="flex gap-3 flex-wrap"
        onSubmit={(e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          load(String(d.get("from")), String(d.get("to")), 1);
        }}
      >
        <input
          required
          aria-label="From"
          name="from"
          type="date"
          defaultValue={start}
        />
        <input
          required
          aria-label="To"
          name="to"
          type="date"
          defaultValue={today}
          max={today}
        />
        <button disabled={busy} className="primary">
          Apply dates
        </button>
      </form>
      <p>
        {from} – {to} UTC · {items.length} commits loaded{" "}
        {state.more ? "· partial history, load more below" : ""}
      </p>
      <section>
        <h3>Daily contributions</h3>
        <div className="heat">
          {series(state, from, to, "Daily").map((x) => (
            <button
              key={x.date}
              style={{
                background: x.commits
                  ? "rgba(24,207,155," +
                    Math.min(1, 0.3 + x.commits * 0.14) +
                    ")"
                  : "var(--line)",
              }}
              title={x.date + " · " + x.commits}
              onClick={() => toast(x.date + " · " + x.commits + " commits")}
            />
          ))}
        </div>
      </section>
      <div className="two">
        {["Weekly", "Monthly"].map((x, i) => (
          <section key={x}>
            <h3>{x} commits</h3>
            <Chart data={series(state, from, to, x)} bars={!!i} />
          </section>
        ))}
      </div>
      <section>
        <h3>Top contributors · loaded commits</h3>
        {[...leaders]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([s, n]) => (
            <p key={s}>
              {s} · {n}
            </p>
          ))}
      </section>
      <section>
        <h3>Timeline · latest first</h3>
        {!items.length && "No commits in this range."}
        {items.map((c) => (
          <div className="row" key={c.sha}>
            <code>
              {c.date.slice(0, 10)} · {c.author}
            </code>
            {c.message}
          </div>
        ))}
        {state.more && (
          <button
            disabled={busy}
            onClick={() => load(from, to, state.page + 1)}
          >
            Load more commits
          </button>
        )}
      </section>
    </>
  );
}
export function Explorer({ r }: Props) {
  const [path, pick] = use(""),
    [q, query] = use(""),
    [dir, open] = use(""),
    [code, set] = use("");
  useEffect(() => {
    if (!path) return;
    let live = true;
    set("Loading…");
    if (r.demo) set(files[path]);
    else
      api<Repo["readme"]>(r.full_name, "file?path=" + encodeURIComponent(path))
        .then(
          (x) =>
            live &&
            set(x.text ?? "Preview unavailable · binary or above 150 KB"),
        )
        .catch((e) => live && set(String(e)));
    return () => {
      live = false;
    };
  }, [path, r]);
  const paths = q
    ? r.paths.filter((x) => x.toLowerCase().includes(q.toLowerCase()))
    : [
        ...new Set(
          r.paths
            .filter((x) => x.startsWith(dir))
            .map((x) => x.slice(dir.length).replace(/\/.+$/, "/")),
        ),
      ].sort();
  const config = r.paths.filter((x) => manifest.test(x));
  return (
    <>
      <section>
        <input
          placeholder="Search files"
          value={q}
          onChange={(e) => query(e.target.value)}
        />
        <div className="flex flex-wrap">
          <button onClick={() => open("")}>Root /</button>
          {dir
            .split("/")
            .filter(Boolean)
            .map((x, i, a) => (
              <button
                key={i}
                onClick={() => open(a.slice(0, i + 1).join("/") + "/")}
              >
                {x} /
              </button>
            ))}
          {dir && (
            <button onClick={() => open(dir.replace(/[^/]+\/$/, ""))}>
              ↑ Collapse
            </button>
          )}
        </div>
        <div className="two">
          <div className="listing">
            {!paths.length && "No matching files"}
            {paths.map((x) => (
              <button
                key={x}
                onClick={() =>
                  x.endsWith("/") ? open(dir + x) : pick(q ? x : dir + x)
                }
              >
                {x.endsWith("/") ? (
                  <Folder />
                ) : x.endsWith(".md") ? (
                  <FileText />
                ) : (
                  <FileCode />
                )}
                {x}
              </button>
            ))}
          </div>
          <div className="min-w-0">
            {!path ? (
              "Select a text file"
            ) : (
              <>
                <button onClick={() => copy(path)}>
                  <Copy />
                  {path}
                </button>
                {!r.demo && (
                  <a
                    href={
                      link(r) +
                      "/blob/" +
                      [r.default_branch, ...path.split("/")]
                        .map(encodeURIComponent)
                        .join("/")
                    }
                  >
                    Open on GitHub ↗
                  </a>
                )}
                <Highlight
                  theme={themes.vsDark}
                  code={code}
                  language={path.split(".").pop() || "text"}
                >
                  {({ tokens, getTokenProps, style }) => (
                    <pre style={style}>
                      {tokens.map((line, i) => (
                        <div key={i}>
                          {line.map((token, j) => (
                            <span key={j} {...getTokenProps({ token })} />
                          ))}
                        </div>
                      ))}
                    </pre>
                  )}
                </Highlight>
              </>
            )}
          </div>
        </div>
      </section>
      <section>
        <h3>Configuration map</h3>
        {!config.length
          ? "No supported manifests detected"
          : config.map((x) => (
              <button key={x} onClick={() => pick(x)}>
                {x.split("/").slice(0, -1).join("/") || "Root"} →{" "}
                {x.split("/").pop()}
              </button>
            ))}
      </section>
    </>
  );
}
export function Findings({ r, page }: Props & { page: number }) {
  const a = review(r);
  return (
    <section>
      {page === 4 ? (
        <>
          <h3>
            {a.count}/{a.verified} verified documentation checks present
          </h3>
          {a.docs.map(([name, b, tip]) => (
            <div className="row" key={name}>
              <b>{name}</b>
              <span style={{ color: b ? "var(--green)" : "var(--warn)" }}>
                {b === null ? "Unable to verify" : b ? "Present" : "Missing"}
              </span>
              {b === false && <small>{tip}</small>}
            </div>
          ))}
          <details>
            <summary>README · plain text</summary>
            <pre>{r.readme.text ?? "Unavailable"}</pre>
          </details>
        </>
      ) : page === 5 ? (
        <>
          <Score r={r} />
          {a.scores.map(([name, n, max, why]) => (
            <div key={name} className="row">
              {name} · {n}/{max}
              <progress max={max} value={n} />
              <small>{why}</small>
            </div>
          ))}
        </>
      ) : (
        <>
          {" "}
          <h3>Recommendations</h3>
          {["High", "Medium", "Low"].map((p, i) => {
            const missing = a.checks.filter(
              (x) => x[1] === false && x[3] === i,
            );
            return missing.length ? (
              <div key={p}>
                <b>{p} priority</b>
                {missing.map(([x, , tip]) => (
                  <p key={x}>
                    {x} not detected · {tip}
                  </p>
                ))}
              </div>
            ) : null;
          })}
          {a.checks.every((c) => c[1] !== false) &&
            "No missing indicators detected."}
        </>
      )}
    </section>
  );
}
export function Comparison({ r, b }: Props & { b: Repo }) {
  const values = (x: Repo) => [
    review(x).score,
    review(x).count,
    x.activity.items.length,
    x.size,
    x.contributors,
    x.stargazers_count,
    x.forks_count,
  ];
  return (
    <section>
      <table>
        <thead>
          <tr>
            <th>Metric</th>
            {[r, b].map((x, i) => (
              <th key={i}>
                {x.full_name}
                {x.demo ? " (demo)" : ""}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[
            "Health",
            "Docs present / 10",
            "Commits · 90d",
            "Size KB",
            "Contributors",
            "Stars",
            "Forks",
          ].map((s, i) => (
            <tr key={s}>
              <td>{s}</td>
              {[r, b].map((x, j) => (
                <td key={j}>
                  {values(x)[i]}
                  {i === 2 && x.activity.more && "+"}
                  <progress
                    max={Math.max(1, values(r)[i], values(b)[i])}
                    value={values(x)[i]}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        + indicates a lower bound. Both use the latest 90 UTC days. Unknown
        documentation checks earn no present count.
      </p>
      <div className="two">
        {[r, b].map((x, i) => (
          <div key={i}>
            <h3>{x.full_name}</h3>
            <Languages r={x} />
          </div>
        ))}
      </div>
    </section>
  );
}
