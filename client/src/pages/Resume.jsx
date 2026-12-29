import { ArrowLeft, Download, Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { usePortfolio } from "../context/PortfolioContext";

export default function Resume() {
  const { portfolio, experience, education, skills, projects } = usePortfolio();
  return <main className="resume-page">
    <div className="resume-toolbar"><Link to="/"><ArrowLeft size={16} /> Portfolio</Link><button className="button button-primary" onClick={() => window.print()}><Download size={15} /> Save as PDF</button></div>
    <article className="resume-sheet">
      <header className="resume-header"><div><h1>{portfolio.name}</h1><p>{portfolio.role}</p></div><div className="resume-contact"><span>{portfolio.location}</span><a href={`mailto:${portfolio.email}`}><Mail size={13} />{portfolio.email}</a>{portfolio.phone && <a href={`tel:${portfolio.phone}`}><Phone size={13} />{portfolio.phone}</a>}{portfolio.linkedinUrl && <a href={portfolio.linkedinUrl} target="_blank" rel="noreferrer">{portfolio.linkedinUrl}</a>}</div></header>
      <section><h2>Profile</h2><p>{portfolio.bio}</p></section>
      <section><h2>Experience</h2>{experience.map((item) => <div className="resume-entry" key={item._id || item.title}><div><strong>{item.title}</strong><span>{item.period}</span></div><h3>{item.company}</h3><p>{item.description}</p>{item.achievements?.length > 0 && <ul>{item.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul>}</div>)}</section>
      <section><h2>Education</h2>{education.map((item) => <div className="resume-entry" key={item._id || item.title}><div><strong>{item.title}</strong><span>{item.period}</span></div><h3>{item.institution.split(" · ").map((institution, index) => <span key={institution}>{index > 0 && <br />}{institution}</span>)}</h3><p>{item.description}</p></div>)}</section>
      <section><h2>Technical skills</h2><p>{skills.map((skill) => skill.name).join(" · ")}</p></section>
      <section><h2>Selected projects</h2>{projects.filter((project) => project.featured !== false).slice(0, 4).map((project) => <div className="resume-entry" key={project._id || project.title}><div><strong>{project.title}</strong><span>{project.category}</span></div><p>{project.description}</p>{project.highlights?.length > 0 && <ul>{project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>}<small>{(project.technologies || []).join(" · ")}</small></div>)}</section>
      <footer>{portfolio.name} · Software Developer</footer>
    </article>
  </main>;
}
