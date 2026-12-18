import { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  API_BASE,
  createReport,
  getHealth,
  getReport,
  listReports,
  runTestCase,
  startInvestigation,
} from "./api/client";

const navItems = [
  ["dashboard", "Dashboard"],
  ["reports", "Reports"],
  ["new", "New Bug Report"],
  ["settings", "Settings / API Health"],
];

const emptyForm = {
  title: "",
  description: "",
  reproduction_steps: "",
  url: "",
  environment: "",
  severity: "medium",
};

function Icon({ name }) {
  const paths = {
    dashboard: "M4 13h6V4H4v9Zm0 7h6v-5H4v5Zm10 0h6v-9h-6v9Zm0-16v5h6V4h-6Z",
    reports: "M5 3h14v18H5V3Zm3 4h8M8 11h8M8 15h5",
    plus: "M12 5v14M5 12h14",
    settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm8 4 2-1-2-4-2 1-2-1-1-2h-6l-1 2-2 1-2-1-2 4 2 1v2l-2 1 2 4 2-1 2 1 1 2h6l1-2 2-1 2 1 2-4-2-1v-2Z",
  };
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.6">
      <path d={paths[name] || paths.dashboard} />
    </svg>
  );
}

function StatusBadge({ status = "submitted" }) {
  const value = status.toLowerCase();
  const styles = {
    completed: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    reproduced: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
    investigating: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    running: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    failed: "border-rose-500/30 bg-rose-500/10 text-rose-300",
    submitted: "border-sky-500/30 bg-sky-500/10 text-sky-300",
    queued: "border-zinc-500/30 bg-zinc-500/10 text-zinc-300",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs capitalize ${styles[value] || styles.submitted}`}>
      {value}
    </span>
  );
}

function Skeleton({ rows = 3 }) {
  return (
    <div className="space-y-3 animate-pulse">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-16 rounded-lg border border-zinc-800 bg-zinc-900/60" />
      ))}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [selectedId, setSelectedId] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState("");
  const [health, setHealth] = useState(null);
  const [toast, setToast] = useState("");

  function navigate(next, id = null) {
    setPage(next);
    if (id !== null) setSelectedId(id);
  }

  async function refreshReports() {
    setLoading(true);
    try {
      setReports(await listReports());
      setBackendError("");
    } catch (error) {
      setBackendError(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function checkHealth() {
    try {
      setHealth(await getHealth());
    } catch {
      setHealth(null);
    }
  }

  useEffect(() => {
    refreshReports();
    checkHealth();
    const timer = setInterval(checkHealth, 10000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <aside className={`fixed inset-y-0 left-0 z-30 flex flex-col border-r border-zinc-800 bg-zinc-950 transition-all ${collapsed ? "w-16" : "w-64"}`}>
        <div className="flex h-16 items-center border-b border-zinc-800 px-4">
          <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-indigo-500 font-bold">AI</div>
          {!collapsed && <span className="ml-3 truncate text-sm font-semibold">Bug Reproduction</span>}
        </div>
        <nav className="flex-1 space-y-1 p-2">
          {navItems.map(([key, label]) => (
            <button key={key} onClick={() => navigate(key)} title={collapsed ? label : undefined}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition ${page === key ? "bg-zinc-800 text-white" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"}`}>
              <Icon name={key === "dashboard" ? "dashboard" : key === "reports" ? "reports" : key === "new" ? "plus" : "settings"} />
              {!collapsed && label}
            </button>
          ))}
        </nav>
        <button onClick={() => setCollapsed(!collapsed)} className="m-3 rounded-md border border-zinc-800 py-2 text-zinc-400 hover:bg-zinc-900">
          {collapsed ? "»" : "« Collapse"}
        </button>
      </aside>

      <div className={`transition-all ${collapsed ? "ml-16" : "ml-64"}`}>
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-800 bg-zinc-950/90 px-6 backdrop-blur">
          <div>
            <h1 className="text-sm font-semibold">AI Bug Reproduction Agent</h1>
            <p className="text-xs text-zinc-500">Developer operations console</p>
          </div>
          <button onClick={checkHealth} className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${health ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300" : "border-rose-500/30 bg-rose-500/10 text-rose-300"}`}>
            <span className={`h-2 w-2 rounded-full ${health ? "bg-emerald-400" : "bg-rose-400"}`} />
            {health ? "Backend online" : "Backend offline"}
          </button>
        </header>

        <main className="p-6">
          {backendError && (
            <div className="mb-5 flex items-center justify-between rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              <span>Cannot reach FastAPI: {backendError}</span>
              <button onClick={refreshReports} className="rounded border border-rose-400/30 px-3 py-1">Retry</button>
            </div>
          )}
          {page === "dashboard" && <Dashboard reports={reports} loading={loading} navigate={navigate} refresh={refreshReports} />}
          {page === "reports" && <ReportsPage reports={reports} loading={loading} navigate={navigate} refresh={refreshReports} />}
          {page === "new" && <NewReport onCreated={(id) => { navigate("detail", id); setToast("Bug report created"); refreshReports(); }} setToast={setToast} />}
          {page === "detail" && <ReportDetail id={selectedId} setToast={setToast} refreshReports={refreshReports} navigate={navigate} />}
          {page === "settings" && <Settings health={health} checkHealth={checkHealth} />}
        </main>
      </div>

      {toast && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className="fixed bottom-6 right-6 z-50 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm shadow-2xl">
          {toast}
        </motion.div>
      )}
    </div>
  );
}

