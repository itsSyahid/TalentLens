import React, { useState } from "react";
import {
  ArrowUpRight,
  Download,
  CalendarDays,
  Paperclip,
  Link2,
  X,
} from "lucide-react";
import {
  categories,
  sources,
  type Run,
  type Entry,
  type Dict,
  Input,
  split,
  values,
  ShowText,
  msg,
} from "./base";
import { analyze, type Repo, stages } from "./model";
import { demo } from "./demo";
import { Overview, Explorer, ActivityPage, Languages, Findings } from "./views";
function Github({ id }: { id: string }) {
  const [repo, set] = useState<Repo | undefined>(
      id === "demo" ? demo : undefined,
    ),
    [i, tab] = useState(0),
    [step, progress] = useState(-1);
  return (
    <div className="repo">
      <h3>GitHub Intelligence</h3>
      {repo ? (
        <>
          <b>
            {repo.full_name}
            {repo.demo ? " · Simulated demo" : ""}
          </b>
          <p>
            {repo.description} · Updated {repo.updated_at.slice(0, 10)}
          </p>
          {!repo.demo && <a href={"https://github.com/" + id}>View source ↗</a>}
          {repo.homepage && /^https:\/\//i.test(repo.homepage) && (
            <a href={repo.homepage}> Project website ↗</a>
          )}
          <div className="actions">
            {[
              "Overview",
              "Files",
              "Languages",
              "Activity",
              "Docs",
              "Insights",
            ].map((x, n) => (
              <button
                key={x}
                className={i === n ? "cta" : ""}
                onClick={() => tab(n)}
              >
                {x}
              </button>
            ))}
          </div>
          {i === 0 ? (
            <Overview r={repo} />
          ) : i === 1 ? (
            <Explorer r={repo} />
          ) : i === 2 ? (
            <Languages r={repo} />
          ) : i === 3 ? (
            <ActivityPage r={repo} />
          ) : (
            <Findings r={repo} page={i === 4 ? 4 : 6} />
          )}
          <small>
            Default branch. Overview covers 90 days
            {repo.activity.more ? " · first 100 commits only" : ""}.{" "}
            {repo.partial && "Partial tree. "}Repository indicators cannot
            establish ability or code quality.
          </small>
        </>
      ) : (
        <button
          className="outline"
          disabled={step >= 0}
          onClick={() =>
            analyze(id, progress)
              .then(set)
              .catch((e) => msg(e.message))
              .finally(() => progress(-1))
          }
        >
          {step >= 0 ? stages[step] : "Analyze " + id}
        </button>
      )}
    </div>
  );
}
export function Meeting({ e }: { e: Entry }) {
  const m = e.meeting;
  if (!m) return null;
  const d = m.details;
  function reminder() {
    const start = new Date(m!.starts.replace(" ", "T") + "Z");
    const time = (n: number) =>
      new Date(+start + n).toISOString().replace(/[-:]/g, "").slice(0, 15) +
      "Z";
    const a = document.createElement("a");
    a.href =
      "data:text/calendar;charset=utf-8," +
      encodeURIComponent(
        [
          "BEGIN:VCALENDAR",
          "VERSION:2.0",
          "PRODID:-//TalentLens//EN",
          "BEGIN:VEVENT",
          "UID:interview-" + e.id + "@talentlens",
          "DTSTAMP:" + time(0),
          "DTSTART:" + time(0),
          "DTEND:" + time(3600000),
          "SUMMARY:TalentLens interview",
          "BEGIN:VALARM",
          "TRIGGER:-PT30M",
          "ACTION:DISPLAY",
          "DESCRIPTION:Interview",
          "END:VALARM",
          "END:VEVENT",
          "END:VCALENDAR",
        ].join("\r\n"),
      );
    a.download = "interview.ics";
    a.click();
  }
  return (
    <div className="paper">
      <b>
        {m.starts} UTC · {d.status}
      </b>
      <p>
        {d.host} ·{" "}
        {/^https:\/\//.test(d.place) ? (
          <a href={d.place}>Join meeting ↗</a>
        ) : (
          d.place
        )}
      </p>
      {d.instructions}
      {d.status === "Scheduled" && (
        <button onClick={reminder}>
          <CalendarDays />
          Add calendar reminder
        </button>
      )}
    </div>
  );
}
export function Intelligence({
  e,
  run,
  ai,
}: {
  e: Entry;
  run: Run;
  ai: boolean;
}) {
  const p = e.payload,
    id = e.id,
    [source, select] = useState(""),
    [quotes, summary] = useState<Dict[]>([]),
    [q, questions] = useState(false),
    [skill, focus] = useState(""),
    [reviewed, review] = useState(false),
    [prompts, ask] = useState<Dict[]>([]);
  const projects: string[][] = (p.Projects || "")
    .split("\n")
    .filter(Boolean)
    .map((s: string) => s.split("|").map((x) => x.trim()));
  const keys = [...categories, "cv"].filter((k) => p[k]);
  const missing = categories.filter((k) => !p[k]);
  const links = sources.filter((k) => p[k]);
  const match = projects.filter((a) =>
    split(a[1]).some((x) => x.toLowerCase() === skill.toLowerCase()),
  );
  const m = e.meeting,
    d = m?.details || {};
  const facts = quotes.length
    ? quotes
    : keys.map((source) => ({
        source,
        quote: p[source].split("\n")[0].slice(0, 240),
      }));
  return (
    <>
      <div className="line flex flex-wrap items-center justify-between">
        <div>
          {p.Photo && (
            <img
              referrerPolicy="no-referrer"
              className="avatar"
              alt=""
              src={p.Photo}
            />
          )}
          <small>
            {p.position} · {e.stage}
          </small>
          <h2>{p.name}</h2>
          <small>
            {missing.length ? "Partial profile" : "All sections supplied"} ·
            Updated {e.updated_at} · Consent {e.consent}
          </small>
        </div>
        {p.export && (
          <button
            className="outline"
            onClick={() =>
              run("export", { id }, () => window.print(), "Print dialog opened")
            }
          >
            <Download />
            Export PDF
          </button>
        )}
      </div>
      <div className="intel">
        <div>
          <h3>Professional overview</h3>
          {facts.map(({ source, quote }) => (
            <div key={source + quote} className="fact">
              <p>
                {quote}
                <span className="printOnly">Source · {source}</span>
              </p>
              <button onClick={() => select(source)}>
                <Link2 />
                {source}
              </button>
            </div>
          ))}
          <div className="printOnly">
            <b>TalentLens · Professional report</b>
            {keys
              .filter((k) => k !== "cv")
              .map((k) => (
                <p key={k}>
                  {k} · {p[k]}
                </p>
              ))}
            {p.github && <p>GitHub · {p.github}</p>}
          </div>
          <small>
            Candidate-provided · Not verified.{" "}
            {missing.length
              ? "Information unavailable for " + missing.join(", ")
              : ""}
          </small>
          {ai && p.ai ? (
            <div className="actions">
              <button
                className="cta"
                onClick={() =>
                  run("summary", { id }, (v) => {
                    summary(v.quotes);
                    review(false);
                  })
                }
              >
                {quotes.length ? "Regenerate" : "Generate"} AI summary
              </button>
              {!!quotes.length && (
                <button onClick={() => review(true)}>
                  {reviewed ? "Reviewed" : "Mark reviewed"}
                </button>
              )}
            </div>
          ) : (
            <small>Local excerpts · AI processing inactive</small>
          )}
          <h3>Project portfolio</h3>
          {projects.map(([title, stack, description, url], i) => (
            <div className="project" key={i}>
              <small>PROJECT / 0{i + 1}</small>
              <h3>{title}</h3>
              <p>{description}</p>
              <b>{stack}</b>
              {/^https:\/\//i.test(url) && <a href={url}> Live project ↗</a>}
              <button onClick={() => select("Projects")}>
                Source <ArrowUpRight />
              </button>
            </div>
          ))}
          {!projects.length && <p>No projects provided.</p>}
          <h3>Skill evidence map</h3>
          <div className="actions">
            {split(p.Skills || "").map((x) => (
              <button
                key={x}
                className={skill === x ? "cta" : "outline"}
                onClick={() => focus(x)}
              >
                {x}
              </button>
            ))}
          </div>
          {skill ? (
            match.length ? (
              match.map((a) => (
                <button key={a[0]} onClick={() => select("Projects")}>
                  {skill} → {a[0]} → {a[2] || "View entry"}
                </button>
              ))
            ) : (
              <p>{skill} · Self-reported, no matching project tag.</p>
            )
          ) : (
            <p>Select a skill to check candidate-provided project tags.</p>
          )}
          <h3>Career timeline</h3>
          {keys
            .filter((x) => !["Overview", "Skills", "cv"].includes(x))
            .flatMap((k) => p[k].split("\n").map((s: string) => ({ k, s })))
            .sort((a, b) => b.s.localeCompare(a.s))
            .map(({ k, s }, i) => (
              <details key={i}>
                <summary>
                  {s.split("·")[0].slice(0, 12)}　{k}　—　
                  {s.includes("·") ? s.split("·")[1] : s}
                </summary>
                <button onClick={() => select(k)}>Show source</button>
              </details>
            ))}
          {p.cv && (
            <details>
              <summary>CV · extracted text</summary>
              <ShowText>{p.cv}</ShowText>
            </details>
          )}
          {p.sections &&
            Object.entries(p.sections).map(([k, x]) => (
              <details key={k}>
                <summary>CV / {k}</summary>
                <ShowText>{String(x)}</ShowText>
              </details>
            ))}
          <div className="private">
            <h3>Application answers</h3>
            {Object.entries(p.answers || {}).map(([k, v]) => (
              <p key={k}>
                <b>{k}</b>　{String(v || "—")}
              </p>
            ))}
            {p.github && <Github id={p.github} />}
            <h3>Interview assistant</h3>
            <button className="outline" onClick={() => questions(!q)}>
              {q ? "Hide questions" : "Prepare questions"}
            </button>
            {ai && p.ai && (
              <button
                onClick={() => run("questions", { id }, (v) => ask(v.quotes))}
              >
                AI-assisted prompts
              </button>
            )}
            {prompts.map(({ source, quote }, i) => (
              <p key={i}>
                How does “{quote}” relate to the work you would do in{" "}
                {p.position}?{" "}
                <button onClick={() => select(source)}>{source} ↗</button>
              </p>
            ))}
            {q && (
              <>
                <small>Local prompts from the application · no scoring</small>
                <p>What experience would you bring to {p.position}?</p>
                {projects.map((a) => (
                  <p key={a[0]}>
                    What was your role in {a[0]}
                    {a[1] ? " and how did you use " + a[1] : ""}?
                  </p>
                ))}
                {p.Organization && (
                  <p>
                    How did you organize your commitments in{" "}
                    {p.Organization.slice(0, 100)}?
                  </p>
                )}
                <p>How would you check the results of your contribution?</p>
              </>
            )}
            <h3>Interview</h3>
            <Meeting e={e} />
            <form
              onSubmit={(ev) => {
                ev.preventDefault();
                run("meeting", { id, ...values(ev.currentTarget) });
              }}
            >
              <div className="fields">
                <Input
                  type="datetime-local"
                  k="starts"
                  label="Date & time · UTC"
                  required
                  value={m?.starts.replace(" ", "T")}
                />
                <Input k="host" label="Interviewer" required value={d.host} />
                <Input
                  k="place"
                  label="Location or meeting link"
                  required
                  value={d.place}
                />
                <Input
                  k="status"
                  options={["Scheduled", "Completed", "Cancelled"]}
                  value={d.status}
                />
              </div>
              <Input k="instructions" value={d.instructions} />
              <button className="cta">
                {m ? "Update interview" : "Schedule interview"}
              </button>
            </form>
            <h3>Team notes & history</h3>
            <form
              onSubmit={(ev) => {
                ev.preventDefault();
                const f = ev.currentTarget;
                run("note", { id, ...values(f) }, () => f.reset());
              }}
            >
              <Input
                k="text"
                label="Internal note or manual decision"
                type="area"
                required
              />
              <button className="outline">Add note</button>
            </form>
            {e.events.map((v) => (
              <p className="line" key={v.id}>
                <small>
                  {v.at} · {v.actor} / {v.kind}
                </small>
                {v.body}
              </p>
            ))}
          </div>
        </div>
        <section className={"evidence " + (source ? "show" : "")}>
          <h3>
            <Paperclip /> Evidence
          </h3>
          {!!source && (
            <>
              <button onClick={() => select("")}>
                <X />
                Close source
              </button>
              <b>{source}</b>
              <ShowText>{p[source] || "Information unavailable"}</ShowText>
            </>
          )}
          {keys.map((k) => (
            <button className="line" key={k} onClick={() => select(k)}>
              {k} ↗
            </button>
          ))}
          {links.map((k) => (
            <a key={k} href={p[k]} target="_blank" rel="noreferrer">
              {k} · Source available ↗<span className="printOnly">{p[k]}</span>
            </a>
          ))}
          {p.files.map((key: string) => (
            <button
              key={key}
              onClick={() =>
                run("download", { id, key }, undefined, "Downloaded")
              }
            >
              <Download />
              {key}
            </button>
          ))}
          <small>
            Sources indicate provenance only. No identity verification or
            assessment of suitability.
          </small>
        </section>
      </div>
    </>
  );
}
