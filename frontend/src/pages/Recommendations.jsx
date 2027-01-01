import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar.jsx";
import Loader from "../components/Loader.jsx";
import { endpoints } from "../api/axios.js";
import { HiOutlineSparkles, HiOutlineLightBulb } from "react-icons/hi2";

function downloadCsv(filename, rows) {
  if (!rows?.length) return;
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const escape = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const csv = [columns.map(escape).join(","), ...rows.map((row) => columns.map((key) => escape(row[key])).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a"); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
}

export default function Recommendations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [aspects, setAspects] = useState([]);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [res, aspectRes, overviewRes] = await Promise.all([endpoints.recommendations(), endpoints.aspectInsights(), endpoints.businessOverview()]);
      setData(res.data);
      setAspects(aspectRes.data.aspects || []);
      setOverview(overviewRes.data);
    } catch (err) {
      setError(err?.response?.data?.detail || "Could not load recommendations.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Navbar
        title="Recommendations"
        subtitle="AI-style executive summary and rule-based action items"
      />

      <div className="p-6 md:p-8 space-y-6">
        {loading && <Loader label="Generating insights..." />}

        {!loading && error && (
          <div className="glass p-6 text-sentiment-negative text-sm">{error}</div>
        )}

        {!loading && data && (
          <>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass p-6 border border-accent/20"
            >
              <div className="flex items-center gap-2 mb-3 text-accent">
                <HiOutlineSparkles size={18} />
                <h2 className="font-display font-semibold">Executive Summary</h2>
              </div>
              <p className="text-sm text-ink-primary leading-relaxed">
                {data.executive_summary}
              </p>
              <p className="text-xs text-ink-faint mt-4">
                Generated {new Date(data.generated_at).toLocaleString()}
              </p>
            </motion.div>

            <div className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <HiOutlineSparkles size={18} className="text-accent" />
                <h2 className="font-display font-semibold">Aspect Sentiment Insights</h2>
              </div>
              <p className="text-xs text-ink-muted mb-4">Review themes are identified using transparent keyword matching and grouped by the sentiment labels in the active dataset.</p>
              {aspects.length === 0 ? <p className="text-sm text-ink-muted">No aspect-related review themes found yet.</p> : <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">{aspects.map((item) => <div key={item.aspect} className="rounded-xl border border-base-border bg-base-bg/40 p-4"><div className="flex justify-between gap-2"><h3 className="font-medium text-sm">{item.aspect}</h3><span className="text-xs text-ink-muted">{item.total_reviews} reviews</span></div><div className="flex h-2 overflow-hidden rounded-full bg-base-border mt-3"><span className="bg-sentiment-positive" style={{ width: `${item.positive_pct}%` }} /><span className="bg-sentiment-neutral" style={{ width: `${item.neutral_pct}%` }} /><span className="bg-sentiment-negative" style={{ width: `${item.negative_pct}%` }} /></div><div className="flex justify-between text-[11px] mt-2"><span className="text-sentiment-positive">+{item.positive_pct}%</span><span className="text-sentiment-neutral">~{item.neutral_pct}%</span><span className="text-sentiment-negative">-{item.negative_pct}%</span></div></div>)}</div>}
            </div>

            {overview && <div className="flex flex-wrap gap-2">
              <button onClick={() => downloadCsv("sentimentai_category_performance.csv", overview.category_performance)} className="rounded-lg border border-base-border px-3 py-2 text-xs font-medium hover:border-accent">Export category insights CSV</button>
              <button onClick={() => downloadCsv("sentimentai_product_performance.csv", overview.product_performance)} className="rounded-lg border border-base-border px-3 py-2 text-xs font-medium hover:border-accent">Export product insights CSV</button>
              <button onClick={() => downloadCsv("sentimentai_rating_sentiment_mismatches.csv", overview.rating_sentiment_mismatches)} className="rounded-lg border border-base-border px-3 py-2 text-xs font-medium hover:border-accent">Export mismatch report CSV</button>
            </div>}
            {overview && <div className="space-y-5">
              <section className="glass p-6"><h2 className="font-display font-semibold mb-1">Category Performance</h2><p className="text-xs text-ink-muted mb-4">Sentiment and average rating by product category.</p><div className="space-y-4">{overview.category_performance.map(x=><div key={x.name}><div className="flex justify-between text-sm"><span>{x.name}</span><span className="text-ink-muted">{x.reviews} reviews · ★ {x.average_rating}</span></div><div className="h-2 rounded-full bg-base-border overflow-hidden flex mt-2"><span className="bg-sentiment-positive" style={{width:`${x.positive_pct}%`}}/><span className="bg-sentiment-neutral" style={{width:`${x.neutral_pct}%`}}/><span className="bg-sentiment-negative" style={{width:`${x.negative_pct}%`}}/></div></div>)}</div></section>
              <section className="glass p-6"><h2 className="font-display font-semibold mb-1">Negative Review Themes</h2><p className="text-xs text-ink-muted mb-4">Keyword-based complaint signals; themes can overlap.</p><div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">{overview.negative_review_themes.map(x=><div className="rounded-xl border border-base-border p-4" key={x.theme}><p className="text-sm text-ink-muted">{x.theme}</p><p className="text-2xl font-bold mt-1">{x.mentions}</p><p className="text-xs text-ink-faint">matching negative reviews</p></div>)}</div></section>
              <section className="glass p-6"><h2 className="font-display font-semibold mb-1">Rating & Sentiment Mismatches</h2><p className="text-xs text-ink-muted mb-4">High ratings with negative sentiment, or low ratings with positive sentiment, may need manual review.</p>{overview.rating_sentiment_mismatches.length===0?<p className="text-sm text-ink-muted">No mismatches detected.</p>:<div className="space-y-3">{overview.rating_sentiment_mismatches.slice(0,8).map((x,i)=><div key={i} className="rounded-xl border border-base-border p-3"><div className="flex justify-between gap-3 text-xs"><b>{x.product}</b><span>★ {x.rating} · {x.sentiment}</span></div><p className="text-sm mt-2 text-ink-muted">{x.review}</p></div>)}</div>}</section>
            </div>}

            <div className="glass p-6">
              <div className="flex items-center gap-2 mb-4">
                <HiOutlineLightBulb size={18} className="text-sentiment-neutral" />
                <h2 className="font-display font-semibold">Business Recommendations</h2>
              </div>
              {data.recommendations.length === 0 ? (
                <p className="text-sm text-ink-muted">
                  No recommendations yet -- classify or upload some reviews first.
                </p>
              ) : (
                <ol className="space-y-3">
                  {data.recommendations.map((rec, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="flex gap-3 text-sm bg-base-bg/40 border border-base-border rounded-xl p-4"
                    >
                      <span className="font-mono text-accent shrink-0">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-ink-primary">{rec}</span>
                    </motion.li>
                  ))}
                </ol>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
