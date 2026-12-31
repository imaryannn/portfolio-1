import { useEffect, useState } from "react";
import Reveal from "./Reveal";
import { FALLBACK_PROJECTS, FEATURED_PROJECTS, CLIENT_PROJECTS, KINDS } from "../data";
import { fetchProjects } from "../api";

const normalizeName = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
const normalizeLink = (link) => link.replace(/\/$/, "");

export default function Projects() {
  const [projects, setProjects] = useState(FALLBACK_PROJECTS);

  useEffect(() => {
    fetchProjects()
      .then((data) => {
        if (!data.length) return;
        const mapped = data.filter((p) =>
          !CLIENT_PROJECTS.some((client) =>
            normalizeName(client.name) === normalizeName(p.name || "") ||
            normalizeLink(client.link) === normalizeLink(p.link || "")
          )
        ).map((p) => {
          const fallback = FALLBACK_PROJECTS.find((f) =>
            normalizeName(f.name) === normalizeName(p.name)
          );
          return {
            name: p.name,
            category: p.category,
            kind: KINDS.has((p.name || "").toLowerCase()) ? p.name.toLowerCase() : fallback?.kind || "orian",
            desc: p.description || fallback?.desc || "",
            stack: Array.isArray(p.techStack) && p.techStack.length ? p.techStack : fallback?.stack || [],
            link: p.link || fallback?.link || "#",
            ratio: fallback?.ratio || "4 / 3",
          };
        });
        const missingFeatured = FEATURED_PROJECTS.filter((featured) =>
          !mapped.some((project) =>
            normalizeLink(project.link) === normalizeLink(featured.link) ||
            normalizeName(project.name) === normalizeName(featured.name)
          )
        );
        setProjects([...missingFeatured, ...mapped]);
      })
      .catch(() => {});
  }, []);

  return (
    <section id="projects" className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <Reveal>
          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: "24px",
              flexWrap: "wrap",
              marginBottom: "clamp(48px, 7vw, 96px)",
            }}
          >
            <div>
              <p className="label-mono" style={{ marginBottom: 20 }}>( 02 ) — Selected work</p>
              <h2 className="display" style={{ fontSize: "clamp(3rem, 9vw, 9rem)" }}>
                Projects
              </h2>
            </div>
            <p className="label-mono" style={{ paddingBottom: 8 }}>
              ( {String(projects.length).padStart(2, "0")} ) shipped &amp; live
            </p>
          </div>
        </Reveal>
      </div>

      <div className="container">
        {projects.map((p, i) => (
          <article className="project-row" key={p.name}>
            <Reveal delay={0.05}>
              <div className="project-row__head">
                <span className="project-row__index">( {String(i + 1).padStart(2, "0")} )</span>
                <p className="label-mono" style={{ color: "rgba(17,17,17,0.55)" }}>
                  {p.category}
                </p>
              </div>

              <h3 className="project-title" style={{ transition: "transform 0.5s cubic-bezier(0.22,1,0.36,1)" }}>
                {p.name}
              </h3>

              <div className="project-row__meta">
                <div className="project-row__desc">
                  <p className="body-text" style={{ maxWidth: "52ch" }}>
                    {p.desc}
                  </p>
                  <a
                    className="project-link"
                    href={p.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor
                    data-cursor-label="OPEN"
                  >
                    View project <span aria-hidden="true">→</span>
                  </a>
                </div>
                <div className="project-row__tags">
                  {p.stack.map((s) => (
                    <span className="project-tag" key={s}>
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
          </article>
        ))}
      </div>

      <div className="container open-source" id="open-source" aria-labelledby="open-source-title">
        <Reveal>
          <div className="open-source__heading">
            <div>
              <p className="label-mono" style={{ marginBottom: 16 }}>Alongside selected work</p>
              <h2 id="open-source-title" className="display">Open source</h2>
            </div>
            <p className="label-mono">Contributions upstream</p>
          </div>
        </Reveal>
        <article className="project-row open-source__row">
          <Reveal delay={0.05}>
            <div className="project-row__head">
              <span className="open-source__status">Merged upstream</span>
              <p className="label-mono" style={{ color: "rgba(17,17,17,0.55)" }}>
                Dec 2026 · Sentry JavaScript SDK
              </p>
            </div>
            <h3 className="project-title">Sentry</h3>
            <div className="project-row__meta">
              <div className="project-row__desc">
                <p className="body-text" style={{ maxWidth: "58ch" }}>
                  Contributed Nitro scheduled-task monitoring to Sentry's JavaScript SDK,
                  adding opt-in Crons check-ins and Nuxt task error capture. My original
                  pull request was adopted by maintainers and merged upstream, with
                  co-author credit preserved.
                </p>
                <div className="open-source__links">
                  <a className="project-link" href="https://github.com/getsentry/sentry-javascript/pull/28030"
                    target="_blank" rel="noopener noreferrer" data-cursor data-cursor-label="OPEN">
                    Merged PR <span aria-hidden="true">↗</span>
                  </a>
                  <a className="open-source__proof" href="https://github.com/getsentry/sentry-javascript/commit/fe0739a84adbfd147bcf73f568e06e41e600b189"
                    target="_blank" rel="noopener noreferrer" data-cursor data-cursor-label="OPEN">
                    Co-authored commit <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
              <div className="project-row__tags">
                {["TypeScript", "Nitro", "Nuxt", "Sentry Crons"].map((tag) => (
                  <span className="project-tag" key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          </Reveal>
        </article>
        <article className="project-row open-source__row">
          <Reveal delay={0.05}>
            <div className="project-row__head">
              <span className="open-source__status">2 PRs merged</span>
              <p className="label-mono" style={{ color: "rgba(17,17,17,0.55)" }}>
                Dec 2026 · Avenx.js
              </p>
            </div>
            <h3 className="project-title">Avenx.js</h3>
            <div className="project-row__meta">
              <div className="project-row__desc">
                <p className="body-text" style={{ maxWidth: "58ch" }}>
                  Added compiler warnings for unknown validation rules, with precise
                  diagnostics and rule suggestions. Also stabilised the stylesheet-swap
                  end-to-end test across Chromium, Firefox and WebKit without weakening
                  assertions or increasing timeouts. Both contributions were merged.
                </p>
                <div className="open-source__links">
                  <a className="project-link" href="https://github.com/Avenx-JS/avenx-js/pull/2490"
                    target="_blank" rel="noopener noreferrer" data-cursor data-cursor-label="OPEN">
                    Validation PR <span aria-hidden="true">↗</span>
                  </a>
                  <a className="open-source__proof" href="https://github.com/Avenx-JS/avenx-js/pull/2550"
                    target="_blank" rel="noopener noreferrer" data-cursor data-cursor-label="OPEN">
                    CSS-swap PR <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
              <div className="project-row__tags">
                {["JavaScript", "Compiler", "Diagnostics", "Playwright"].map((tag) => (
                  <span className="project-tag" key={tag}>{tag}</span>
                ))}
              </div>
            </div>
          </Reveal>
        </article>
      </div>

      <div className="container" style={{ marginTop: "clamp(48px, 6vw, 88px)" }}>
        <Reveal>
          <a
            href="https://github.com/imaryannn"
            target="_blank"
            rel="noopener noreferrer"
            data-cursor
            className="cta-github"
          >
            <span className="label-mono label-mono--lg">More experiments on GitHub</span>
            <span aria-hidden="true" style={{ fontSize: 22 }}>↗</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
