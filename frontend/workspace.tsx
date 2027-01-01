import React, { useState } from "react";
import { ArrowUpRight, Plus, Copy, PanelTop, Columns3 } from "lucide-react";
import {
  Input,
  values,
  split,
  go,
  type Dict,
  type Run,
  type Data,
  type Space,
  type Entry,
  type Job,
  Search,
  copy,
  Profile,
} from "./base";
import { Meeting, Intelligence } from "./intel";
import { Builder, Organization } from "./campaign";
export function Portal({ data, run }: { data: Data; run: Run }) {
  const u = data.user!,
    mine = data.entries.filter((x) => x.mine);
  return (
    <>
      <h2>Candidate portal</h2>
      <details>
        <summary>My professional profile</summary>
        <form
          key={JSON.stringify(u.profile)}
          onSubmit={(ev) => {
            ev.preventDefault();
            run("profile", values(ev.currentTarget));
          }}
        >
          <p>
            Used to prefill future applications. Correct existing submissions
            individually.
          </p>
          <Profile p={{ name: u.name, ...u.profile }} />
          <button className="cta">Save profile</button>
          <button
            type="button"
            onClick={() =>
              confirm("Delete your saved profile?") && run("clear")
            }
          >
            Delete profile
          </button>
        </form>
      </details>
      <h3>My applications</h3>
      {!mine.length && (
        <p>No applications yet. Explore open opportunities below.</p>
      )}
      {mine.map((x) => {
        const j = data.jobs.find((y) => y.id === x.campaign_id)!,
          s = data.spaces.find((y) => y.id === j.space_id)!;
        return (
          <section className="line" key={x.id}>
            <b>
              {j.title} · {x.stage}
            </b>
            <small>
              {s.name} · {x.consent ? "Shared " + x.consent : "Private draft"}
            </small>
            <Meeting e={x} />
            {s.news?.map((n) => (
              <p key={n.id}>{n.message}</p>
            ))}
            <button onClick={() => go("apply/" + j.slug)}>
              {x.consent ? "Correct information & consent" : "Continue draft"}
            </button>
            <button
              onClick={() =>
                confirm(
                  "Permanently delete this application, its files, notes and interviews?",
                ) && run("withdraw", { id: x.id })
              }
            >
              {x.consent ? "Withdraw & delete" : "Delete draft"}
            </button>
          </section>
        );
      })}
      <h3>Discover opportunities</h3>
      {data.jobs
        .filter(
          (j) =>
            j.status === "Published" &&
            !!data.spaces.find(
              (s) => s.id === j.space_id && !!s.demo === !!u.demo,
            ),
        )
        .map((j) => (
          <button
            key={j.id}
            className="line"
            onClick={() => go("job/" + j.slug)}
          >
            {j.title}
            <ArrowUpRight />
          </button>
        ))}
      <details>
        <summary>Request account deletion or report abuse</summary>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = e.currentTarget;
            run("ticket", values(f), () => f.reset(), "Request received");
          }}
        >
          <Input k="text" label="Message to administrator" required />
          <button>Send request</button>
        </form>
      </details>
    </>
  );
}
function List({
  entries,
  jobs,
  run,
}: {
  entries: Entry[];
  jobs: Job[];
  run: Run;
}) {
  const [q, search] = useState(""),
    [stage, set] = useState(""),
    [pos, position] = useState(""),
    [kanban, toggle] = useState(false),
    [undo, last] = useState<Dict>();
  const stages = [
    ...new Set([
      ...jobs.flatMap((x) => split(x.spec.stages)),
      ...entries.map((x) => x.stage),
    ]),
  ];
  const rows = entries.filter(
    (x) =>
      x.payload.name.toLowerCase().includes(q.toLowerCase()) &&
      (!stage || stage === x.stage) &&
      (!pos || pos === x.payload.position),
  );
  const item = (x: Entry) => {
    const j = jobs.find((y) => y.id === x.campaign_id)!,
      name = x.payload.name,
      i = name.toLowerCase().indexOf(q.toLowerCase());
    return (
      <div className="person" key={x.id}>
        <button onClick={() => go("candidate/" + x.id)}>
          <span className="initial">{name[0]}</span>
          <span>
            {name.slice(0, i)}
            <mark>{name.slice(i, i + q.length)}</mark>
            {name.slice(i + q.length)}
            <small>
              {x.payload.position} · {j.title}
            </small>
          </span>
        </button>
        <select
          aria-label={"Stage " + name}
          value={x.stage}
          onChange={(e) =>
            run("stage", { id: x.id, text: e.target.value }, () =>
              last({ id: x.id, text: x.stage }),
            )
          }
        >
          {[...new Set([...split(j.spec.stages), x.stage])].map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
    );
  };
  return (
    <>
      <div className="actions filters">
        <Search set={search} />
        <select
          aria-label="Position"
          onChange={(e) => position(e.target.value)}
        >
          <option value="">All positions</option>
          {[...new Set(entries.map((x) => x.payload.position))].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <select aria-label="Status" onChange={(e) => set(e.target.value)}>
          <option value="">All stages</option>
          {stages.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
        <button onClick={() => toggle(!kanban)}>
          <Columns3 />
          {kanban ? "List" : "Kanban"}
        </button>
        {undo && (
          <button onClick={() => run("stage", undo, () => last(undefined))}>
            Undo
          </button>
        )}
      </div>
      {!rows.length ? (
        <p>No matching applications. Check your filters or share a campaign.</p>
      ) : kanban ? (
        <div className="board">
          {stages
            .filter((s) => !stage || s === stage)
            .map((s) => (
              <section key={s}>
                <b>{s}</b>
                {rows.filter((x) => x.stage === s).map(item)}
              </section>
            ))}
        </div>
      ) : (
        rows.map(item)
      )}
    </>
  );
}
export function Dashboard({
  data,
  s,
  page,
  id,
  run,
}: {
  data: Data;
  s: Space;
  page: string;
  id: number;
  run: Run;
}) {
  const jobs = data.jobs.filter((x) => x.space_id === s.id),
    entries = data.entries.filter(
      (x) => x.consent && jobs.some((j) => j.id === x.campaign_id),
    ),
    org = s.kind !== "Company";
  const [month, change] = useState(new Date().toISOString().slice(0, 7));
  const news = s.news?.map((n) => (
    <p className="line" key={n.id}>
      {n.message}
    </p>
  ));
  const open = (x: Entry) => (
    <button key={x.id} className="line" onClick={() => go("candidate/" + x.id)}>
      <span className="initial">{x.payload.name[0]}</span>
      <span>
        {x.payload.name}
        <small>
          {x.payload.position} · {x.stage}
        </small>
      </span>
      <ArrowUpRight />
    </button>
  );
  const meetings = entries
    .filter((x) => x.meeting)
    .sort((a, b) => a.meeting!.starts.localeCompare(b.meeting!.starts));
  const active = jobs.filter((x) => x.status === "Published");
  const job = (j: Job) => (
    <div className="line" key={j.id}>
      <small>
        {j.status} / {entries.filter((e) => e.campaign_id === j.id).length}{" "}
        applications
      </small>
      <h3>{j.title}</h3>
      <div className="actions">
        <button onClick={() => go("job/" + j.slug)}>View page ↗</button>
        <button onClick={() => go("build/" + j.id)}>Edit</button>
        {j.status === "Published" && !s.demo && (
          <button onClick={() => copy(location.origin + "/#job/" + j.slug)}>
            <Copy />
            Copy link
          </button>
        )}
      </div>
    </div>
  );
  const create = (
    <button className="cta" onClick={() => go("build")}>
      <Plus />
      New campaign
    </button>
  );
  const head = (
    <>
      <div className="kicker">
        {s.name}　/　{s.kind}
      </div>
      <h2>{page}</h2>
    </>
  );
  if (s.role === "Member")
    return (
      <>
        {head}
        <h3>Member onboarding</h3>
        <p>{s.meta.description}</p>
        {news}
      </>
    );
  if (page === "candidate") {
    const e = entries.find((x) => x.id === id);
    return e ? (
      <Intelligence e={e} run={run} ai={data.ai} />
    ) : (
      <p>Application unavailable</p>
    );
  }
  if (page === "build")
    return <Builder s={s} j={jobs.find((x) => x.id === id)} run={run} />;
  if (page === "Settings" || page === "Divisions")
    return s.role === "Owner" ? (
      <Organization s={s} run={run} />
    ) : (
      <p>{s.meta.divisions} · Contact the owner to edit.</p>
    );
  if (page === "Recruitment")
    return (
      <>
        {head}
        {create}
        {jobs.map(job)}
      </>
    );
  if (page === "Applicants")
    return (
      <>
        {head}
        <List entries={entries} jobs={jobs} run={run} />
      </>
    );
  if (page === "Interviews")
    return (
      <>
        {head}
        <InputMonth month={month} change={change} />
        <Calendar month={month} entries={meetings} />
        {meetings
          .filter((x) => x.meeting!.starts.startsWith(month))
          .map((x) => (
            <div key={x.id}>
              {open(x)}
              <Meeting e={x} />
            </div>
          ))}
        <button onClick={() => go("Applicants")}>
          Schedule from a profile ↗
        </button>
      </>
    );
  if (page === "Reports" || page === "Talent Intelligence")
    return (
      <>
        {head}
        <p>
          {page === "Reports"
            ? "Select an applicant who granted PDF permission."
            : "Select a profile to explore projects and evidence."}
        </p>
        {entries
          .filter((x) => page !== "Reports" || x.payload.export)
          .map(open)}
        <button onClick={() => go("Applicants")}>View applicants ↗</button>
      </>
    );
  if (page === "Announcements")
    return (
      <>
        {head}
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            const f = ev.currentTarget;
            run("news", { space: s.id, ...values(f) }, () => f.reset());
          }}
        >
          <Input
            k="text"
            label="Visible to all applicants and members in this workspace"
            type="area"
            required
          />
          <button className="cta">Publish announcement</button>
        </form>
        {news}
      </>
    );
  if (page === "Member Onboarding") {
    const joined = (x: Entry) =>
      x.events.find((v) => v.kind === "Onboarding")?.body === "Joined";
    return (
      <>
        {head}
        <p>
          Private directory for the recruitment committee. Record onboarding
          manually after a decision. This does not grant workspace access.
        </p>
        {[true, false].map((flag) => (
          <div key={String(flag)}>
            <h3>{flag ? "Member directory" : "Pending onboarding"}</h3>
            {entries
              .filter((x) => joined(x) === flag)
              .map((x) => (
                <div key={x.id} className="person">
                  {x.payload.name} · {x.payload.position}
                  <button
                    className="outline"
                    onClick={() => run("onboard", { id: x.id, value: !flag })}
                  >
                    {flag ? "Undo onboarding" : "Mark joined"}
                  </button>
                </div>
              ))}
          </div>
        ))}
      </>
    );
  }
  if (page === "Team")
    return (
      <>
        {head}
        {s.role !== "Owner" ? (
          <p>Directory managed by the owner.</p>
        ) : (
          <>
            <p>
              Private directory. Recruiters can access applications. Members can
              read onboarding announcements.
            </p>
            {s.demo ? (
              <p>Demo · Email access is disabled here.</p>
            ) : (
              <form
                onSubmit={(ev) => {
                  ev.preventDefault();
                  run("team", { space: s.id, ...values(ev.currentTarget) });
                }}
              >
                <Input k="email" type="email" required />
                <Input
                  k="role"
                  options={
                    page === "Team"
                      ? ["Recruiter", "Member"]
                      : ["Member", "Recruiter"]
                  }
                />
                <button className="cta">Grant access & queue invitation</button>
                <button
                  type="button"
                  onClick={() => copy(location.origin + "/#register")}
                >
                  Copy signup link
                </button>
              </form>
            )}
            {s.members?.map((m) => (
              <div className="line" key={m.id}>
                {m.email} · {m.role}
                <button
                  onClick={() =>
                    run("team", { space: s.id, email: m.email, role: "Remove" })
                  }
                >
                  Remove
                </button>
              </div>
            ))}
          </>
        )}
      </>
    );
  return (
    <>
      <div className="kicker">
        {s.name} / {s.role}
      </div>
      <h2>Hello, {data.user?.name.split(" ")[0]}.</h2>
      <div className="actions">
        {create}
        <button onClick={() => go("Applicants")}>
          Review applications <ArrowUpRight />
        </button>
      </div>
      <div className="spread">
        <section>
          <h3>Active {org ? "open calls" : "campaigns"}</h3>
          {active.length ? (
            active.map(job)
          ) : (
            <p>Create and publish a campaign to get started.</p>
          )}
          <h3>Recent applications</h3>
          {entries.slice(0, 6).map(open)}
          {!entries.length && <p>No applications yet.</p>}
        </section>
        <section>
          <h3>Interview agenda</h3>
          {meetings.length ? (
            meetings.map((x) => (
              <button
                key={x.id}
                className="line"
                onClick={() => go("candidate/" + x.id)}
              >
                {x.payload.name} · {x.meeting!.starts} UTC ·{" "}
                {x.meeting!.details.status}
              </button>
            ))
          ) : (
            <p>No interviews scheduled.</p>
          )}
          <h3>Profile gaps</h3>
          {entries
            .filter((x) => !x.payload.Overview)
            .slice(0, 3)
            .map((x) => (
              <small key={x.id}>{x.payload.name} · Overview unavailable</small>
            ))}
          <h3>Team activity</h3>
          {entries
            .flatMap((x) => x.events)
            .sort((a, b) => b.id - a.id)
            .slice(0, 5)
            .map((v) => (
              <p key={v.id}>
                {v.actor} · {v.kind} · {v.body}
              </p>
            ))}
          {!entries.some((x) => x.events.length) && (
            <p>Notes and changes will appear here.</p>
          )}
        </section>
      </div>
    </>
  );
}
function InputMonth({
  month,
  change,
}: {
  month: string;
  change: (s: string) => void;
}) {
  return (
    <label>
      Monthly agenda · UTC
      <input
        type="month"
        value={month}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}
function Calendar({ month, entries }: { month: string; entries: Entry[] }) {
  if (!month) return null;
  const start = new Date(month + "-01T00:00Z"),
    n = new Date(
      Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0),
    ).getUTCDate();
  return (
    <div className="calendar">
      {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((x) => (
        <b key={x}>{x}</b>
      ))}
      {Array.from({ length: n }, (_, i) => {
        const day = month + "-" + String(i + 1).padStart(2, "0"),
          a = entries.filter((x) => x.meeting!.starts.startsWith(day));
        return (
          <div
            key={i}
            style={
              i === 0
                ? { gridColumnStart: ((start.getUTCDay() + 6) % 7) + 1 }
                : {}
            }
          >
            {i + 1}
            {a.map((x) => (
              <button
                key={x.id}
                title={x.payload.name}
                onClick={() => go("candidate/" + x.id)}
              >
                {x.meeting!.starts.slice(11, 16)}
              </button>
            ))}
          </div>
        );
      })}
    </div>
  );
}
