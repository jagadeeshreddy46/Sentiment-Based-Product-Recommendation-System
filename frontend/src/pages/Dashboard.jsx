import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import Navbar from "../components/Navbar.jsx";
import KPICard from "../components/KPICard.jsx";
import Loader from "../components/Loader.jsx";
import { endpoints } from "../api/axios.js";
import { HiOutlineStar, HiOutlineFaceSmile, HiOutlineFaceFrown, HiOutlineMinusCircle, HiOutlineArrowPath } from "react-icons/hi2";

const tooltipStyle = { background: "#111627", border: "1px solid #1E2540", borderRadius: 10, fontSize: 12, color: "#F1F5F9" };
const sentimentColors = { Positive: "#34D399", Negative: "#FB7185", Neutral: "#FBBF24" };
const chartCard = "glass p-4 sm:p-6 min-w-0";
const selectClass = "w-full rounded-xl border border-base-border bg-base-card px-3 py-2.5 text-sm text-ink-primary outline-none focus:border-accent";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [period, setPeriod] = useState("all");
  const [category, setCategory] = useState("all");
  const [product, setProduct] = useState("all");
  const [sentiment, setSentiment] = useState("all");
  const [rating, setRating] = useState("all");

  const load = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const res = await endpoints.dashboard();
      setData(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not reach the API. Please check your connection.");
    } finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { load(); }, [load]);
  const allReviews = data?.all_reviews?.length ? data.all_reviews : (data?.recent_reviews || []);
  const categories = useMemo(() => [...new Set(allReviews.map(r => r.category).filter(Boolean))].sort(), [allReviews]);
  const products = useMemo(() => [...new Set(allReviews.map(r => r.product_name).filter(Boolean))].sort(), [allReviews]);

  const filtered = useMemo(() => {
    const now = new Date();
    const days = period === "today" ? 1 : period === "7d" ? 7 : period === "30d" ? 30 : period === "90d" ? 90 : period === "365d" ? 365 : null;
    return allReviews.filter(r => {
      const d = r.review_date ? new Date(r.review_date) : null;
      if (days && (!d || Number.isNaN(d.getTime()) || d > now || (period === "today" ? d.toDateString() !== now.toDateString() : (now - d) > days * 86400000))) return false;
      if (category !== "all" && r.category !== category) return false;
      if (product !== "all" && r.product_name !== product) return false;
      if (sentiment !== "all" && r.sentiment_label !== sentiment) return false;
      if (rating !== "all" && String(r.rating) !== rating) return false;
      return true;
    });
  }, [allReviews, period, category, product, sentiment, rating]);

  const stats = useMemo(() => {
    const count = filtered.length;
    const labels = { Positive: 0, Negative: 0, Neutral: 0 };
    const ratings = [1, 2, 3, 4, 5].map(n => ({ rating: `${n}★`, count: filtered.filter(r => Number(r.rating) === n).length }));
    filtered.forEach(r => { if (labels[r.sentiment_label] !== undefined) labels[r.sentiment_label] += 1; });
    const rated = filtered.filter(r => Number(r.rating) > 0);
    const avg = rated.length ? rated.reduce((sum, r) => sum + Number(r.rating), 0) / rated.length : 0;
    const pct = key => count ? Number((labels[key] * 100 / count).toFixed(1)) : 0;
    const sentimentMix = Object.entries(labels).map(([name, value]) => ({ name, value }));

    const monthMap = {};
    filtered.forEach(r => {
      if (!r.review_date) return;
      const d = new Date(r.review_date); if (Number.isNaN(d.getTime())) return;
      const key = d.toLocaleString("en", { month: "short", year: "2-digit" });
      monthMap[key] ||= { month: key, sort: new Date(d.getFullYear(), d.getMonth(), 1).getTime(), Positive: 0, Negative: 0, Neutral: 0 };
      if (monthMap[key][r.sentiment_label] !== undefined) monthMap[key][r.sentiment_label] += 1;
    });
    const trend = Object.values(monthMap).sort((a, b) => a.sort - b.sort);

    const catMap = {};
    filtered.forEach(r => {
      const key = r.category || "Uncategorised";
      catMap[key] ||= { category: key, Positive: 0, Negative: 0, Neutral: 0, total: 0, ratingTotal: 0, rated: 0 };
      catMap[key].total += 1;
      if (catMap[key][r.sentiment_label] !== undefined) catMap[key][r.sentiment_label] += 1;
      if (Number(r.rating) > 0) { catMap[key].ratingTotal += Number(r.rating); catMap[key].rated += 1; }
    });
    const categoryRows = Object.values(catMap).sort((a, b) => b.total - a.total);

    const productMap = {};
    filtered.forEach(r => {
      const key = r.product_name || "Unknown product";
      productMap[key] ||= { product: key, total: 0, sum: 0, rated: 0 };
      productMap[key].total += 1;
      if (Number(r.rating) > 0) { productMap[key].sum += Number(r.rating); productMap[key].rated += 1; }
    });
    const productRows = Object.values(productMap).filter(p => p.rated).map(p => ({ product: p.product, average: Number((p.sum / p.rated).toFixed(2)), reviews: p.total })).sort((a, b) => b.average - a.average || b.reviews - a.reviews).slice(0, 8);
    const volumeRows = categoryRows.slice(0, 8).map(c => ({ category: c.category, reviews: c.total }));
    const recent = [...filtered].sort((a, b) => new Date(b.review_date || 0) - new Date(a.review_date || 0)).slice(0, 20);
    return { count, avg: Number(avg.toFixed(2)), pct, labels, ratings, sentimentMix, trend, categoryRows, productRows, volumeRows, recent };
  }, [filtered]);

  const resetFilters = () => { setPeriod("all"); setCategory("all"); setProduct("all"); setSentiment("all"); setRating("all"); };
  const exportCSV = () => {
    const rows = [["Review ID", "Review", "Product", "Category", "Rating", "Sentiment", "Date"], ...filtered.map(r => [r.review_id, r.review_text, r.product_name, r.category, r.rating, r.sentiment_label, r.review_date])];
    const csv = rows.map(row => row.map(v => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "sentimentai-filtered-reviews.csv"; a.click(); URL.revokeObjectURL(url);
  };

  return <div className="min-w-0 w-full">
    <Navbar title="Dashboard" subtitle="Customer sentiment and product performance overview" />
    <div className="p-4 sm:p-5 md:p-8 space-y-6 md:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div><p className="text-sm text-ink-muted">Explore review performance with interactive filters.</p><p className="text-xs text-ink-faint mt-1">Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "Not updated yet"}</p></div>
        <div className="flex gap-2"><button onClick={exportCSV} disabled={!filtered.length} className="px-4 py-2.5 rounded-xl border border-base-border bg-base-card text-sm hover:border-accent disabled:opacity-40">Export filtered CSV</button><button onClick={() => load(true)} disabled={loading || refreshing} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-base-border bg-base-card text-sm hover:border-accent disabled:opacity-50"><HiOutlineArrowPath className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />Refresh</button></div>
      </div>
      {loading && <Loader label="Loading dashboard analytics..." />}
      {!loading && error && <div className="glass p-5 text-sentiment-negative text-sm rounded-xl">{error}<button onClick={() => load()} className="block mt-3 text-accent">Try again</button></div>}
      {!loading && data && <>
        <section className="glass p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-3"><div><h2 className="font-display font-semibold">Dashboard Filters</h2><p className="text-xs text-ink-faint mt-1">All six charts, KPI cards and recent reviews respond to these filters.</p></div><button onClick={resetFilters} className="text-sm text-accent hover:underline whitespace-nowrap">Reset filters</button></div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <FilterSelect label="Date range" value={period} onChange={setPeriod} options={[["all", "All time"], ["today", "Today"], ["7d", "Last 7 days"], ["30d", "Last 30 days"], ["90d", "Last 90 days"], ["365d", "Last 12 months"]]} />
            <FilterSelect label="Category" value={category} onChange={setCategory} options={[["all", "All categories"], ...categories.map(v => [v, v])]} />
            <FilterSelect label="Product" value={product} onChange={setProduct} options={[["all", "All products"], ...products.map(v => [v, v])]} />
            <FilterSelect label="Sentiment" value={sentiment} onChange={setSentiment} options={[["all", "All sentiments"], ["Positive", "Positive"], ["Negative", "Negative"], ["Neutral", "Neutral"]]} />
            <FilterSelect label="Rating" value={rating} onChange={setRating} options={[["all", "All ratings"], ...[1,2,3,4,5].map(v => [String(v), `${v} star${v > 1 ? "s" : ""}`])]} />
          </div>
          <p className="text-xs text-ink-faint">Showing {stats.count.toLocaleString()} of {allReviews.length.toLocaleString()} reviews</p>
        </section>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4">
          <KPICard label="Total Reviews" value={stats.count} tone="accent" icon={HiOutlineStar} />
          <KPICard label="Average Rating" value={stats.avg} suffix="/ 5" tone="accent" icon={HiOutlineStar} />
          <KPICard label="Positive" value={stats.pct("Positive")} suffix="%" tone="positive" icon={HiOutlineFaceSmile} />
          <KPICard label="Negative" value={stats.pct("Negative")} suffix="%" tone="negative" icon={HiOutlineFaceFrown} />
          <KPICard label="Neutral" value={stats.pct("Neutral")} suffix="%" tone="neutral" icon={HiOutlineMinusCircle} />
        </motion.div>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
          <ChartCard title="Sentiment Distribution" subtitle="Share of positive, negative and neutral reviews"><ResponsiveContainer width="100%" height={270}><PieChart><Pie data={stats.sentimentMix} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={3} onClick={v => setSentiment(v.name)}>{stats.sentimentMix.map(entry => <Cell key={entry.name} fill={sentimentColors[entry.name]} />)}</Pie><Tooltip contentStyle={tooltipStyle} formatter={(v, n) => [`${v} reviews`, n]} /><Legend /></PieChart></ResponsiveContainer></ChartCard>
          <ChartCard title="Rating Distribution" subtitle="Select a bar to filter by star rating"><ResponsiveContainer width="100%" height={270}><BarChart data={stats.ratings} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} onClick={e => { const label = e?.activeLabel; if (label) setRating(String(label).replace("★", "")); }}><CartesianGrid strokeDasharray="3 3" stroke="#1E2540" vertical={false} /><XAxis dataKey="rating" stroke="#8B92B2" fontSize={12} /><YAxis stroke="#8B92B2" allowDecimals={false} fontSize={11} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="count" name="Reviews" fill="#7C5CFF" radius={[6,6,0,0]} /></BarChart></ResponsiveContainer></ChartCard>
          <ChartCard title="Monthly Sentiment Trend" subtitle="How customer sentiment changes over time"><ResponsiveContainer width="100%" height={280}><LineChart data={stats.trend} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}><CartesianGrid strokeDasharray="3 3" stroke="#1E2540" vertical={false} /><XAxis dataKey="month" stroke="#8B92B2" fontSize={11} /><YAxis stroke="#8B92B2" allowDecimals={false} fontSize={11} /><Tooltip contentStyle={tooltipStyle} /><Legend /><Line type="monotone" dataKey="Positive" stroke={sentimentColors.Positive} strokeWidth={2.5} dot={false} /><Line type="monotone" dataKey="Negative" stroke={sentimentColors.Negative} strokeWidth={2.5} dot={false} /><Line type="monotone" dataKey="Neutral" stroke={sentimentColors.Neutral} strokeWidth={2.5} dot={false} /></LineChart></ResponsiveContainer></ChartCard>
          <ChartCard title="Category-wise Sentiment" subtitle="Compare positive, negative and neutral feedback by category"><ResponsiveContainer width="100%" height={280}><BarChart data={stats.categoryRows.slice(0, 10)} margin={{ top: 8, right: 8, left: -18, bottom: 35 }}><CartesianGrid strokeDasharray="3 3" stroke="#1E2540" vertical={false} /><XAxis dataKey="category" stroke="#8B92B2" fontSize={10} angle={-22} textAnchor="end" interval={0} /><YAxis stroke="#8B92B2" allowDecimals={false} fontSize={11} /><Tooltip contentStyle={tooltipStyle} /><Legend /><Bar dataKey="Positive" stackId="sentiment" fill={sentimentColors.Positive} onClick={entry => setCategory(entry.category)} /><Bar dataKey="Neutral" stackId="sentiment" fill={sentimentColors.Neutral} /><Bar dataKey="Negative" stackId="sentiment" fill={sentimentColors.Negative} /></BarChart></ResponsiveContainer></ChartCard>
          <ChartCard title="Top Products by Average Rating" subtitle="Highest-rated products in the filtered dataset"><ResponsiveContainer width="100%" height={300}><BarChart data={stats.productRows} layout="vertical" margin={{ top: 5, right: 18, left: 12, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" stroke="#1E2540" horizontal={false} /><XAxis type="number" domain={[0,5]} stroke="#8B92B2" fontSize={11} /><YAxis type="category" dataKey="product" width={145} stroke="#8B92B2" fontSize={10} tick={{ width: 140 }} /><Tooltip contentStyle={tooltipStyle} formatter={(v, n, p) => [v, "Average rating"]} /><Bar dataKey="average" name="Average rating" fill="#38BDF8" radius={[0,6,6,0]} onClick={entry => setProduct(entry.product)} /></BarChart></ResponsiveContainer></ChartCard>
          <ChartCard title="Review Volume by Category" subtitle="Categories generating the most customer feedback"><ResponsiveContainer width="100%" height={300}><BarChart data={stats.volumeRows} layout="vertical" margin={{ top: 5, right: 18, left: 12, bottom: 5 }}><CartesianGrid strokeDasharray="3 3" stroke="#1E2540" horizontal={false} /><XAxis type="number" stroke="#8B92B2" allowDecimals={false} fontSize={11} /><YAxis type="category" dataKey="category" width={125} stroke="#8B92B2" fontSize={10} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="reviews" name="Reviews" fill="#A78BFA" radius={[0,6,6,0]} /></BarChart></ResponsiveContainer></ChartCard>
        </div>
        <section className={chartCard}>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4"><div><h2 className="font-display font-semibold">Recent Reviews</h2><p className="text-xs text-ink-faint mt-1">Latest matching customer feedback</p></div><span className="text-xs text-ink-faint">Latest {stats.recent.length} of {stats.count}</span></div>
          <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-sm"><thead><tr className="text-left text-ink-muted border-b border-base-border"><th className="py-3 pr-4 font-medium">Review</th><th className="py-3 pr-4 font-medium">Product</th><th className="py-3 pr-4 font-medium">Category</th><th className="py-3 pr-4 font-medium">Rating</th><th className="py-3 pr-4 font-medium">Sentiment</th></tr></thead><tbody>{stats.recent.map(r => <tr key={r.review_id} className="border-b border-base-border/50 hover:bg-white/[0.02]"><td className="py-3 pr-4 max-w-md truncate text-ink-primary">{r.review_text}</td><td className="py-3 pr-4 text-ink-muted">{r.product_name || "—"}</td><td className="py-3 pr-4 text-ink-muted">{r.category || "—"}</td><td className="py-3 pr-4 text-ink-muted">{r.rating ? `${r.rating} ★` : "—"}</td><td className="py-3 pr-4"><SentimentPill label={r.sentiment_label} /></td></tr>)}{!stats.recent.length && <tr><td colSpan={5} className="py-8 text-center text-ink-muted">No reviews match the selected filters.</td></tr>}</tbody></table></div>
        </section>
      </>}
    </div>
  </div>;
}

function FilterSelect({ label, value, onChange, options }) { return <label className="block"><span className="block text-xs text-ink-muted mb-1.5">{label}</span><select className={selectClass} value={value} onChange={e => onChange(e.target.value)}>{options.map(([v, text]) => <option key={v} value={v}>{text}</option>)}</select></label>; }
function ChartCard({ title, subtitle, children }) { return <section className={chartCard}><div className="mb-3"><h2 className="font-display font-semibold">{title}</h2><p className="text-xs text-ink-faint mt-1">{subtitle}</p></div>{children}</section>; }
function SentimentPill({ label }) { const styles = { Positive: "bg-sentiment-positive/15 text-sentiment-positive", Negative: "bg-sentiment-negative/15 text-sentiment-negative", Neutral: "bg-sentiment-neutral/15 text-sentiment-neutral" }; return <span className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${styles[label] || "bg-base-border text-ink-muted"}`}>{label || "—"}</span>; }
