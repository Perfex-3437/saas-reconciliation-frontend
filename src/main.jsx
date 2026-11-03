import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight, BarChart3, CheckCircle2, FileArchive, FileSpreadsheet, Info, RefreshCcw, ShieldCheck, UploadCloud } from "lucide-react";
import "./styles.css";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/$/, "");

function FileCard({ label, hint, required, file, onChange }) {
  return (
    <label className={`file-card ${file ? "selected" : ""}`}>
      <input type="file" accept=".csv,text/csv" onChange={onChange} />
      <span className="file-icon"><FileSpreadsheet size={20} /></span>
      <span className="file-copy"><strong>{label}{required && <i>required</i>}</strong><small>{file ? `${file.name} · ${(file.size / 1024).toFixed(1)} KB` : hint}</small></span>
      <span className="file-action">{file ? <CheckCircle2 size={19} /> : <UploadCloud size={19} />}</span>
    </label>
  );
}

function App() {
  const [revenue, setRevenue] = useState(null);
  const [customers, setCustomers] = useState(null);
  const [expenses, setExpenses] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState("");

  useEffect(() => () => { if (downloadUrl) URL.revokeObjectURL(downloadUrl); }, [downloadUrl]);

  function selectFile(setter, event) {
    const file = event.target.files?.[0] || null;
    if (file && !file.name.toLowerCase().endsWith(".csv")) {
      setStatus({ type: "error", text: "Please select a CSV file." });
      setter(null);
      return;
    }
    setter(file);
    setStatus(null);
  }

  function reset() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    setDownloadUrl("");
    setStatus(null);
    setRevenue(null);
    setCustomers(null);
    setExpenses(null);
  }

  async function submit(event) {
    event.preventDefault();
    if (!revenue || !customers) {
      setStatus({ type: "error", text: "Revenue and customer exports are required." });
      return;
    }
    if ([revenue, customers, expenses].filter(Boolean).some((file) => file.size > 2_000_000)) {
      setStatus({ type: "error", text: "Each file must be smaller than 2 MB." });
      return;
    }
    setBusy(true);
    setStatus({ type: "working", text: "Reading exports and checking reconciliation signals…" });
    const form = new FormData();
    form.append("revenue_file", revenue);
    form.append("customer_file", customers);
    if (expenses) form.append("expense_file", expenses);
    try {
      const response = await fetch(`${API_BASE_URL}/api/reconcile`, { method: "POST", body: form });
      if (!response.ok) {
        let detail = "The report could not be generated.";
        try { const body = await response.json(); detail = body.detail || detail; } catch { /* generic fallback */ }
        throw new Error(detail);
      }
      const url = URL.createObjectURL(await response.blob());
      setDownloadUrl(url);
      setStatus({ type: "success", text: "Report bundle ready. Open the ZIP and review the executive summary first." });
    } catch (error) {
      setStatus({ type: "error", text: error.message || "Could not reach the reconciliation service." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="shell">
      <header className="nav"><a className="wordmark" href="#top"><span className="mark"><BarChart3 size={17} /></span> reconcile / monthly</a><div className="nav-note"><span className="green-dot" /> deterministic first pass</div></header>
      <main id="top">
        <section className="hero">
          <div className="hero-copy"><div className="kicker">monthly operating rhythm <span>·</span> v1</div><h1>Your data dump,<br /><span>decision-ready.</span></h1><p>Upload the exports you already have. Get a clean reconciliation report with verified totals, monthly movement, and a short list of things worth looking at before your next operating review.</p><div className="hero-pills"><span><ShieldCheck size={15} /> deterministic calculations</span><span><RefreshCcw size={15} /> repeatable every month</span></div></div>
          <div className="hero-visual"><div className="visual-label">A SIMPLE MONTHLY LOOP</div><div className="loop"><div><b>01</b><strong>export</strong><small>billing + customer data</small></div><ArrowRight size={18} /><div><b>02</b><strong>reconcile</strong><small>totals + mismatches</small></div><ArrowRight size={18} /><div><b>03</b><strong>decide</strong><small>issues worth attention</small></div></div><div className="mini-chart"><span style={{ height: "32%" }} /><span style={{ height: "48%" }} /><span style={{ height: "42%" }} /><span style={{ height: "64%" }} /><span style={{ height: "57%" }} /><span style={{ height: "80%" }} /><span style={{ height: "72%" }} /><i>monthly net revenue</i></div></div>
        </section>

        <section className="workspace"><div className="section-heading"><div><div className="section-number">01 / upload</div><h2>Bring the exports</h2></div><p>CSV only · up to 2,000 rows per file · no credentials required</p></div>
          <form onSubmit={submit}>
            <div className="file-grid"><FileCard label="Revenue export" required hint="date, amount · customer_id recommended" file={revenue} onChange={(e) => selectFile(setRevenue, e)} /><FileCard label="Customer export" required hint="customer_id · status recommended" file={customers} onChange={(e) => selectFile(setCustomers, e)} /><FileCard label="Expense export" hint="optional · date, amount" file={expenses} onChange={(e) => selectFile(setExpenses, e)} /></div>
            <div className="run-row"><div className="privacy-note"><Info size={16} /><span>Files are processed for this report request and are not intentionally retained.</span></div><button className="run-btn" disabled={busy} type="submit">{busy ? "Checking…" : "Generate report"}<ArrowRight size={17} /></button></div>
          </form>
          {status && <div className={`status ${status.type}`} role="status">{status.type === "success" ? <CheckCircle2 size={17} /> : status.type === "working" ? <span className="loader" /> : <Info size={17} />}<span>{status.text}</span></div>}
        </section>

        <section className="results"><div className="section-heading"><div><div className="section-number">02 / inspect</div><h2>What you receive</h2></div><p>Verified calculations first. Interpretation second.</p></div><div className="result-grid"><div className="result-card"><span className="result-index">A</span><strong>Executive summary</strong><p>Gross, refunds, net revenue, expenses, operating surplus, and month-over-month movement.</p></div><div className="result-card"><span className="result-index">B</span><strong>Issues to review</strong><p>Duplicate transactions, invalid rows, missing customer matches, refunds, churn, and unusual movement.</p></div><div className="result-card"><span className="result-index">C</span><strong>Cleaned exports</strong><p>Normalized CSV files plus a machine-readable JSON report you can archive or inspect.</p></div></div>{downloadUrl && <div className="download-panel"><div><FileArchive size={22} /><span><strong>Your report bundle is ready</strong><small>Includes summary, report JSON, cleaned CSVs, and issues.csv</small></span></div><a href={downloadUrl} download="saas_reconciliation_report.zip">Download ZIP <ArrowRight size={16} /></a></div>}</section>
        <section className="trust"><div><ShieldCheck size={20} /><strong>Built to make the numbers more trustworthy</strong></div><p>The engine shows its mappings and flags uncertainty. It does not call this accounting advice, invent explanations, or hide the rows it could not parse.</p></section>
      </main>
      <footer><span>reconcile / monthly</span><span>For small SaaS teams · review before distribution</span><button type="button" onClick={reset}>Reset workspace</button></footer>
    </div>
  );
}

export default App;

createRoot(document.getElementById("root")).render(<App />);
