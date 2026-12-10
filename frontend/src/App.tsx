import { useEffect, useState, type ReactNode, type FormEvent } from "react";
import {
  BarChart3,
  CircleGauge,
  LayoutDashboard,
  ShoppingBag,
  TrendingUp,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { getOverview, getPerformance, getRevenueDistribution, getVisitorInsights, predictSession } from "./api";
import type { Overview, PredictionResult, SessionFeatures } from "./types";

type Page = "overview" | "insights" | "predict" | "performance";

const defaultSession: SessionFeatures = {
  Administrative: 2,
  Administrative_Duration: 120,
  Informational: 1,
  Informational_Duration: 60,
  ProductRelated: 20,
  ProductRelated_Duration: 900,
  BounceRates: 0.02,
  ExitRates: 0.04,
  PageValues: 10,
  SpecialDay: 0,
  Month: "May",
  OperatingSystems: 2,
  Browser: 2,
  Region: 1,
  TrafficType: 2,
  VisitorType: "Returning_Visitor",
  Weekend: false,
};

function MetricCard({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return (
    <div className="metric-card">
      <div className="metric-icon">{icon}</div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
      </div>
    </div>
  );
}

function OverviewPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [distribution, setDistribution] = useState<{ name: string; value: number }[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getOverview(), getRevenueDistribution()])
      .then(([a, b]) => {
        setOverview(a);
        setDistribution(b);
      })
      .catch(() => setError("Unable to load dashboard analytics."));
  }, []);

  if (error) return <div className="error-state">{error}</div>;
  if (!overview) return <div className="loading-state">Loading analytics…</div>;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">MODEL OVERVIEW</p>
          <h1>Purchase Intent Dashboard</h1>
        </div>
        <span className="status-pill"><span /> Dataset connected</span>
      </header>

      <section className="metrics-grid">
        <MetricCard label="Total sessions" value={overview.total_sessions.toLocaleString()} icon={<Users size={20} />} />
        <MetricCard label="Purchase sessions" value={overview.purchase_sessions.toLocaleString()} icon={<ShoppingBag size={20} />} />
        <MetricCard label="Conversion rate" value={`${(overview.purchase_rate * 100).toFixed(2)}%`} icon={<TrendingUp size={20} />} />
        <MetricCard label="Avg. page value" value={overview.average_page_values.toFixed(2)} icon={<CircleGauge size={20} />} />
      </section>

      <section className="chart-grid">
        <div className="panel">
          <div className="panel-heading">
            <div><p className="eyebrow">OUTCOME</p><h2>Revenue Distribution</h2></div>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={distribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={65} outerRadius={105} paddingAngle={3}>
                  {distribution.map((_, index) => <Cell key={index} fill={index ? "#1e58a7" : "#cbd5e1"} />)}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <div><p className="eyebrow">AUDIENCE</p><h2>Visitor Types</h2></div>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={overview.visitor_types}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#1e58a7" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}

function InsightsPage() {
  const [visitors, setVisitors] = useState<{ visitor_type: string; sessions: number; purchase_rate: number }[]>([]);
  const [revenue, setRevenue] = useState<{ name: string; value: number }[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getVisitorInsights(), getRevenueDistribution()])
      .then(([a, b]) => { setVisitors(a); setRevenue(b); })
      .catch(() => setError("Unable to load insights."));
  }, []);

  if (error) return <div className="error-state">{error}</div>;
  return (
    <div className="page">
      <header className="page-header"><div><p className="eyebrow">DATA EXPLORATION</p><h1>Shopping Behavior Insights</h1></div></header>
      <section className="chart-grid">
        <div className="panel">
          <div className="panel-heading"><div><p className="eyebrow">PURCHASE OUTCOME</p><h2>Revenue Distribution</h2></div></div>
          <div className="chart-body"><ResponsiveContainer width="100%" height={300}><BarChart data={revenue}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name"/><YAxis/><Tooltip/><Bar dataKey="value" fill="#1e58a7" radius={[6, 6, 0, 0]}/></BarChart></ResponsiveContainer></div>
        </div>
        <div className="panel">
          <div className="panel-heading"><div><p className="eyebrow">CONVERSION</p><h2>Purchase Rate by Visitor</h2></div></div>
          <div className="chart-body"><ResponsiveContainer width="100%" height={300}><BarChart data={visitors.map(v => ({ ...v, purchase_percent: +(v.purchase_rate * 100).toFixed(2) }))}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="visitor_type" tick={{ fontSize: 10 }}/><YAxis unit="%"/><Tooltip/><Bar dataKey="purchase_percent" name="Purchase rate" fill="#20a4a1" radius={[6, 6, 0, 0]}/></BarChart></ResponsiveContainer></div>
        </div>
      </section>
      <div className="insight-cards">
        {visitors.map(v => <div className="insight-card" key={v.visitor_type}><span>{v.visitor_type.replace(/_/g, " ")}</span><strong>{(v.purchase_rate * 100).toFixed(1)}%</strong><small>{v.sessions.toLocaleString()} sessions</small></div>)}
      </div>
    </div>
  );
}

