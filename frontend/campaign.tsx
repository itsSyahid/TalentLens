import React, { useState, useRef } from "react";
import {
  GripVertical,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import {
  type Job,
  type Space,
  type Dict,
  type Run,
  type Field,
  type Entry,
  go,
  values,
  templates,
  Input,
  Profile,
  split,
  msg,
} from "./base";
const kinds = [
  "Company",
  "Student Organization",
  "Community",
  "Event Committee",
  "Volunteer Program",
];
export function Organization({ s, run }: { s?: Space; run: Run }) {
  const m = s?.meta || {},
    [kind, set] = useState(s?.kind || kinds[0]);
  return (
    <form
      className="narrow"
      onSubmit={(e) => {
        e.preventDefault();
        const { name, ...meta } = values(e.currentTarget);
        run("space", { id: s?.id, name, kind, meta }, (v) => {
          localStorage.space = v.id;
          go("Overview");
        });
      }}
    >
      <div className="kicker">{s ? "Settings" : "Workspace setup"}</div>
      <h2>{s ? "Your organization" : "Who are you recruiting for?"}</h2>
      <div className="actions">
        {kinds.map((x) => (
          <button
            key={x}
            type="button"
            className={x === kind ? "cta" : "outline"}
            onClick={() => set(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <Input k="name" label="Workspace name" required value={s?.name} />
      <Input
        k="description"
        label="Description"
        type="area"
        value={m.description}
      />
      <div className="fields">
        <Input k="manager" label="Manager" value={m.manager} />
        <Input k="logo" type="url" label="Logo URL · HTTPS" value={m.logo} />
        <Input
          k="color"
          label="Brand color"
          type="color"
          value={m.color || "#245343"}
        />
        <Input
          k="preferences"
          label="Recruitment preferences"
          value={m.preferences}
        />
      </div>
      <Input
        k="divisions"
        label={
          kind === "Company"
            ? "Default positions"
            : "Divisions · comma separated"
        }
        value={m.divisions}
        hint={
          kind === "Company" ? "Designer, Engineer" : "Research, Design, Events"
        }
      />
      <button className="cta">
        {s ? "Save changes" : "Create workspace"} <ArrowUpRight />
      </button>
    </form>
  );
}
const types = [
  "Short text",
  "Long text",
  "Email",
  "Phone",
  "Dropdown",
  "Multiple choice",
  "Checkbox",
  "File",
  "Date",
  "Professional link",
  "Division",
  "Availability",
  "Motivation",
  "Custom question",
];
const choice = (type: string) =>
  ["Multiple choice", "Division", "Dropdown"].includes(type);
function Question({ f, i, p = {} }: { f: Field; i: number; p?: Dict }) {
  const k = "q" + i,
    v = p.answers?.[f.label],
    props = { name: k, required: f.required };
  if (f.type === "Checkbox")
    return (
      <label>
        <input
          type="checkbox"
          {...props}
          defaultChecked={v === "yes"}
          value="yes"
        />
        {f.label}
      </label>
    );
  if (f.type === "Multiple choice")
    return (
      <fieldset>
        <legend>{f.label}</legend>
        {split(f.options).map((x) => (
          <label key={x}>
            <input type="radio" {...props} defaultChecked={v === x} value={x} />
            {x}
          </label>
        ))}
      </fieldset>
    );
  return (
    <Input
      k={k}
      label={f.label + (f.type === "File" ? " · PDF" : "")}
      required={f.required && !p.files?.includes("Field " + f.label)}
      type={
        (
          {
            Email: "email",
            Phone: "tel",
            "Long text": "area",
            Motivation: "area",
            "Professional link": "url",
            File: "file",
            Date: "date",
          } as Dict
        )[f.type]
      }
      options={choice(f.type) ? ["", ...split(f.options)] : undefined}
      value={v}
    />
  );
}
export function Builder({ s, j, run }: { s: Space; j?: Job; run: Run }) {
  const org = s.kind !== "Company",
    o: Dict = j?.spec || {},
    [fields, set] = useState<Field[]>(o.fields || []),
    drag = useRef(0),
    form = useRef<HTMLFormElement>(null),
    [preview, view] = useState<Job>();
  const update = (i: number, change: Partial<Field>) =>
    set(fields.map((f, n) => (n === i ? { ...f, ...change } : f)));
  function move(i: number, n: number) {
    const a = [...fields];
    a.splice(n, 0, ...a.splice(i, 1));
    set(a);
  }
  function data() {
    const { title, ...spec } = values(form.current!);
    return { id: j?.id, space: s.id, title, spec: { ...spec, fields } };
  }
  return (
    <>
      <form
        hidden={!!preview}
        ref={form}
        onSubmit={(e) => {
          e.preventDefault();
          const status =
            (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ||
            "Draft";
          if (
            fields.some(
              (f) =>
                !f.label.trim() || (choice(f.type) && !split(f.options).length),
            )
          )
            return msg("Complete all questions and choices.");
          run("campaign", { ...data(), status }, "Recruitment");
        }}
      >
        <div className="kicker">{s.name}</div>
        <h2>{j ? "Edit campaign" : "New campaign"}</h2>
        <Input k="title" label="Campaign title" required value={j?.title} />
        <div className="fields">
          <Input
            k="template"
            label="Page design"
            options={templates}
            value={o.template || templates[Math.min(3, kinds.indexOf(s.kind))]}
          />
          <Input
            k="cover"
            type="url"
            label="Cover image · HTTPS URL"
            value={o.cover}
          />
        </div>
        {["about", "requirements", "timeline", "contact", "faq"].map((x) => (
          <Input
            key={x}
            k={x}
            type={x === "contact" ? "text" : "area"}
            value={o[x]}
          />
        ))}
        <div className="fields">
          <Input k="open" label="Opens" type="date" value={o.open} />
          <Input k="deadline" type="date" value={o.deadline} />
        </div>
        <Input
          k="positions"
          label={(org ? "Divisions" : "Positions") + " · comma separated"}
          value={o.positions || s.meta.divisions}
          required
        />
        <Input
          k="stages"
          label="Review stages · comma separated"
          value={
            o.stages ||
            "Received, Under review, Interview scheduled, Final review, Decision recorded"
          }
          required
        />
        <h3>Application questions</h3>
        <p>
          Name and {org ? "division" : "position"} are included. Professional
          evidence is optional.
        </p>
        {fields.map((f, i) => (
          <div
            key={i}
            className="question paper"
            draggable
            onDragStart={() => (drag.current = i)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => move(drag.current, i)}
          >
            <div className="actions">
              <GripVertical /> {i + 1}
              <select
                aria-label="Question type"
                value={f.type}
                onChange={(e) => update(i, { type: e.target.value })}
              >
                {types.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
              <button
                type="button"
                aria-label="Move up"
                disabled={!i}
                onClick={() => move(i, i - 1)}
              >
                <ArrowUp />
              </button>
              <button
                type="button"
                aria-label="Move down"
                disabled={i === fields.length - 1}
                onClick={() => move(i, i + 1)}
              >
                <ArrowDown />
              </button>
              <button
                type="button"
                aria-label="Remove"
                onClick={() => set(fields.filter((_, n) => i !== n))}
              >
                <Trash2 />
              </button>
            </div>
            <input
              aria-label="Question"
              placeholder="Question"
              required
              value={f.label}
              onChange={(e) => update(i, { label: e.target.value })}
            />
            {choice(f.type) && (
              <input
                placeholder="Choices, comma separated"
                required
                value={f.options || ""}
                onChange={(e) => update(i, { options: e.target.value })}
              />
            )}
            <label>
              <input
                type="checkbox"
                checked={f.required}
                onChange={() => update(i, { required: !f.required })}
              />
              Required
            </label>
          </div>
        ))}
        <button
          type="button"
          onClick={() =>
            set([...fields, { label: "", type: "Short text", required: false }])
          }
        >
          <Plus />
          Add question
        </button>
        <div className="actions line">
          <button type="button" onClick={() => view(data() as unknown as Job)}>
            Preview
          </button>
          {["Draft", "Published", "Closed", "Archived"].map((x, i) => (
            <button className={i === 1 ? "cta" : "outline"} key={x} value={x}>
              {["Save draft", "Publish", "Close campaign", "Archive"][i]}
            </button>
          ))}
        </div>
      </form>
      {preview && (
        <>
          <button onClick={() => view(undefined)}>← Back to editor</button>
          <PublicPage j={preview} s={s} preview />
          {fields.map((f, i) => (
            <Question key={i} f={f} i={i} />
          ))}
        </>
      )}
    </>
  );
}
export function PublicPage({
  j,
  s,
  preview = false,
}: {
  j: Job;
  s: Space;
  preview?: boolean;
}) {
  const o = j.spec;
  return (
    <section
      className={"public design" + templates.indexOf(o.template)}
      style={{ "--brand": s.meta.color } as React.CSSProperties}
    >
      <div className="banner">
        {o.cover && <img alt="" src={o.cover} referrerPolicy="no-referrer" />}
        {s.meta.logo && (
          <img
            className="logo"
            src={s.meta.logo}
            alt=""
            referrerPolicy="no-referrer"
          />
        )}
        <b>{s.name}</b>
        <h1>{j.title || "Untitled"}</h1>
        <span>
          {o.open || "Open"} — {o.deadline || "Rolling deadline"}
        </span>
      </div>
      <div className="narrow">
        <p>{s.meta.description}</p>
        <h3>{o.positions}</h3>
        <p className="preserve">{o.about}</p>
        {["requirements", "timeline", "faq", "contact"].map(
          (k) =>
            o[k] && (
              <div className="line" key={k}>
                <b>{k.toUpperCase()}</b>
                <p className="preserve">{o[k]}</p>
              </div>
            ),
        )}
        {preview ? (
          <h3>Custom questions</h3>
        ) : j.status === "Published" ? (
          <button className="cta" onClick={() => go("apply/" + j.slug)}>
            Apply Now <ArrowUpRight />
          </button>
        ) : (
          <b>{j.status}</b>
        )}
      </div>
    </section>
  );
}
export function Apply({
  user,
  j,
  s,
  e,
  run,
}: {
  user: Dict;
  j: Job;
  s: Space;
  e?: Entry;
  run: Run;
}) {
  const p = e?.payload || { name: user.name, ...user.profile };
  return (
    <form
      className="narrow"
      onSubmit={(ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        fd.set("id", String(j.id));
        const draft =
          (ev.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
          "draft";
        if (draft) fd.delete("consent");
        run("apply", fd, "portal", draft ? "Draft saved" : "Application saved");
      }}
    >
      <div className="kicker">{s.name}</div>
      <h2>{j.title}</h2>
      <Input
        k="position"
        label={s.kind === "Company" ? "Position" : "Division"}
        options={split(j.spec.positions)}
        required
        value={p.position}
      />
      {j.spec.fields?.map((f, i) => (
        <Question key={i} f={f} i={i} p={p} />
      ))}
      <h3>Professional profile</h3>
      <p>Only your name is required here. Share relevant information only.</p>
      <Profile p={p} />
      <div className="fields">
        {["CV", "Certificate"].map((k) => (
          <Input key={k} k={k} type="file" label={k + " · PDF up to 1.5 MB"} />
        ))}
      </div>
      {p.files?.map((x: string) => (
        <label key={x}>
          <input type="checkbox" name="remove[]" value={x} />
          Remove {x}
        </label>
      ))}
      <label>
        <input
          type="checkbox"
          name="consent"
          required
          defaultChecked={!!e?.consent}
        />
        I agree to share this form and its attachments with {s.name} for
        recruitment. I can withdraw through the portal.
      </label>
      <label>
        <input type="checkbox" name="export" defaultChecked={p.export} />
        Allow a professional PDF report.
      </label>
      {!user.demo && (
        <label>
          <input type="checkbox" name="ai" defaultChecked={p.ai} />
          Allow OpenAI to process my professional fields and CV text for a
          source-based summary and interview prompts.
        </label>
      )}
      <div className="actions">
        {!e?.consent && (
          <button formNoValidate value="draft">
            Save draft
          </button>
        )}
        <button className="cta">
          {e?.consent ? "Update application" : "Submit application"}
        </button>
      </div>
    </form>
  );
}