function PageTitle({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex items-end justify-between">
      <div><h2 className="text-2xl font-semibold">{title}</h2>{subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}</div>
      {action}
    </div>
  );
}

function EmptyReports({ navigate }) {
  return (
    <div className="grid min-h-56 place-items-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 text-center">
      <div><p className="font-medium">No bug reports yet</p><p className="mt-1 text-sm text-zinc-500">Create your first report to begin an investigation.</p>
        <button onClick={() => navigate("new")} className="mt-4 rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400">Create bug report</button></div>
    </div>
  );
}

function Dashboard({ reports, loading, navigate, refresh }) {
  const investigating = reports.filter((r) => ["investigating", "running", "queued"].includes(r.status)).length;
  const reproduced = reports.filter((r) => r.status === "completed" || r.status === "reproduced").length;
  const failed = reports.filter((r) => r.status === "failed").length;
  const cards = [
    ["Total Reports", reports.length, "All submitted"],
    ["Investigating", investigating, "Active or queued"],
    ["Reproduced", reproduced, "Completed"],
    ["Failed / Pending", failed + reports.filter((r) => r.status === "submitted").length, "Needs attention"],
  ];
  return (
    <>
      <PageTitle title="Dashboard" subtitle="Your bug investigation overview"
        action={<button onClick={() => navigate("new")} className="rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400">+ New report</button>} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, caption], i) => (
          <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }}
            className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5">
            <p className="text-sm text-zinc-400">{label}</p><p className="mt-2 text-3xl font-semibold">{loading ? "—" : value}</p><p className="mt-1 text-xs text-zinc-600">{caption}</p>
          </motion.div>
        ))}
      </div>
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between"><h3 className="font-medium">Recent bug reports</h3><button onClick={refresh} className="text-xs text-zinc-500 hover:text-zinc-200">Refresh</button></div>
        {loading ? <Skeleton /> : reports.length ? <ReportsTable reports={reports.slice(0, 6)} navigate={navigate} /> : <EmptyReports navigate={navigate} />}
      </section>
      <div className="mt-6 flex gap-3">
        <button onClick={() => navigate("reports")} className="rounded-md border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-900">View all reports</button>
        <button onClick={() => navigate("new")} className="rounded-md border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-900">Submit bug</button>
      </div>
    </>
  );
}

function ReportsPage({ reports, loading, navigate, refresh }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const filtered = useMemo(() => reports.filter((r) =>
    (filter === "all" || r.status === filter) &&
    `${r.title} ${r.description} ${r.url}`.toLowerCase().includes(query.toLowerCase())
  ), [reports, query, filter]);
  return (
    <>
      <PageTitle title="Bug Reports" subtitle="Search and manage investigations"
        action={<div className="flex gap-2"><button onClick={refresh} className="rounded-md border border-zinc-700 px-3 py-2 text-sm">Refresh</button><button onClick={() => navigate("new")} className="rounded-md bg-indigo-500 px-3 py-2 text-sm">New report</button></div>} />
      <div className="mb-4 flex gap-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search reports..." className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="rounded-md border border-zinc-800 bg-zinc-900 px-3 text-sm">
          <option value="all">All statuses</option><option value="submitted">Submitted</option><option value="investigating">Investigating</option><option value="completed">Completed</option><option value="failed">Failed</option>
        </select>
      </div>
      {loading ? <Skeleton rows={5} /> : filtered.length ? <ReportsTable reports={filtered} navigate={navigate} /> : <EmptyReports navigate={navigate} />}
    </>
  );
}

