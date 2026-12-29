import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Bike, ChevronLeft, ChevronRight, Code2, Database, Download, Github, Linkedin, Mail, Menu, Moon, PanelsTopLeft, Phone, Route, Send, ShieldCheck, Sun, X } from "lucide-react";
import { usePortfolio } from "../context/PortfolioContext";

const links = ["Home", "About", "Services", "Skills", "Projects", "Experience", "Contact"];
const reveal = (reduce) => reduce ? {} : { initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.18 }, transition: { duration: 0.55, ease: "easeOut" } };
const fallbackImage = "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80";
const skillLogoFiles = {
  "react.js": "react.svg",
  javascript: "javascript.svg",
  html: "html5.svg",
  css: "css.svg",
  "tailwind css": "tailwindcss.svg",
  "node.js": "nodedotjs.svg",
  "express.js": "express.svg",
  java: "java.svg",
  "core java": "java.svg",
  mongodb: "mongodb.svg",
  mysql: "mysql.svg",
  prisma: "prisma.svg",
  postgresql: "postgresql.svg",
  git: "git.svg",
  github: "github.svg",
  "vs code": "vscode.svg",
  "visual studio code": "vscode.svg",
  "intellij idea": "intellijidea.svg"
};

function SectionHeading({ eyebrow, title, copy }) {
  const reduce = useReducedMotion();
  return <motion.div className="section-heading" {...reveal(reduce)}>
    <span className="eyebrow"><span className="eyebrow-dot" />{eyebrow}</span>
    <h2>{title}</h2>
    {copy && <p>{copy}</p>}
  </motion.div>;
}

function CountUp({ value, suffix = "", reduce, decimals = 0 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(reduce ? value : 0);
  useEffect(() => {
    if (reduce) { setDisplay(value); return undefined; }
    if (!inView) return undefined;
    setDisplay(0);
    const controls = animate(0, value, { duration: 0.8, ease: "easeOut", onUpdate: (current) => setDisplay(Number(current.toFixed(decimals))) });
    return () => controls.stop();
  }, [decimals, inView, reduce, value]);
  return <span ref={ref}>{display}{suffix}</span>;
}

function Navbar({ theme, setTheme, name, resumeUrl }) {
  const [open, setOpen] = useState(false);
  const initials = name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("");
  return <header className="site-header">
    <nav className="nav container" aria-label="Main navigation">
      <a className="brand" href="#home" aria-label={`${name}, home`}><span className="brand-mark">{initials}<span>.</span></span><span>{name.split(" ")[0]}<small> / developer</small></span></a>
      <div className={`nav-links ${open ? "nav-links-open" : ""}`}>
        {links.map((link) => <a key={link} href={`#${link.toLowerCase()}`} onClick={() => setOpen(false)}>{link}</a>)}
        <a className="nav-resume" href={resumeUrl || "/resume"} target="_blank" rel="noreferrer">Resume <Download size={14} /></a>
        <button className="theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}>{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>
      </div>
      <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X /> : <Menu />}</button>
    </nav>
  </header>;
}

