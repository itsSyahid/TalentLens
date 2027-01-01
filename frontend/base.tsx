import React, { useState } from "react";
export type Dict = Record<string, any>;
export type Field = {
  label: string;
  type: string;
  required: boolean;
  options?: string;
};
export type Job = {
  id: number;
  space_id: number;
  title: string;
  slug: string;
  status: string;
  spec: Dict & { fields: Field[]; positions: string; stages: string };
};
export type Space = {
  id: number;
  name: string;
  role: string;
  kind: string;
  meta: Dict;
  members?: Dict[];
  news?: Dict[];
  demo: boolean;
};
export type Entry = {
  id: number;
  campaign_id: number;
  stage: string;
  payload: Dict;
  consent: string;
  mine: boolean;
  updated_at: string;
  events: Dict[];
  meeting?: Dict;
};
export type Data = {
  user?: Dict;
  spaces: Space[];
  jobs: Job[];
  entries: Entry[];
  admin?: Dict;
  ai: boolean;
};
export const split = (s = "") =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
export const values = (f: HTMLFormElement) =>
  Object.fromEntries(new FormData(f)) as Dict;
export const categories = [
  "Overview",
  "Education",
  "Work",
  "Organization",
  "Skills",
  "Projects",
  "Certificates",
  "Achievements",
];
export const sources = [
  "LinkedIn",
  "Portfolio",
  "Instagram",
  "Verification",
  "Photo",
];
export const templates = [
  "Corporate Editorial",
  "Campus Creative",
  "Community Modern",
  "Event Contemporary",
];
export const go = (s: string) => {
  location.hash = s;
  window.scrollTo(0, 0);
};
export const msg = (text: string) =>
  window.dispatchEvent(new CustomEvent("messageTL", { detail: text }));
export function copy(s: string) {
  navigator.clipboard
    .writeText(s)
    .then(() => msg("Copied"))
    .catch(() => msg("Could not access clipboard"));
}
export async function request(path: string, body?: Dict | FormData) {
  const file = body instanceof FormData;
  const token = decodeURIComponent(
    document.cookie
      .split("; ")
      .find((x) => x.startsWith("XSRF-TOKEN="))
      ?.slice(11) || "",
  );
  const res = await fetch(path, {
    method: body ? "POST" : "GET",
    headers: {
      Accept: "application/json",
      "X-XSRF-TOKEN": token,
      ...(!file && body ? { "Content-Type": "application/json" } : {}),
    },
    body: file ? body : JSON.stringify(body),
  });
  if (!res.ok)
    throw Error(
      (await res.json().catch(() => null))?.message ||
        "Please check your connection and try again.",
    );
  if (path === "/desk/download") {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await res.blob());
    a.download = "evidence.pdf";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    return {};
  }
  return res.json();
}
export type Run = (
  action: string,
  body?: Dict | FormData,
  next?: string | ((result: Dict) => void),
  notice?: string,
) => Promise<void>;
export function Input({
  k,
  label,
  value,
  type = "text",
  required = false,
  options,
  hint,
}: {
  k: string;
  label?: string;
  value?: any;
  type?: string;
  required?: boolean;
  options?: string[];
  hint?: string;
}) {
  const props = {
    name: k,
    required,
    defaultValue: value ?? "",
    placeholder: hint,
  };
  return (
    <label>
      {label || k}
      {required ? " *" : ""}
      {options ? (
        <select {...props}>
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea {...props} />
      ) : (
        <input
          {...props}
          type={type}
          accept={type === "file" ? "application/pdf" : undefined}
          minLength={type === "password" ? 10 : undefined}
        />
      )}
    </label>
  );
}
export function Profile({ p }: { p: Dict }) {
  return (
    <>
      <Input k="name" label="Full name" value={p.name} required />
      <div className="fields">
        {categories.map((k) => (
          <Input
            key={k}
            k={k}
            type="area"
            value={p[k]}
            hint={
              k === "Projects"
                ? "Year · Name | Skills | Contribution | https://demo…"
                : k === "Skills"
                  ? "Comma separated"
                  : "Year · Experience, one per line"
            }
          />
        ))}
        {sources.map((k) => (
          <Input key={k} k={k} type="url" value={p[k]} hint="https://…" />
        ))}
        <Input
          k="github"
          label="Featured GitHub project"
          hint="owner/repository"
          value={p.github === "demo" ? "" : p.github}
        />
      </div>
      <small>
        Professional links only. GitHub allows public repository analysis on
        request. Profiles and links are self-reported.
      </small>
    </>
  );
}
export function Search({ set }: { set: (s: string) => void }) {
  return (
    <input
      type="search"
      placeholder="Search by name…"
      aria-label="Search by name"
      onChange={(e) => set(e.target.value)}
    />
  );
}
export function ShowText({ children }: { children: string }) {
  const [full, toggle] = useState(false);
  return (
    <p className="preserve">
      {full ? children : children.slice(0, 350)}
      {children.length > 350 && (
        <button onClick={() => toggle(!full)}>
          {full ? "Less" : "Read more"}
        </button>
      )}
    </p>
  );
}