function ReportsTable({ reports, navigate }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="overflow-hidden rounded-xl border border-zinc-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-zinc-900 text-xs uppercase text-zinc-500"><tr><th className="px-4 py-3">Report</th><th>Target</th><th>Status</th><th>Severity</th><th /></tr></thead>
        <tbody className="divide-y divide-zinc-800">
          {reports.map((report, i) => (
            <motion.tr key={report.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .035 }}
              className="bg-zinc-950 hover:bg-zinc-900/70">
              <td className="px-4 py-3"><button onClick={() => navigate("detail", report.id)} className="font-medium hover:text-indigo-300">{report.title}</button><p className="mt-1 max-w-md truncate text-xs text-zinc-500">{report.description}</p></td>
              <td className="max-w-48 truncate text-zinc-400">{report.url}</td><td><StatusBadge status={report.status} /></td><td className="capitalize text-zinc-400">{report.severity || "—"}</td>
              <td className="pr-4 text-right"><button onClick={() => navigate("detail", report.id)} className="text-zinc-500 hover:text-white">Open →</button></td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  );
}

function NewReport({ onCreated, setToast }) {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  function update(key, value) { setForm({ ...form, [key]: value }); }
  async function submit(event) {
    event.preventDefault();
    setSubmitting(true); setError("");
    try {
      const created = await createReport(form);
      onCreated(created.id);
    } catch (err) {
      setError(err.message);
      setToast("Failed to create report");
    } finally {
      setSubmitting(false);
    }
  }
  const input = "w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm outline-none focus:border-indigo-500";
  return (
    <>
      <PageTitle title="New Bug Report" subtitle="Provide enough context to reproduce the issue" />
      <motion.form onSubmit={submit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-3xl rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        {error && <div className="mb-4 rounded-md border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</div>}
        <div className="grid gap-5">
          <Field label="Title"><input required className={input} value={form.title} onChange={(e) => update("title", e.target.value)} /></Field>
          <Field label="Target URL"><input required type="url" placeholder="https://example.com" className={input} value={form.url} onChange={(e) => update("url", e.target.value)} /></Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Environment"><input className={input} placeholder="Production / Chrome 128" value={form.environment} onChange={(e) => update("environment", e.target.value)} /></Field>
            <Field label="Severity"><select className={input} value={form.severity} onChange={(e) => update("severity", e.target.value)}><option>low</option><option>medium</option><option>high</option><option>critical</option></select></Field>
          </div>
          <Field label="Description"><textarea required rows={4} className={input} value={form.description} onChange={(e) => update("description", e.target.value)} /></Field>
          <Field label="Reproduction steps"><textarea rows={5} className={input} placeholder={"1. Navigate to...\n2. Click...\n3. Observe..."} value={form.reproduction_steps} onChange={(e) => update("reproduction_steps", e.target.value)} /></Field>
        </div>
        <button disabled={submitting} className="mt-6 rounded-md bg-indigo-500 px-5 py-2.5 text-sm font-medium hover:bg-indigo-400 disabled:opacity-60">
          {submitting ? "Submitting…" : "Submit bug report"}
        </button>
      </motion.form>
    </>
  );
}

function Field({ label, children }) {
  return <label className="grid gap-2 text-sm text-zinc-300"><span>{label}</span>{children}</label>;
}

function ReportDetail({ id, setToast, refreshReports, navigate }) {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [runBusy, setRunBusy] = useState({});
  const [runs, setRuns] = useState({});

  async function load() {
    setLoading(true);
    try { setReport(await getReport(id)); setError(""); }
    catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, [id]);

  async function investigate() {
    setBusy(true);
    try { await startInvestigation(id); setToast("Investigation started"); await load(); refreshReports(); }
    catch (err) { setToast(`Investigation failed: ${err.message}`); }
    finally { setBusy(false); }
  }
  async function run(id) {
    setRunBusy((x) => ({ ...x, [id]: true }));
    try {
      const result = await runTestCase(id);
      setRuns((x) => ({ ...x, [id]: result }));
      setToast("Test run created");
    } catch (err) { setToast(`Test run failed: ${err.message}`); }
    finally { setRunBusy((x) => ({ ...x, [id]: false })); }
  }

  if (loading) return <Skeleton rows={6} />;
  if (error) return <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4 text-rose-200">{error}</div>;
  if (!report) return null;
  const latest = report.investigations?.[0];
  const screenshotPath = latest?.screenshot_path || "";
  const screenshotUrl = screenshotPath.startsWith("http")
    ? screenshotPath
    : screenshotPath
      ? `${API_BASE}/screenshots/${encodeURIComponent(screenshotPath.split(/[\\/]/).pop())}`
      : null;
  return (
    <>
      <button onClick={() => navigate("reports")} className="mb-4 text-sm text-zinc-500 hover:text-white">← All reports</button>
      <div className="mb-5 flex items-start justify-between">
        <div><div className="flex items-center gap-3"><h2 className="text-2xl font-semibold">{report.title}</h2><StatusBadge status={report.status} /></div><p className="mt-2 text-sm text-zinc-500">{report.url}</p></div>
        <button onClick={investigate} disabled={busy} className="rounded-md bg-indigo-500 px-4 py-2 text-sm font-medium hover:bg-indigo-400 disabled:opacity-60">
          {busy ? "Starting…" : "Start Investigation"}
        </button>
      </div>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(380px,.75fr)]">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <Panel title="Bug details">
            <DetailRow label="Description" value={report.description} />
            <DetailRow label="Reproduction steps" value={report.reproduction_steps || "Not provided"} />
            <DetailRow label="Environment" value={report.environment || "Not provided"} />
          </Panel>
          <Panel title="AI analysis">
            <p className="whitespace-pre-wrap text-sm leading-6 text-zinc-300">{latest?.summary || "AI analysis will appear after investigation."}</p>
          </Panel>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 }} className="space-y-5">
          <Panel title="Generated test cases">
            {report.test_cases?.length ? report.test_cases.map((testCase) => (
              <div key={testCase.id} className="rounded-lg border border-zinc-800 p-3">
                <div className="flex items-center justify-between gap-3"><b className="text-sm">{testCase.title}</b><button onClick={() => run(testCase.id)} disabled={runBusy[testCase.id]} className="rounded border border-zinc-700 px-3 py-1 text-xs hover:bg-zinc-800">{runBusy[testCase.id] ? "Running…" : "Run Test Case"}</button></div>
                {runs[testCase.id] && <div className="mt-3"><StatusBadge status={runs[testCase.id].status === "queued" ? "queued" : runs[testCase.id].status} /><pre className="mt-2 max-h-40 overflow-auto rounded bg-zinc-950 p-2 text-xs text-zinc-400">{runs[testCase.id].output || "No output"}</pre></div>}
              </div>
            )) : <p className="text-sm text-zinc-500">No test cases generated yet.</p>}
          </Panel>
          <Panel title="Reproduction timeline">
            {report.investigations?.length ? report.investigations.map((item) => (
              <div key={item.id} className="border-l border-zinc-700 pl-4"><StatusBadge status={item.status} /><p className="mt-1 text-xs text-zinc-500">{new Date(item.created_at).toLocaleString()}</p>{item.error_log && <pre className="mt-2 max-h-32 overflow-auto text-xs text-zinc-400">{item.error_log}</pre>}</div>
            )) : <p className="text-sm text-zinc-500">No investigation attempts.</p>}
          </Panel>
          <Panel title="Screenshot gallery">
            {screenshotUrl ? <a href={screenshotUrl} target="_blank" rel="noreferrer"><img className="max-h-72 w-full rounded object-contain" src={screenshotUrl} alt="Investigation screenshot" /></a> : <p className="text-sm text-zinc-500">Screenshots appear here after capture.</p>}
          </Panel>
        </motion.div>
      </div>
    </>
  );
}

function Panel({ title, children }) {
  return <section className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5"><h3 className="mb-4 font-medium">{title}</h3>{children}</section>;
}

function DetailRow({ label, value }) {
  return <div className="mb-4"><dt className="text-xs uppercase tracking-wide text-zinc-500">{label}</dt><dd className="mt-1 whitespace-pre-wrap text-sm text-zinc-300">{value}</dd></div>;
}

function Settings({ health, checkHealth }) {
  return (
    <>
      <PageTitle title="Settings / API Health" subtitle="Backend connectivity and runtime configuration" />
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="flex items-center justify-between"><div><p className="font-medium">FastAPI backend</p><p className="text-sm text-zinc-500">{API_BASE}</p></div><StatusBadge status={health ? "completed" : "failed"} /></div>
        <pre className="mt-5 rounded-lg bg-zinc-950 p-4 text-xs text-zinc-400">{JSON.stringify(health || { status: "offline" }, null, 2)}</pre>
        <button onClick={checkHealth} className="mt-4 rounded-md border border-zinc-700 px-4 py-2 text-sm hover:bg-zinc-800">Check health</button>
      </motion.div>
    </>
  );
}
