import Reveal from "./Reveal";
import { CLIENT_PROJECTS } from "../data";

export default function ClientProjects() {
  return (
    <section id="client-work" className="section client-work" aria-labelledby="client-work-title" style={{ paddingTop: 0 }}>
      <div className="container">
        <Reveal>
          <div className="open-source__heading">
            <div>
              <p className="label-mono" style={{ marginBottom: 20 }}>Real-world delivery</p>
              <h2 id="client-work-title" className="display" style={{ fontSize: "clamp(3rem, 9vw, 9rem)" }}>Client work</h2>
            </div>
            <p className="label-mono">( {String(CLIENT_PROJECTS.length).padStart(2, "0")} ) delivered &amp; live</p>
          </div>
        </Reveal>
        {CLIENT_PROJECTS.map((project) => (
          <article className="project-row client-work__row" key={project.name}>
            <Reveal delay={0.05}>
              <div className="project-row__head">
                <span className="open-source__status">Live client website</span>
                <p className="label-mono" style={{ color: "rgba(17,17,17,0.55)" }}>{project.category}</p>
              </div>
              <h3 className="project-title">{project.name}</h3>
              <div className="project-row__meta">
                <div className="project-row__desc">
                  <p className="body-text" style={{ maxWidth: "58ch" }}>{project.desc}</p>
                  <a className="project-link" href={project.link} target="_blank" rel="noopener noreferrer" data-cursor data-cursor-label="OPEN">
                    Visit website <span aria-hidden="true">↗</span>
                  </a>
                </div>
                <div className="project-row__tags">
                  {project.stack.map((tag) => <span className="project-tag" key={tag}>{tag}</span>)}
                </div>
              </div>
            </Reveal>
          </article>
        ))}
      </div>
    </section>
  );
}