function Hero({ portfolio, reduce }) {
  const roles = ["Software Developer", "MERN Stack Developer", "React.js Developer", "Java Developer"];
  const [roleIndex, setRoleIndex] = useState(0);
  useEffect(() => {
    if (reduce) return undefined;
    const timer = window.setInterval(() => setRoleIndex((index) => (index + 1) % roles.length), 2400);
    return () => window.clearInterval(timer);
  }, [reduce]);
  return <section className="hero container" id="home">
    <motion.div className="hero-copy" initial={reduce ? false : { opacity: 0, y: 24 }} animate={reduce ? {} : { opacity: 1, y: 0 }} transition={{ duration: .7 }}>
      <span className="availability"><i /> Open to software developer opportunities</span>
      <h1>Building digital<br />experiences with <span className="gradient-text">purpose.</span></h1>
      <div className="hero-role" aria-live="polite"><span className="role-caret" />{reduce ? roles[0] : roles[roleIndex]}</div>
      <p className="hero-intro">{portfolio.bio}</p>
      <div className="hero-actions">
        <a className="button button-primary" href="#projects">View my work <ArrowRight size={16} /></a>
        <a className="button button-outline" href={portfolio.resumeUrl || "/resume"} target="_blank" rel="noreferrer">Download CV <Download size={15} /></a>
      </div>
      <div className="hero-socials"><span>FIND ME ON</span>{portfolio.githubUrl && <a href={portfolio.githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={17} /></a>}{portfolio.linkedinUrl && <a href={portfolio.linkedinUrl} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17} /></a>}<a href={`mailto:${portfolio.email}`} aria-label="Email"><Mail size={17} /></a></div>
    </motion.div>
    <motion.div className="hero-visual" initial={reduce ? false : { opacity: 0, scale: .96 }} animate={reduce ? {} : { opacity: 1, scale: 1 }} transition={{ duration: .8, delay: .12 }}>
      <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
      <div className="hero-portrait-frame">
        {portfolio.profileImage ? <img className="hero-portrait" src={portfolio.profileImage} alt={`Photo of ${portfolio.name} working at a laptop`} /> : <div className="hero-portrait-fallback" aria-label={`${portfolio.name} initials`}>{portfolio.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</div>}
        <div className="hero-profile-role">{portfolio.role}</div>
      </div>
      <div className="floating-chip chip-react"><span>◈</span> React</div>
      <div className="floating-chip chip-node"><Code2 size={15} /> Node.js</div>
      <div className="visual-caption">DESIGN <span>+</span> ENGINEERING</div>
    </motion.div>
    <a className="scroll-hint" href="#about"><span>SCROLL TO EXPLORE</span><ArrowDown size={14} /></a>
  </section>;
}

function About({ portfolio, projects, skills, reduce }) {
  return <section className="section container" id="about">
    <div className="about-overview">
      <div className="about-stats">
        {[[Number(portfolio.yearsExperience) || 0, " yrs", "Experience", 1], [projects.length, "", "Projects", 0], [skills.length, "", "Skills", 0]].map(([value, suffix, label, decimals]) => <div className="about-stat" key={label}><strong><CountUp value={value} suffix={suffix} reduce={reduce} decimals={decimals} /></strong><span>{label}</span></div>)}
      </div>
      <motion.div className="about-copy" {...reveal(reduce)}>
        <span className="eyebrow"><span className="eyebrow-dot" /> ABOUT ME</span>
        <h2 className="about-title">Passionate about building<br /><span className="muted-title">digital experiences.</span></h2>
        <p className="lead-copy">{portfolio.bio}</p>
        <a className="button button-outline about-more-link" href="#more-details">More about me <ArrowRight size={15} /></a>
      </motion.div>
      <motion.div className="about-profile-card" {...reveal(reduce)}>
        <dl><div><dt>Name</dt><dd>{portfolio.name}</dd></div><div><dt>Email</dt><dd><a href={`mailto:${portfolio.email}`}>{portfolio.email}</a></dd></div><div><dt>Location</dt><dd>{portfolio.location}</dd></div><div><dt>Availability</dt><dd><span className="availability-dot" /> Open to opportunities</dd></div></dl>
        <a className="about-signature" href={`mailto:${portfolio.email}`} aria-label={`Email ${portfolio.name}`}>{portfolio.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</a>
      </motion.div>
    </div>
  </section>;
}

function Skills({ skills, reduce }) {
  return <section className="section section-surface" id="skills"><div className="container">
    <SectionHeading eyebrow="SKILLS & TECHNOLOGIES" title={<>Tech stack I <span className="muted-title">work with.</span></>} />
    <div className="skills-grid">{skills.map((skill, index) => {
      const logo = skillLogoFiles[skill.name.trim().toLowerCase()];
      const FallbackIcon = skill.category === "Database" ? Database : skill.category === "Tools" ? PanelsTopLeft : Code2;
      const lightLogo = logo === "express.svg" || logo === "github.svg" || logo === "prisma.svg";
      return <motion.article className="skill-tile" key={skill._id || skill.name} {...reveal(reduce)} transition={{ delay: index * .02 }}>
        <span className={`skill-logo-shell${lightLogo ? " skill-logo-light" : ""}`} aria-hidden="true">{logo ? <img src={`/images/skill-logos/${logo}`} alt="" loading="lazy" decoding="async" /> : <FallbackIcon size={22} />}</span>
        <strong>{skill.name}</strong><small>{skill.category}</small>
      </motion.article>;
    })}</div>
  </div></section>;
}

function Experience({ experience, education, reduce }) {
  const items = [...experience.map((item) => ({ ...item, type: "work", org: item.company })), ...education.map((item) => ({ ...item, type: "education", org: item.institution }))];
  return <section className="section container" id="experience">
    <SectionHeading eyebrow="THE JOURNEY SO FAR" title={<>Experience & <span className="muted-title">education.</span></>} copy="A few chapters that have shaped how I think, build, and work with people." />
    <div className="timeline">{items.map((item, index) => <motion.article className="timeline-item" key={`${item.type}-${item._id || index}`} {...reveal(reduce)}><div className="timeline-marker">{item.type === "work" ? "↗" : "✳"}</div><div className="timeline-content"><div className="timeline-meta"><span>{item.period}</span><span className="timeline-type">{item.type === "work" ? "EXPERIENCE" : "EDUCATION"}</span></div><h3>{item.title}</h3><h4>{item.type === "education" ? item.org.split(" · ").map((organization, organizationIndex) => <span key={organization}>{organizationIndex > 0 && <br />}{organization}</span>) : item.org}</h4><p>{item.description}</p>{item.achievements?.length > 0 && <ul className="timeline-achievements">{item.achievements.map((achievement) => <li key={achievement}>{achievement}</li>)}</ul>}{item.certifications?.length > 0 && <div className="certification-tags">{item.certifications.map((certification) => <span key={certification}>{certification}</span>)}</div>}</div></motion.article>)}</div>
  </section>;
}

function Projects({ projects, reduce }) {
  const { githubUrl } = usePortfolio();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const filters = ["All", "Full Stack", "Frontend", "Backend"];
  const shown = projects.filter((project) => (category === "All" || project.category === category) && `${project.title} ${project.description} ${(project.technologies || []).join(" ")} ${(project.highlights || []).join(" ")}`.toLowerCase().includes(query.toLowerCase()));
  return <section className="section section-surface" id="projects"><div className="container">
    <div className="projects-heading"><div><span className="eyebrow"><span className="eyebrow-dot" /> FEATURED WORK</span><h2>Selected projects</h2></div><button className="button button-outline project-view-all" onClick={() => setShowAll((value) => !value)}>{showAll ? "Show featured" : "View all projects"} <ArrowRight size={15} /></button></div>
    {showAll && <div className="project-toolbar"><div className="filter-tabs" role="group" aria-label="Filter projects">{filters.map((filter) => <button key={filter} className={category === filter ? "active" : ""} onClick={() => setCategory(filter)}>{filter}</button>)}</div><label className="project-search"><span className="sr-only">Search projects</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search projects" /></label></div>}
    <div className="projects-grid">{shown.slice(0, showAll ? shown.length : 3).map((project, index) => <motion.article className="project-card" key={project._id || project.title} {...reveal(reduce)} transition={{ delay: index * .07 }}>
      <button type="button" onClick={() => setSelectedProject(project)} className="project-image" aria-label={`View ${project.title} details`}><img src={project.image || fallbackImage} alt="" loading="lazy" /><span className="project-open"><ArrowUpRight size={19} /></span></button>
      <div className="project-info"><div className="project-title-line"><span className="project-category">{project.category || "Product"}</span>{project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" aria-label={`${project.title} source code`}><Github size={17} /></a>}</div><h3>{project.title}</h3><p>{project.description}</p><div className="tech-tags">{(project.technologies || []).map((tech) => <span key={tech}>{tech}</span>)}</div><button className="project-detail-link" onClick={() => setSelectedProject(project)}>View details <ArrowUpRight size={14} /></button></div>
    </motion.article>)}</div>
    {!shown.length && <p className="empty-state">No projects match that search. Try another term.</p>}
    {githubUrl && <div className="projects-cta"><a className="button button-outline" href={githubUrl} target="_blank" rel="noreferrer">More on GitHub <ArrowUpRight size={16} /></a></div>}
    {selectedProject && <div className="project-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedProject(null); }}><article className="project-modal" role="dialog" aria-modal="true" aria-labelledby="project-modal-title"><button className="icon-button project-modal-close" onClick={() => setSelectedProject(null)} aria-label="Close project details"><X size={18} /></button><img src={selectedProject.image || fallbackImage} alt="" /><span className="project-category">{selectedProject.category}</span><h3 id="project-modal-title">{selectedProject.title}</h3><p>{selectedProject.description}</p>{selectedProject.highlights?.length > 0 && <ul className="project-highlights">{selectedProject.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>}<div className="tech-tags">{(selectedProject.technologies || []).map((tech) => <span key={tech}>{tech}</span>)}</div><div className="project-modal-actions">{selectedProject.githubUrl && <a className="button button-outline" href={selectedProject.githubUrl} target="_blank" rel="noreferrer"><Github size={15} /> Source code</a>}{selectedProject.liveUrl && <a className="button button-primary" href={selectedProject.liveUrl} target="_blank" rel="noreferrer">Live project <ArrowUpRight size={15} /></a>}</div></article></div>}
  </div></section>;
}

function Services({ services, reduce }) {
  return <section className="section container" id="services">
    <SectionHeading eyebrow="HOW I CAN HELP" title={<>From first thought <span className="muted-title">to shipped.</span></>} copy="Whether you need a hands-on partner or a fresh perspective, I can help make your next idea real." />
    <div className="services-grid">{services.map((service, index) => <motion.article key={service._id || service.title} className="service-card" {...reveal(reduce)} transition={{ delay: index * .06 }}><div className="service-number">0{index + 1}</div><div className="service-icon">{index % 2 ? <Code2 /> : <PanelsTopLeft />}</div><h3>{service.title}</h3><p>{service.description}</p><ArrowUpRight className="service-arrow" size={17} /></motion.article>)}</div>
  </section>;
}

function Startup({ reduce }) {
  const highlights = [
    { icon: <Route />, title: "Shared rides", copy: "Create, discover, book, and manage rides heading in a similar direction." },
    { icon: <Bike />, title: "Carpool & bike pool", copy: "Support for car pooling, bike pooling, and short-distance journeys." },
    { icon: <ShieldCheck />, title: "Safety by design", copy: "Driver and passenger verification with Cashfree Secure ID for KYC." }
  ];
  return <section className="section startup-section" id="startup">
    <div className="container">
      <SectionHeading eyebrow="STARTUP & ENTREPRENEURSHIP" title={<>My Startup & <span className="muted-title">Business Ventures.</span></>} copy="Building practical technology for the way people move." />
      <div className="startup-grid">
        <motion.div className="startup-story" {...reveal(reduce)}>
          <div className="startup-product-brand">
            <span className="startup-logo-mark"><Route size={23} /></span>
            <span><small>FEATURED PRODUCT & BRAND</small><strong>Safe Safar</strong></span>
            <span className="startup-category">MOBILITY TECH</span>
          </div>
          <p className="startup-description">Safe Safar is a carpooling and ride-sharing platform that connects drivers and passengers travelling towards similar destinations. The goal is to make shared transportation more accessible, convenient, and reliable.</p>
          <div className="startup-identity">
            <div><span>BUSINESS VENTURE</span><strong>Anti Bikli Ventures</strong></div>
            <div><span>PRODUCT & BRAND</span><strong>Safe Safar</strong></div>
            <div><span>CATEGORY</span><strong>Mobility Technology · Carpooling · Ride Sharing</strong></div>
          </div>
          <div className="startup-stack"><span>TECHNOLOGY & INTEGRATIONS</span><div className="tech-tags">{["React.js", "Node.js", "Express.js", "MongoDB", "REST APIs", "Cashfree Secure ID"].map((item) => <span key={item}>{item}</span>)}</div></div>
          <a className="text-link" href="#projects">Explore Safe Safar in projects <ArrowRight size={15} /></a>
        </motion.div>
        <motion.div className="startup-preview" {...reveal(reduce)}>
          <img src="/images/safe-safar-concept.svg" alt="Safe Safar brand and illustrative mobile app screens for ride search and ride matches" loading="lazy" />
          <p><span className="preview-dot" /> Illustrative product concept · not a live-app screenshot</p>
        </motion.div>
      </div>
      <div className="startup-highlights">{highlights.map((item, index) => <motion.article className="startup-highlight" key={item.title} {...reveal(reduce)} transition={{ delay: index * .07 }}><span className="startup-highlight-icon">{item.icon}</span><div><h3>{item.title}</h3><p>{item.copy}</p></div></motion.article>)}</div>
    </div>
  </section>;
}

function Testimonials({ testimonials, reduce }) {
  const [index, setIndex] = useState(0);
  if (!testimonials.length) return null;
  const current = testimonials[index % testimonials.length];
  return <section className="section section-surface"><div className="container testimonial-section">
    <div className="testimonial-label"><span className="eyebrow"><span className="eyebrow-dot" /> KIND WORDS</span><h2>Good work is<br />a team sport.</h2><p>A few words from the people I’ve had the pleasure of working with.</p></div>
    <motion.div className="testimonial-card" key={current._id || index} {...reveal(reduce)}>
      <div className="quote-mark">“</div>
      <div className="stars" aria-label={`${current.rating || 5} out of 5 stars`}>{"★".repeat(current.rating || 5)}</div>
      <blockquote>{current.quote || current.feedback}</blockquote>
      <div className="testimonial-person">{current.image ? <img src={current.image} alt="" loading="lazy" /> : <span className="testimonial-avatar-fallback" aria-hidden="true">{current.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</span>}<div><strong>{current.name}</strong><span>{current.designation || current.role}</span></div>
        <div className="testimonial-arrows"><button aria-label="Previous testimonial" onClick={() => setIndex((index + testimonials.length - 1) % testimonials.length)}><ChevronLeft size={17} /></button><button aria-label="Next testimonial" onClick={() => setIndex((index + 1) % testimonials.length)}><ChevronRight size={17} /></button></div>
      </div>
    </motion.div>
  </div></section>;
}

function Contact({ portfolio }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submission, setSubmission] = useState(null);
  const onSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    setIsSubmitting(true);
    setSubmission(null);
    try {
      const response = await fetch("/api/telegram-contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          subject: formData.get("subject"),
          message: formData.get("message")
        })
      });
      const result = await response.json();
      if (!response.ok) {
        setSubmission({ type: "error", message: result.error || "Your message could not be sent. Please try again." });
        return;
      }
      form.reset();
      setSubmission({ type: "success", message: "Message sent. Thanks for getting in touch!" });
    } catch (error) {
      console.error("Contact form submission failed.", error);
      setSubmission({ type: "error", message: `We couldn't send your message. Please email ${portfolio.email} instead.` });
    } finally {
      setIsSubmitting(false);
    }
  };
  return <section className="section container contact-section" id="contact">
    <div className="contact-intro"><span className="eyebrow"><span className="eyebrow-dot" /> LET’S CONNECT</span><h2>Let’s make<br />something <span className="gradient-text">matter.</span></h2><p>Have an opportunity, a question, or just want to say hello? Get in touch.</p><a className="contact-email" href={`mailto:${portfolio.email}`}><Mail size={17} />{portfolio.email}<ArrowUpRight size={16} /></a>{portfolio.phone && <a className="contact-email" href={`tel:${portfolio.phone}`}><Phone size={17} />{portfolio.phone}<ArrowUpRight size={16} /></a>}<div className="contact-location"><span>BASED IN</span><strong>{portfolio.location}</strong></div></div>
    <form className="contact-form" onSubmit={onSubmit} aria-busy={isSubmitting}><div className="form-topline"><span>01 — SAY HELLO</span><span>Delivers to Telegram</span></div>
      <label>Your name<input name="name" required maxLength="100" placeholder="Your name" /></label>
      <label>Email address<input name="email" type="email" required maxLength="254" placeholder="you@example.com" /></label>
      <label>What’s on your mind?<input name="subject" required maxLength="150" placeholder="A new project, a question..." /></label>
      <label>A little more detail<textarea name="message" rows="3" required minLength="10" maxLength="3000" placeholder="Tell me about what you’re working on..." /></label>
      {submission && <p className={`form-notice ${submission.type}`} role={submission.type === "error" ? "alert" : "status"}>{submission.message}</p>}
      <button className="button button-primary send-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending..." : "Send message"} <Send size={16} /></button>
    </form>
    <aside className="contact-art"><Mail size={43} /><strong>Let’s create<br />something great<br />together.</strong></aside>
  </section>;
}

