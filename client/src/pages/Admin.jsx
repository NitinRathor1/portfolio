import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { Activity, ArrowLeft, BriefcaseBusiness, Check, ChevronDown, CircleUserRound, FolderKanban, LayoutDashboard, LogOut, MessageSquare, Pencil, Plus, Save, ShieldCheck, Trash2, X } from "lucide-react";
import api from "../services/api";
import { usePortfolio } from "../context/PortfolioContext";

const sections = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "projects", label: "Projects", icon: FolderKanban },
  { key: "skills", label: "Skills", icon: Activity },
  { key: "experience", label: "Experience", icon: BriefcaseBusiness },
  { key: "education", label: "Education", icon: ShieldCheck },
  { key: "services", label: "Services", icon: CircleUserRound },
  { key: "testimonials", label: "Testimonials", icon: MessageSquare },
  { key: "portfolio", label: "Profile", icon: CircleUserRound },
  { key: "contact", label: "Messages", icon: MessageSquare }
];
const blankRecords = {
  projects: { title: "", category: "Full Stack", description: "", technologies: [], highlights: [], image: "", githubUrl: "", liveUrl: "", featured: true },
  skills: { name: "", category: "Frontend", level: null },
  experience: { title: "", company: "", period: "", description: "" },
  education: { title: "", institution: "", period: "", description: "" },
  services: { title: "", description: "", icon: "Code2" },
  testimonials: { name: "", designation: "", quote: "", rating: 5, image: "" }
};

function AdminLogin({ onLogin }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try { await api.post("/auth/login", { email: form.get("email"), password: form.get("password") }); onLogin(); }
    catch (err) { setError(err.response?.data?.message || "Could not sign in. Check your credentials and try again."); }
    finally { setBusy(false); }
  };
  return <main className="admin-login"><a className="admin-back" href="/"><ArrowLeft size={16} /> Back to portfolio</a><form className="login-card" onSubmit={submit}><div className="admin-brand-icon"><ShieldCheck /></div><span className="eyebrow">PRIVATE WORKSPACE</span><h1>Welcome back.</h1><p>Sign in to manage your portfolio.</p><label>Email address<input name="email" type="email" required autoComplete="username" placeholder="you@example.com" /></label><label>Password<input name="password" type="password" required autoComplete="current-password" placeholder="Your password" /></label>{error && <p className="admin-error" role="alert">{error}</p>}<button className="button button-primary" disabled={busy}>{busy ? "Signing in..." : "Sign in"} <ArrowLeft className="login-arrow" size={16} /></button><small>Admin access only · Secure session</small></form></main>;
}

function RecordEditor({ record, onClose, onSave, resource, loading }) {
  const [value, setValue] = useState(() => JSON.stringify(record && Object.keys(record).length ? record : blankRecords[resource] || {}, null, 2));
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const imageField = resource === "portfolio" ? "profileImage" : "image";
  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true); setError("");
    try {
      const body = new FormData();
      body.append("image", file);
      const response = await api.post("/uploads", body, { headers: { "Content-Type": "multipart/form-data" } });
      setValue(JSON.stringify({ ...JSON.parse(value), [imageField]: response.data.url }, null, 2));
    } catch (uploadError) {
      setError(uploadError.response?.data?.message || "The image could not be uploaded.");
    } finally { setUploading(false); event.target.value = ""; }
  };
  const submit = (event) => {
    event.preventDefault();
    try { const parsed = JSON.parse(value); setError(""); onSave(parsed); }
    catch { setError("Enter valid JSON before saving."); }
  };
  return <div className="admin-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><form className="record-editor" onSubmit={submit}><div className="editor-heading"><div><span className="eyebrow">{record?._id ? "EDIT RECORD" : "NEW RECORD"}</span><h2>{record?._id ? "Update content" : "Add content"}</h2></div><button type="button" className="icon-button" onClick={onClose} aria-label="Close editor"><X size={19} /></button></div><p>Edit the content as JSON. Leave out <code>_id</code> when creating a new record. Upload images to populate <code>{imageField}</code>.</p><label className="upload-field">Upload image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={uploadImage} disabled={uploading} /><span>{uploading ? "Uploading image..." : "JPEG, PNG, WebP, or GIF · 5 MB max"}</span></label><textarea className="json-editor" value={value} onChange={(event) => setValue(event.target.value)} spellCheck="false" aria-label="Content JSON" />{error && <p className="admin-error" role="alert">{error}</p>}<div className="editor-actions"><button type="button" className="button button-outline" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={loading || uploading}><Save size={16} />{loading ? "Saving..." : "Save changes"}</button></div></form></div>;
}

