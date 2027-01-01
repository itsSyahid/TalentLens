import React, { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  FileText,
  GitBranch,
  BriefcaseBusiness,
  PanelsTopLeft,
  CirclePlay,
  Users,
  Building2,
  Globe2,
  ScanEye,
  ShieldCheck,
} from "lucide-react";
import { go } from "./base";
export function Illustration() {
  const [i, set] = useState(0);
  return (
    <figure className="art">
      <svg
        viewBox="0 0 580 550"
        role="img"
        aria-label="Illustration of a designer surrounded by work samples"
      >
        <defs>
          <clipPath id="disc">
            <circle cx="287" cy="265" r="205" />
          </clipPath>
          <pattern
            id="stripes"
            patternUnits="userSpaceOnUse"
            width="6"
            height="6"
            patternTransform="rotate(34)"
          >
            <path d="M0 0V6" stroke="#fff3da" opacity=".24" />
          </pattern>
        </defs>
        <circle
          cx="287"
          cy="265"
          r="219"
          stroke="currentColor"
          strokeDasharray="2 6"
          fill="none"
          opacity=".4"
        />
        <g clipPath="url(#disc)">
          <circle fill="#e7af7c" cx="287" cy="265" r="205" />
          <path d="M20 200Q325 202 480 3V500H20" fill="#cf7142" />
          <path d="M50 90H510V500H50" fill="url(#stripes)" />
          <g fill="#202421">
            <circle cx="354" cy="134" r="60" />
            <circle cx="295" cy="203" r="100" />
            <path d="M338 122Q438 178 394 253T473 404L270 466 316 215Z" />
          </g>
          <path
            fill="#f6c397"
            d="M210 181Q238 120 310 168L328 233Q308 317 360 348L273 414 214 357Q252 341 249 306L215 307Q199 307 200 275L194 262 198 249 180 242 205 209Z"
          />
          <path fill="#aa5032" d="M249 306Q279 299 298 273L242 335Z" />
          <path
            fill="#202421"
            d="M197 197Q200 108 298 131L359 215 296 238Q275 224 258 165Q228 191 197 197"
          />
          <path
            fill="none"
            stroke="#202421"
            strokeWidth="3"
            d="M210 207q12 -8 28 -1M206 218l18 2M214 218v7M196 263l21 -1"
          />
          <circle cx="300" cy="231" r="17" fill="#f6c397" />
          <path
            fill="none"
            stroke="#ad5937"
            strokeWidth="3"
            d="M294 237q3 -21 14 -10"
          />
          <g fill="none" stroke="#ffdf94" strokeWidth="4">
            <ellipse cx="301" cy="263" rx="12" ry="23" />
          </g>
          <path
            fill="#f7f5ef"
            d="M213 341L257 361 325 327 378 420 223 518 172 380Z"
          />
          <path
            fill="#163d32"
            d="M87 506Q114 360 219 340L249 469 305 362 338 316Q455 331 472 483Z"
          />
          <path
            fill="#316853"
            d="M240 473L300 342 335 310 376 361 326 371 352 392Z M241 479L186 403 195 381 163 384 216 322Z"
          />
          <g stroke="#f2dfba" fill="none" opacity=".55">
            <path d="M250 451L308 348 333 319M202 151Q270 76 346 138M288 149Q318 196 374 189M122 435Q132 385 181 373M376 382L402 467" />
          </g>
        </g>
        <path
          stroke="#245343"
          strokeWidth="1.2"
          d="M135 441Q-15 419 102 320 M413 129Q622 99 455 298"
          fill="none"
        />
        <path fill="#f9eed1" d="M155 154l6 24 24 7-24 6-6 25-6-25-24-6 24-7z" />
        <circle cx="476" cy="286" r="6" fill="#245343" />
      </svg>
      {[FileText, GitBranch, PanelsTopLeft, BriefcaseBusiness].map(
        (Icon, n) => (
          <button
            key={n}
            className={"tag t" + n + (i === n ? " selected" : "")}
            onClick={() => set(n)}
          >
            <Icon />
            {["CV.pdf", "GitHub", "Portfolio", "Experience"][n]}
          </button>
        ),
      )}
      <figcaption>
        <div className="initial">NP</div>
        <div>
          <strong>Nara Putri</strong>
          <small>
            {
              [
                "Informatics · Class of 2024",
                "Orbit · TypeScript, CSS",
                "Orbit · Shared workspace",
                "Campus technology club",
              ][i]
            }
          </small>
        </div>
        <ArrowUpRight />
      </figcaption>
      <small className="stamp">SAMPLE PROFILE　/　0{i + 1}</small>
    </figure>
  );
}
export function Landing({
  start,
  demo,
}: {
  start: () => void;
  demo: () => void;
}) {
  return (
    <>
      <div className="cover">
        <div>
          <div className="kicker">
            <i /> Beyond the CV.
          </div>
          <h1>
            Get to know
            <br />
            the <em>work,</em>
            <br />
            not just the CV.
          </h1>
          <p>
            Discover the person behind the application. Bring professional
            experiences, projects, skills, and supporting evidence together in
            one thoughtful recruitment workspace.
          </p>
          <div className="actions">
            <button className="cta" onClick={start}>
              Get Started <ArrowUpRight />
            </button>
            <button onClick={demo}>
              <CirclePlay />
              Explore Live Demo
            </button>
          </div>
        </div>
        <Illustration />
      </div>
      <section className="strip" id="solutions">
        <small>Built for teams of every kind</small>
        <span>
          <Building2 />
          Companies
        </span>
        <span>
          <Users />
          Student organizations
        </span>
        <span>
          <Globe2 />
          Communities
        </span>
      </section>
      <section id="product" className="story">
        <div>
          <div className="kicker">01 / Candidate intelligence</div>
          <h2>Follow the evidence.</h2>
          <p>
            Open a skill to see where it appears in a project. Compare the
            original source with a concise, optional AI summary.
          </p>
          <button onClick={demo}>
            Try the workspace <ArrowRight />
          </button>
        </div>
        <div className="paper">
          <ScanEye />
          <h3>Skill evidence map</h3>
          {["React", "TypeScript"].map((x) => (
            <details key={x}>
              <summary>{x}　→　Orbit</summary>Candidate-provided example ·
              Shared team dashboard in {x}.
            </details>
          ))}
          <small>Interactive example · simulated information</small>
        </div>
      </section>
      <section id="process" className="story">
        <div>
          <div className="kicker">02 / How it works</div>
          <h2>From an open call to a conversation.</h2>
        </div>
        <div>
          {[
            "Build your campaign with a custom form and share its link.",
            "Let applicants choose the work they share.",
            "Review sources together, then schedule interviews.",
          ].map((x, i) => (
            <p className="line" key={i}>
              0{i + 1}　{x}
            </p>
          ))}
        </div>
      </section>
      <section id="privacy" className="forest">
        <ShieldCheck />
        <h2>People control their data.</h2>
        <p>
          Applicants can correct or withdraw submissions. OpenAI processing and
          report exports require separate permission. Hiring decisions stay with
          your team.
        </p>
        <button onClick={() => go("about")}>
          About TalentLens <ArrowRight />
        </button>
      </section>
      <section className="story">
        <h2>Common questions</h2>
        <div>
          {[
            [
              "Does everyone need a CV?",
              "No. Campus groups can ask about interests and availability instead.",
            ],
            [
              "Can I try both workflows?",
              "Explore the two isolated demos. Sign out to switch scenarios.",
            ],
            [
              "Do you rank candidates?",
              "No. People review the sources and record each stage manually.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <button className="cta" onClick={start}>
            Get Started <ArrowUpRight />
          </button>
        </div>
      </section>
    </>
  );
}
export function About() {
  return (
    <div className="narrow">
      <div className="kicker">About TalentLens</div>
      <h1>Connecting People with Opportunities.</h1>
      <p>
        Syahid Abdurrahman created TalentLens to bring scattered professional
        evidence into a single, readable recruitment process for companies and
        student communities.
      </p>
      <h3>How it works</h3>
      <p>
        React and TypeScript present a shared editorial workspace. Laravel and
        Sanctum guard private submissions. GitHub supplies public project data
        on request. Optional AI selects excerpts from approved source material.
      </p>
      <p>
        Links are not proof of identity. Neither skills nor people receive a
        score. Withdraw a submission in the candidate portal to delete it.
        Copies already exported are outside the portal.
      </p>
    </div>
  );
}