function Footer({ portfolio }) {
  const initials = portfolio.name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("");
  return <footer className="footer"><div className="container footer-main"><a className="brand" href="#home"><span className="brand-mark">{initials}<span>.</span></span><span>{portfolio.name.split(" ")[0]}<small> / developer</small></span></a><p>Software developer<br />MERN stack & Java.</p><div className="footer-socials">{portfolio.githubUrl && <a href={portfolio.githubUrl} aria-label="GitHub" target="_blank" rel="noreferrer"><Github size={17} /></a>}{portfolio.linkedinUrl && <a href={portfolio.linkedinUrl} aria-label="LinkedIn" target="_blank" rel="noreferrer"><Linkedin size={17} /></a>}<a href={`mailto:${portfolio.email}`} aria-label="Email"><Mail size={17} /></a></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} {portfolio.name}.</span><div>{links.map((link) => <a href={`#${link.toLowerCase()}`} key={link}>{link}</a>)}</div><a className="back-top" href="#home">Back to top ↑</a></div></footer>;
}

export default function Home({ theme, setTheme }) {
  const { portfolio, projects, skills, experience, education, services, testimonials } = usePortfolio();
  const reduce = useReducedMotion();
  return <><div className="scroll-progress" /><Navbar theme={theme} setTheme={setTheme} name={portfolio.name} resumeUrl={portfolio.resumeUrl} /><main><Hero portfolio={portfolio} reduce={reduce} /><About portfolio={portfolio} projects={projects} skills={skills} reduce={reduce} /><Services services={services} reduce={reduce} /><Skills skills={skills} reduce={reduce} /><Projects projects={projects} reduce={reduce} /><Experience experience={experience} education={education} reduce={reduce} /><details className="more-details container" id="more-details"><summary>More about my startup</summary><Startup reduce={reduce} /></details><Testimonials testimonials={testimonials} reduce={reduce} /><Contact portfolio={portfolio} /></main><Footer portfolio={portfolio} /></>;
}