function AdminDashboard({ onLogout }) {
  const { refresh } = usePortfolio();
  const [active, setActive] = useState("overview");
  const [records, setRecords] = useState([]);
  const [messages, setMessages] = useState([]);
  const [profile, setProfile] = useState(null);
  const [summary, setSummary] = useState({ projects: 0, skills: 0, contact: 0, experience: 0 });
  const [sectionLoading, setSectionLoading] = useState(false);
  const [apiConnected, setApiConnected] = useState(false);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const activeSection = sections.find((item) => item.key === active);
  const loadSection = async (key) => {
    setActive(key); setNotice("");
    if (key === "overview") return;
    setSectionLoading(true);
    try {
      if (key === "contact") { const response = await api.get("/contact"); setMessages(response.data); }
      else if (key === "portfolio") { const response = await api.get("/portfolio"); setProfile(response.data); }
      else { const response = await api.get(`/${key}`); setRecords(response.data); }
    } catch (error) { setNotice(error.response?.data?.message || `Unable to load ${key}.`); }
    finally { setSectionLoading(false); }
  };
  useEffect(() => {
    loadSection("overview");
    api.get("/auth/me").catch(() => onLogout());
    Promise.all(["projects", "skills", "contact", "experience"].map((key) => api.get(`/${key}`)))
      .then((results) => {
        setApiConnected(true);
        setSummary(Object.fromEntries(["projects", "skills", "contact", "experience"].map((key, index) => [key, results[index].data.length])));
      })
      .catch((error) => { setApiConnected(false); setNotice(error.response?.data?.message || "Some overview statistics could not be loaded."); });
  }, []);
  const save = async (data) => {
    setBusy(true); setNotice("");
    try {
      if (active === "portfolio") { const response = await api.put("/portfolio", data); setProfile(response.data); }
      else if (editing?._id) await api.put(`/${active}/${editing._id}`, data);
      else await api.post(`/${active}`, data);
      setEditing(null); await loadSection(active); await refresh(); setNotice("Changes saved successfully.");
    } catch (error) { setNotice(error.response?.data?.message || "Could not save your changes."); }
    finally { setBusy(false); }
  };
  const remove = async (record) => {
    if (!window.confirm(`Delete "${record.title || record.name || "this record"}"? This cannot be undone.`)) return;
    try { await api.delete(`/${active}/${record._id}`); await loadSection(active); setNotice("Record deleted."); }
    catch (error) { setNotice(error.response?.data?.message || "Could not delete the record."); }
  };
  const count = useMemo(() => records.length, [records]);
  return <div className="admin-shell">
    <aside className={`admin-sidebar ${mobileNav ? "admin-sidebar-open" : ""}`}>
      <a href="/" className="admin-logo"><span className="brand-mark">a<span>.</span></span><span>studio<small>PORTFOLIO ADMIN</small></span></a>
      <div className="sidebar-label">WORKSPACE</div>
      <nav>{sections.map(({ key, label, icon: Icon }) => <button key={key} className={active === key ? "selected" : ""} onClick={() => { loadSection(key); setMobileNav(false); }}><Icon size={17} />{label}{key === "contact" && messages.length > 0 && <span className="sidebar-count">{messages.length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><a href="/" target="_blank"><ArrowLeft size={16} /> View portfolio</a><button onClick={onLogout}><LogOut size={16} /> Sign out</button><div className="sidebar-user"><div className="user-avatar">AM</div><div><strong>Portfolio Admin</strong><span>Administrator</span></div><ChevronDown size={15} /></div></div>
    </aside>
    {mobileNav && <button className="admin-sidebar-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
    <main className="admin-main">
      <header className="admin-topbar"><button className="menu-toggle admin-menu-toggle" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle navigation"><span className="hamburger-lines" /></button><div className="admin-breadcrumb">Workspace <span>/</span> <strong>{activeSection?.label || "Overview"}</strong></div><a href="/" className="admin-preview-link" target="_blank">View website <ArrowLeft size={14} /></a></header>
      <div className="admin-content"><div className="admin-title-row"><div><span className="eyebrow">YOUR PORTFOLIO, AT A GLANCE</span><h1>{active === "overview" ? "Good to see you." : activeSection?.label}</h1><p>{active === "overview" ? "Manage the details that make your work yours." : active === "contact" ? "Messages sent through your portfolio contact form." : `Manage the ${activeSection?.label.toLowerCase()} shown on your portfolio.`}</p></div>{!["overview", "contact"].includes(active) && <button className="button button-primary admin-add" onClick={() => setEditing(active === "portfolio" ? (profile || {}) : {})}><Plus size={16} />{active === "portfolio" ? "Edit profile" : "Add new"}</button>}</div>
        {notice && <div className={`admin-notice ${notice.includes("success") || notice.includes("deleted") ? "notice-success" : "notice-error"}`} role="status">{notice.includes("success") || notice.includes("deleted") ? <Check size={16} /> : null}{notice}</div>}
        {sectionLoading ? <div className="admin-loading" role="status">Loading {activeSection?.label.toLowerCase()}…</div> : active === "overview" ? <><div className="overview-cards">{[["Projects", "projects", FolderKanban], ["Skills", "skills", Activity], ["Messages", "contact", MessageSquare], ["Experience", "experience", BriefcaseBusiness]].map(([label, key, Icon]) => <button className="overview-card" key={key} onClick={() => loadSection(key)}><div className="overview-icon"><Icon size={18} /></div><span>{label}</span><strong>{summary[key]}</strong><small>Manage {label.toLowerCase()} <ArrowLeft size={12} /></small></button>)}</div><div className="overview-lower"><div className="admin-panel"><div className="panel-title"><div><h2>Quick actions</h2><p>Keep your portfolio up to date.</p></div></div><div className="quick-actions">{[["Add a project", "projects"], ["Update your profile", "portfolio"], ["Review messages", "contact"]].map(([label, key]) => <button key={key} onClick={() => loadSection(key)}><span><Plus size={16} /></span>{label}<ArrowLeft size={15} /></button>)}</div></div><div className="admin-panel system-panel"><div className="panel-title"><div><h2>Portfolio health</h2><p>Your public site is {apiConnected ? "connected and available." : "currently disconnected."}</p></div><span className={`health-badge ${apiConnected ? "" : "health-offline"}`}><i />{apiConnected ? "Live" : "Unavailable"}</span></div><div className="health-line"><span>Content connection</span><strong>{apiConnected ? <><i /> Connected</> : "Offline"}</strong></div><div className="health-line"><span>Contact form</span><strong>{apiConnected ? <><i /> Active</> : "Unavailable"}</strong></div><div className="health-line"><span>Last updated</span><strong>{apiConnected ? "Recently" : "—"}</strong></div></div></div></> :
          active === "contact" ? <div className="admin-panel records-panel"><div className="panel-title"><div><h2>Inbox</h2><p>{messages.length} message{messages.length === 1 ? "" : "s"}</p></div></div>{messages.length ? <div className="message-list">{messages.map((message) => <article key={message._id} className="message-row"><div className="message-avatar">{(message.name || "A").slice(0, 1)}</div><div className="message-main"><div className="message-heading"><strong>{message.name}</strong><a href={`mailto:${message.email}`}>{message.email}</a><time>{new Date(message.createdAt).toLocaleDateString()}</time></div><h3>{message.subject}</h3><p>{message.message}</p></div></article>)}</div> : <div className="admin-empty">No messages yet. New inquiries will appear here.</div>}</div> :
          <div className="admin-panel records-panel"><div className="panel-title"><div><h2>{active === "portfolio" ? "Personal information" : `${activeSection?.label} list`}</h2><p>{active === "portfolio" ? "Edit the information shown throughout your portfolio." : `${count} record${count === 1 ? "" : "s"} in this collection.`}</p></div></div>{active === "portfolio" ? <div className="profile-summary">{profile ? Object.entries(profile).filter(([key]) => !["_id", "__v", "createdAt", "updatedAt"].includes(key)).map(([key, value]) => <div key={key}><span>{key}</span><strong>{typeof value === "object" ? JSON.stringify(value) : String(value)}</strong></div>) : <div className="admin-empty">Profile details could not be loaded.</div>}</div> : records.length ? <div className="record-list">{records.map((record) => <article className="record-row" key={record._id}><div className="record-main"><strong>{record.title || record.name || record.company || record.institution}</strong><span>{record.category || record.company || record.institution || record.designation || record.description}</span></div><div className="record-actions"><button className="icon-button" title="Edit" aria-label="Edit record" onClick={() => setEditing(record)}><Pencil size={16} /></button><button className="icon-button delete-icon" title="Delete" aria-label="Delete record" onClick={() => remove(record)}><Trash2 size={16} /></button></div></article>)}</div> : <div className="admin-empty">No records yet. Add your first item to get started.</div>}</div>}
      </div>
    </main>
    {editing && <RecordEditor record={active === "portfolio" ? profile : editing} resource={active} loading={busy} onClose={() => setEditing(null)} onSave={save} />}
  </div>;
}

export default function Admin() {
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(null);
  useEffect(() => { api.get("/auth/me").then(() => setAuthenticated(true)).catch(() => setAuthenticated(false)); }, []);
  const logout = async () => { try { await api.post("/auth/logout"); } finally { setAuthenticated(false); navigate("/admin/login"); } };
  if (authenticated === null) return <div className="page-loading">Checking admin access<span>.</span></div>;
  return <Routes><Route path="login" element={authenticated ? <Navigate to="/admin" replace /> : <AdminLogin onLogin={() => setAuthenticated(true)} />} /><Route path="*" element={authenticated ? <AdminDashboard onLogout={logout} /> : <Navigate to="/admin/login" replace />} /></Routes>;
}
