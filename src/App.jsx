import { useEffect, useMemo, useState } from "react";
import "./style.css";

// Keep the existing key so records created in the previous version remain available.
const STORAGE_KEY = "campusflow.students.v1";

function readStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `student-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function Icon({ name, size = 18 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    overview: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><path d="M14 17.5h7M17.5 14v7" /></>,
    directory: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20v-1.2A4.8 4.8 0 0 1 7.8 14h2.4a4.8 4.8 0 0 1 4.8 4.8V20M17 5.2a3.2 3.2 0 0 1 0 5.6M18 14.2a4.7 4.7 0 0 1 3 4.4V20" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    download: <><path d="M12 3v12m0 0 4-4m-4 4-4-4" /><path d="M4 17v3h16v-3" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    edit: <><path d="m14.5 5.5 4 4M4 20l4-.8L19 8.2a2.1 2.1 0 0 0-3-3L5 16.2 4 20Z" /></>,
    trash: <><path d="M4 7h16M10 11v6m4-6v6M6.5 7l.8 13h9.4l.8-13M9 7V4h6v3" /></>,
    filter: <><path d="M4 6h16M7 12h10m-7 6h4" /></>,
    arrow: <><path d="M4 12h15M13 5l7 7-7 7" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="16" rx="1.5" /><path d="M7.5 3v4M16.5 3v4M3.5 10h17" /></>,
    database: <><ellipse cx="12" cy="5" rx="8" ry="3" /><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
    check: <><path d="m5 12 4.2 4.2L19 6.5" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21V5.5Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20" /></>,
    info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
    spark: <><path d="m12 2 1.7 7.1L21 12l-7.3 2.9L12 22l-1.7-7.1L3 12l7.3-2.9L12 2Z" /></>,
  };
  return <svg {...common}>{paths[name] || paths.info}</svg>;
}

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "ST";
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function StudentModal({ student, onClose, onSave }) {
  const [form, setForm] = useState({ name: student?.name || "", srCode: student?.srCode || "", program: student?.program || "" });
  const [formError, setFormError] = useState("");

  useEffect(() => {
    const onKeyDown = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setFormError("");
  };

  const submit = (event) => {
    event.preventDefault();
    const cleaned = {
      name: form.name.trim().replace(/\s+/g, " "),
      srCode: form.srCode.trim(),
      program: form.program.trim().replace(/\s+/g, " "),
    };
    if (!cleaned.name || !cleaned.srCode || !cleaned.program) {
      setFormError("Complete each field before adding this record.");
      return;
    }
    onSave(cleaned);
  };

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="record-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-topline"><span>{student ? "REVISE ENTRY" : "NEW ENTRY"}</span><span className="modal-index">REG / 01</span></div>
        <div className="modal-heading">
          <div>
            <h2 id="modal-title">{student ? "Edit this record" : "Add a student"}</h2>
            <p>{student ? "Make the necessary changes to the student details." : "Create a new entry in your student register."}</p>
          </div>
          <button className="icon-button" type="button" onClick={onClose} aria-label="Close dialog"><Icon name="close" /></button>
        </div>
        <form onSubmit={submit} className="student-form">
          <label><span>01 / STUDENT NAME</span><input autoFocus value={form.name} onChange={update("name")} placeholder="Enter full name" maxLength={120} /></label>
          <label><span>02 / SR CODE</span><input value={form.srCode} onChange={update("srCode")} placeholder="e.g. 21-12345" maxLength={40} /></label>
          <label><span>03 / ACADEMIC PROGRAM</span><input value={form.program} onChange={update("program")} placeholder="e.g. BS Information Technology" maxLength={100} /></label>
          {formError && <p className="form-error" role="alert">{formError}</p>}
          <div className="modal-actions"><button className="button button-secondary" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit">{student ? "Save revision" : "Create record"}<Icon name="arrow" size={16} /></button></div>
        </form>
        <p className="modal-footnote"><Icon name="database" size={14} /> Stored locally on this device</p>
      </section>
    </div>
  );
}

function App() {
  const [students, setStudents] = useState(readStudents);
  const [query, setQuery] = useState("");
  const [programFilter, setProgramFilter] = useState("all");
  const [modalStudent, setModalStudent] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [activeNav, setActiveNav] = useState("overview");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch {
      setToast("Unable to save. Check the browser's storage settings.");
    }
  }, [students]);

  useEffect(() => {
    if (!toast) return undefined;
    const timeout = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const programs = useMemo(() => [...new Set(students.map((student) => student.program).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [students]);
  const filteredStudents = useMemo(() => {
    const term = query.trim().toLowerCase();
    return students.filter((student) => {
      const matchesQuery = !term || [student.name, student.srCode, student.program].some((value) => String(value || "").toLowerCase().includes(term));
      const matchesProgram = programFilter === "all" || student.program === programFilter;
      return matchesQuery && matchesProgram;
    }).sort((a, b) => a.name.localeCompare(b.name));
  }, [students, query, programFilter]);

  const recentStudents = useMemo(() => [...students].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 6), [students]);
  const recentlyAdded = students.filter((student) => {
    const date = new Date(student.createdAt || 0);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  const today = new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(new Date());
  const openAddModal = () => { setModalStudent(null); setModalOpen(true); };
  const openEditModal = (student) => { setModalStudent(student); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setModalStudent(null); };

  const saveStudent = (details) => {
    const duplicate = students.some((student) => String(student.srCode || "").toLowerCase() === details.srCode.toLowerCase() && student.id !== modalStudent?.id);
    if (duplicate) {
      setToast("That SR code is already in the register.");
      return;
    }
    if (modalStudent) {
      setStudents((current) => current.map((student) => student.id === modalStudent.id ? { ...student, ...details, updatedAt: new Date().toISOString() } : student));
      setToast("Student record updated.");
    } else {
      setStudents((current) => [...current, { id: makeId(), ...details, createdAt: new Date().toISOString() }]);
      setToast("New student record created.");
    }
    closeModal();
  };

  const deleteStudent = (student) => {
    if (!window.confirm(`Remove ${student.name}'s record from the register?`)) return;
    setStudents((current) => current.filter((item) => item.id !== student.id));
    setToast("Student record removed.");
  };

  const exportCsv = () => {
    if (!students.length) { setToast("The register is empty. Add a student before exporting."); return; }
    const rows = [["Student Name", "SR Code", "Program", "Date Added"], ...students.map((student) => [student.name, student.srCode, student.program, formatDate(student.createdAt)])];
    const csv = rows.map((row) => row.map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `campusflow-register-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setToast("Register exported as a CSV file.");
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark">c<span>.</span></div>
          <div className="brand-copy"><strong>campusflow</strong><small>REGISTRAR'S DESK</small></div>
        </div>

        <div className="sidebar-rule" />
        <p className="nav-caption">THE REGISTER</p>
        <nav className="side-nav" aria-label="Main navigation">
          <button className={`nav-item ${activeNav === "overview" ? "active" : ""}`} onClick={() => setActiveNav("overview")}><span className="nav-glyph"><Icon name="overview" /></span><span>Overview</span><span className="nav-arrow">↗</span></button>
          <button className={`nav-item ${activeNav === "students" ? "active" : ""}`} onClick={() => setActiveNav("students")}><span className="nav-glyph"><Icon name="directory" /></span><span>Student directory</span><span className="nav-count">{students.length}</span></button>
        </nav>

        <div className="sidebar-note"><span className="note-rule" /><p>Good records make room for better decisions.</p><span className="note-index">CF / 2026</span></div>

        <div className="sidebar-bottom">
          <div className="storage-seal"><span className="storage-led" /><div><strong>LOCAL MODE</strong><small>Saved in this browser</small></div><span className="seal-check"><Icon name="check" size={13} /></span></div>
          <div className="profile-row"><div className="profile-avatar">AD</div><div className="profile-copy"><strong>Administrator</strong><span>Workspace owner</span></div><span className="profile-mark">•••</span></div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>REGISTRY</span><span className="crumb-slash">/</span><strong>{activeNav === "overview" ? "OVERVIEW" : "STUDENT DIRECTORY"}</strong></div>
          <div className="topbar-right"><span className="today-label">{today}</span><span className="topbar-divider" /><span className="topbar-status"><span /> All changes saved locally</span></div>
        </header>

        <div className="page-content">
          <section className="page-heading">
            <div>
              <span className="eyebrow"><span className="eyebrow-dash" /> STUDENT RECORDS / {activeNav === "overview" ? "OVERVIEW" : "DIRECTORY"}</span>
              <h1>{activeNav === "overview" ? <>A clearer view<br /><em>of every learner.</em></> : <>Names, details,<br /><em>all in one register.</em></>}</h1>
              <p>{activeNav === "overview" ? "A considered space for keeping student information accurate, accessible, and in order." : "Browse the full register, find a record, or make an update whenever details change."}</p>
            </div>
            <button className="button button-primary add-main" onClick={openAddModal}><span className="button-plus"><Icon name="plus" size={17} /></span> Add student</button>
          </section>

          {activeNav === "overview" && (
            <section className="feature-panel">
              <div className="feature-copy">
                <span className="feature-kicker"><span /> YOUR REGISTRAR'S WORKSPACE <span className="feature-kicker-number">NO. 001</span></span>
                <h2>Every record has<br />a place. Every detail<br /><i>has a purpose.</i></h2>
                <p>Keep your student list current with one simple, local-first register.</p>
                <button className="feature-link" onClick={() => setActiveNav("students")}>Open student directory <Icon name="arrow" size={17} /></button>
              </div>
              <div className="feature-art" aria-hidden="true">
                <div className="art-ring art-ring-one" /><div className="art-ring art-ring-two" /><div className="art-cross">✳</div>
                <div className="art-index"><span>CF</span><small>REGISTER<br />SYSTEM</small></div>
                <div className="art-caption">ORGANIZED BY DESIGN<br />KEPT CLOSE BY YOU</div>
              </div>
              <div className="feature-edge">CAMPUSFLOW / STUDENT RECORDS</div>
            </section>
          )}

          <section className="stats-grid" aria-label="Student statistics">
            <article className="stat-card stat-card-main"><div className="stat-topline"><span>01 / ENROLMENT</span><span className="stat-symbol"><Icon name="directory" size={17} /></span></div><div className="stat-number">{students.length.toString().padStart(2, "0")}</div><div className="stat-description">Student records <small>currently on file</small></div></article>
            <article className="stat-card stat-card-paper"><div className="stat-topline"><span>02 / ACADEMICS</span><span className="stat-symbol"><Icon name="book" size={17} /></span></div><div className="stat-number">{programs.length.toString().padStart(2, "0")}</div><div className="stat-description">Distinct programs <small>represented in the register</small></div></article>
            <article className="stat-card stat-card-coral"><div className="stat-topline"><span>03 / THIS MONTH</span><span className="stat-symbol"><Icon name="calendar" size={17} /></span></div><div className="stat-number">{recentlyAdded.toString().padStart(2, "0")}</div><div className="stat-description">New entries <small>added this month</small></div></article>
            <article className="stat-card stat-card-outline"><div className="stat-topline"><span>04 / DATA STORAGE</span><span className="stat-symbol"><Icon name="database" size={17} /></span></div><div className="stat-number stat-local">LOCAL</div><div className="stat-description">Browser storage <small>no server required</small></div></article>
          </section>

          {activeNav === "overview" ? (
            <div className="overview-grid">
              <section className="recent-panel">
                <div className="section-heading"><div><span className="section-index">A / LATEST ENTRIES</span><h2>Recently added</h2><p>The newest names added to your student register.</p></div><button className="text-link" onClick={() => setActiveNav("students")}>See directory <Icon name="arrow" size={15} /></button></div>
                {recentStudents.length ? (
                  <div className="recent-list">
                    {recentStudents.map((student, index) => (
                      <article className="recent-row" key={student.id}>
                        <span className="row-number">{String(index + 1).padStart(2, "0")}</span>
                        <div className={`student-avatar avatar-tone-${index % 4}`}>{initials(student.name)}</div>
                        <div className="recent-identity"><strong>{student.name}</strong><span>{student.srCode}</span></div>
                        <div className="recent-program">{student.program}</div>
                        <time className="recent-date">{formatDate(student.createdAt)}</time>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state"><div className="empty-mark">+</div><span className="section-index">A / FIRST ENTRY</span><h3>The register starts here.</h3><p>Add a student's information and the latest entries will appear in this space.</p><button className="button button-primary" onClick={openAddModal}>Create first record <Icon name="arrow" size={15} /></button></div>
                )}
                <div className="panel-foot"><span>Displaying <strong>{recentStudents.length}</strong> of <strong>{students.length}</strong> entries</span><span>END OF EXTRACT <b>↘</b></span></div>
              </section>

              <aside className="register-aside">
                <div className="aside-top"><span className="section-index">B / SYSTEM NOTE</span><span className="aside-star">✳</span></div>
                <h2>Kept close.<br /><em>Kept private.</em></h2>
                <p>Your records stay in this browser. No separate server or account connection is needed to manage the register.</p>
                <div className="aside-divider" />
                <div className="aside-status"><span className="status-icon"><Icon name="check" size={15} /></span><div><strong>LOCAL STORAGE ACTIVE</strong><small>Automatic saving is on</small></div></div>
                <div className="aside-status"><span className="status-icon status-icon-muted"><Icon name="database" size={15} /></span><div><strong>YOUR BROWSER, YOUR FILE</strong><small>Records stay on this device</small></div></div>
                <button className="aside-export" onClick={exportCsv}><span><Icon name="download" size={16} /> Export a copy</span><Icon name="arrow" size={16} /></button>
              </aside>
            </div>
          ) : (
            <section className="directory-panel">
              <div className="directory-heading"><div><span className="section-index">A / MASTER LIST</span><h2>The student register</h2><p>{students.length} {students.length === 1 ? "record" : "records"} held in this browser.</p></div><button className="button button-secondary export-button" onClick={exportCsv}><Icon name="download" size={16} /> Export CSV</button></div>
              <div className="directory-toolbar"><label className="search-box"><Icon name="search" size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a name, SR code, or program" aria-label="Search students" />{query && <button type="button" className="clear-search" onClick={() => setQuery("")} aria-label="Clear search"><Icon name="close" size={14} /></button>}</label><label className="filter-select"><Icon name="filter" size={16} /><select value={programFilter} onChange={(event) => setProgramFilter(event.target.value)} aria-label="Filter by program"><option value="all">All programs</option>{programs.map((program) => <option key={program} value={program}>{program}</option>)}</select></label><span className="result-count">{filteredStudents.length} MATCHING {filteredStudents.length === 1 ? "ENTRY" : "ENTRIES"}</span></div>
              <div className="table-wrap">
                <table className="student-table"><thead><tr><th><span>01</span> STUDENT</th><th><span>02</span> SR CODE</th><th><span>03</span> PROGRAM</th><th><span>04</span> DATE ENTERED</th><th className="actions-heading">TOOLS</th></tr></thead><tbody>
                  {filteredStudents.map((student, index) => (
                    <tr key={student.id}>
                      <td><div className="student-identity"><div className={`student-avatar avatar-tone-${index % 4}`}>{initials(student.name)}</div><div><strong>{student.name}</strong><span>STUDENT RECORD</span></div></div></td>
                      <td><span className="sr-code">{student.srCode}</span></td>
                      <td><span className="program-pill">{student.program}</span></td>
                      <td className="date-cell">{formatDate(student.createdAt)}</td>
                      <td><div className="row-actions"><button className="action-button edit-action" onClick={() => openEditModal(student)} aria-label={`Edit ${student.name}`} title="Edit record"><Icon name="edit" size={16} /></button><button className="action-button delete-action" onClick={() => deleteStudent(student)} aria-label={`Delete ${student.name}`} title="Delete record"><Icon name="trash" size={16} /></button></div></td>
                    </tr>
                  ))}
                </tbody></table>
                {filteredStudents.length === 0 && <div className="empty-state"><div className="empty-mark">{students.length ? "?" : "+"}</div><span className="section-index">{students.length ? "NO MATCH FOUND" : "A / FIRST ENTRY"}</span><h3>{students.length ? "No record fits that search." : "Your register is still empty."}</h3><p>{students.length ? "Try another name, SR code, or program, or clear the current filters." : "Create the first student entry to begin your directory."}</p>{students.length ? <button className="button button-secondary" onClick={() => { setQuery(""); setProgramFilter("all"); }}>Reset search</button> : <button className="button button-primary" onClick={openAddModal}>Add first student <Icon name="arrow" size={15} /></button>}</div>}
              </div>
              <div className="panel-foot"><span>Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> student records</span><span>REGISTER / <b>LOCAL COPY</b></span></div>
            </section>
          )}

          <footer className="page-footer"><span>CampusFlow <b>—</b> Registrar's Desk</span><span>AN ORDERLY REGISTER, AT A GLANCE <i>✳</i></span></footer>
        </div>
      </main>

      {modalOpen && <StudentModal key={modalStudent?.id || "new"} student={modalStudent} onClose={closeModal} onSave={saveStudent} />}
      {toast && <div className="toast" role="status"><span className="toast-icon"><Icon name="check" size={15} /></span>{toast}</div>}
    </div>
  );
}

export default App;