function PredictPage() {
  const [session, setSession] = useState<SessionFeatures>(defaultSession);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (key: keyof SessionFeatures, value: string | boolean) => {
    setSession(prev => ({
      ...prev,
      [key]: typeof prev[key] === "number" ? Number(value) : value,
    }));
  };

  const runPrediction = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      setResult(await predictSession(session));
    } catch {
      setError("Prediction failed. Verify the session values and backend status.");
    } finally {
      setLoading(false);
    }
  };

  const field = (key: keyof SessionFeatures, label: string, min = 0, max?: number) => (
    <label className="field" key={key}>
      <span>{label}</span>
      <input type="number" value={String(session[key])} min={min} max={max} step="any" onChange={e => update(key, e.target.value)} />
    </label>
  );

  return (
    <div className="page">
      <header className="page-header"><div><p className="eyebrow">REAL-TIME INFERENCE</p><h1>Predict Purchase Intent</h1></div></header>
      <div className="prediction-layout">
        <form className="panel form-panel" onSubmit={runPrediction}>
          <div className="form-section-title">Browsing activity</div>
          <div className="form-grid">
            {field("Administrative", "Administrative pages")}
            {field("Administrative_Duration", "Administrative duration")}
            {field("Informational", "Informational pages")}
            {field("Informational_Duration", "Informational duration")}
            {field("ProductRelated", "Product-related pages")}
            {field("ProductRelated_Duration", "Product duration")}
          </div>
          <div className="form-section-title">Session signals</div>
          <div className="form-grid">
            {field("BounceRates", "Bounce rate", 0, 1)}
            {field("ExitRates", "Exit rate", 0, 1)}
            {field("PageValues", "Page value")}
            {field("SpecialDay", "Special day", 0, 1)}
            <label className="field"><span>Month</span><select value={session.Month} onChange={e => update("Month", e.target.value)}>{["Jan","Feb","Mar","Apr","May","June","Jul","Aug","Sep","Oct","Nov","Dec"].map(v => <option key={v}>{v}</option>)}</select></label>
            <label className="field"><span>Visitor type</span><select value={session.VisitorType} onChange={e => update("VisitorType", e.target.value)}><option>Returning_Visitor</option><option>New_Visitor</option><option>Other</option></select></label>
          </div>
          <div className="form-section-title">Technical attributes</div>
          <div className="form-grid">
            {field("OperatingSystems", "Operating system", 1)}
            {field("Browser", "Browser", 1)}
            {field("Region", "Region", 1)}
            {field("TrafficType", "Traffic type", 1)}
            <label className="field"><span>Weekend</span><select value={session.Weekend ? "true" : "false"} onChange={e => update("Weekend", e.target.value === "true")}><option value="false">No</option><option value="true">Yes</option></select></label>
          </div>
          {error && <div className="error-state">{error}</div>}
          <button className="primary-button" type="submit" disabled={loading}>{loading ? "Analyzing…" : "Predict purchase"}</button>
        </form>

        <aside className="panel result-panel">
          <p className="eyebrow">PREDICTION RESULT</p>
          {!result ? (
            <div className="empty-result"><CircleGauge size={42}/><h2>Ready for analysis</h2><p>Complete the session form to generate an intent score.</p></div>
          ) : (
            <div className="result-content">
              <div className={`result-badge ${result.prediction ? "positive" : "negative"}`}>{result.prediction_label}</div>
              <h2>{result.prediction ? "Likely to purchase" : "Likely to leave"}</h2>
              {result.purchase_probability !== null && <><div className="probability">{(result.purchase_probability * 100).toFixed(1)}% <span>purchase probability</span></div><div className="probability-track"><div style={{ width: `${result.purchase_probability * 100}%` }}/></div></>}
              <dl><div><dt>Model</dt><dd>{result.model_name}</dd></div><div><dt>Decision threshold</dt><dd>{result.threshold.toFixed(3)}</dd></div></dl>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function PerformancePage() {
  const [performance, setPerformance] = useState<{ model_name: string; threshold: number; test_samples: number; metrics: Record<string, number> } | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getPerformance().then(setPerformance).catch(() => setError("Unable to load model performance."));
  }, []);

  if (error) return <div className="error-state">{error}</div>;
  if (!performance) return <div className="loading-state">Loading evaluation…</div>;
  const metrics = [
    ["PR-AUC", performance.metrics.pr_auc],
    ["ROC-AUC", performance.metrics.roc_auc],
    ["Accuracy", performance.metrics.accuracy],
    ["Precision", performance.metrics.precision],
    ["Recall", performance.metrics.recall],
    ["F1-Score", performance.metrics.f1],
  ];

  return (
    <div className="page">
      <header className="page-header"><div><p className="eyebrow">HELD-OUT EVALUATION</p><h1>Model Performance</h1></div></header>
      <div className="model-banner"><div><span>Selected model</span><strong>{performance.model_name}</strong></div><div><span>Decision threshold</span><strong>{performance.threshold.toFixed(3)}</strong></div><div><span>Test sessions</span><strong>{performance.test_samples.toLocaleString()}</strong></div></div>
      <section className="performance-grid">
        {metrics.map(([label, value]) => <div className="performance-card" key={String(label)}><span>{label}</span><strong>{(Number(value) * 100).toFixed(2)}%</strong><div className="performance-track"><div style={{ width: `${Number(value) * 100}%` }}/></div></div>)}
      </section>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("overview");
  const navigation = [
    ["overview", LayoutDashboard, "Overview"],
    ["insights", BarChart3, "Data Insights"],
    ["predict", CircleGauge, "Purchase Prediction"],
    ["performance", TrendingUp, "Model Performance"],
  ] as const;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">SE</div><div><strong>Smart E-Commerce</strong><span>Purchase Predictor</span></div></div>
        <nav>{navigation.map(([key, Icon, label]) => <button className={page === key ? "active" : ""} key={key} onClick={() => setPage(key)}><Icon size={18}/><span>{label}</span></button>)}</nav>
        <div className="sidebar-footer"><span>Project 2026</span><small>Leakage-safe ML framework</small></div>
      </aside>
      <main className="main-content">
        {page === "overview" && <OverviewPage />}
        {page === "insights" && <InsightsPage />}
        {page === "predict" && <PredictPage />}
        {page === "performance" && <PerformancePage />}
      </main>
    </div>
  );
}
