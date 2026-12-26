
import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import Navbar from "../components/Navbar.jsx";
import KPICard from "../components/KPICard.jsx";
import Loader from "../components/Loader.jsx";
import { endpoints } from "../api/axios.js";

import {
  HiOutlineStar,
  HiOutlineFaceSmile,
  HiOutlineFaceFrown,
  HiOutlineMinusCircle,
  HiOutlineArrowPath,
} from "react-icons/hi2";

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

const tooltipStyle = {
  background: "#111627",
  border: "1px solid #1E2540",
  borderRadius: 10,
  fontSize: 12,
  color: "#F1F5F9",
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const load = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const res = await endpoints.dashboard();

      setData(res.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err?.response?.data?.detail ||
          "Could not reach the API. Please check your connection."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const formatUpdatedTime = () => {
    if (!lastUpdated) return "Not updated yet";

    return lastUpdated.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-w-0 w-full">
      <Navbar
        title="Dashboard"
        subtitle="Live overview of customer sentiment across all reviews"
      />

      <div className="p-4 sm:p-5 md:p-8 space-y-6 md:space-y-8">
        {/* Dashboard Header Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-sm text-ink-muted">
              Monitor customer feedback and business performance.
            </p>

            <p className="text-xs text-ink-faint mt-1">
              Last updated: {formatUpdatedTime()}
            </p>
          </div>

          <button
            type="button"
            onClick={() => load(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-base-border bg-base-card text-sm font-medium text-ink-primary hover:border-accent transition disabled:opacity-50"
          >
            <HiOutlineArrowPath
              className={`w-4 h-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            />
            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </div>

        {loading && <Loader label="Crunching the numbers..." />}

        {!loading && error && (
          <div className="glass p-5 sm:p-6 text-sentiment-negative text-sm rounded-xl">
            {error}

            <button
              onClick={() => load()}
              className="block mt-3 text-accent font-medium hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && data && (
          <>
            {/* KPI Cards */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="show"
              className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 sm:gap-4"
            >
              <KPICard
                label="Total Reviews"
                value={data.kpis.total_reviews}
                tone="accent"
                icon={HiOutlineStar}
              />

              <KPICard
                label="Average Rating"
                value={data.kpis.average_rating}
                suffix="/ 5"
                tone="accent"
                icon={HiOutlineStar}
              />

              <KPICard
                label="Positive"
                value={data.kpis.positive_pct}
                suffix="%"
                tone="positive"
                icon={HiOutlineFaceSmile}
              />

              <KPICard
                label="Negative"
                value={data.kpis.negative_pct}
                suffix="%"
                tone="negative"
                icon={HiOutlineFaceFrown}
              />

              <KPICard
                label="Neutral"
                value={data.kpis.neutral_pct}
                suffix="%"
                tone="neutral"
                icon={HiOutlineMinusCircle}
              />
            </motion.div>

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
              {/* Rating Distribution */}
              <div className="glass p-4 sm:p-6 min-w-0">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-semibold">
                    Rating Distribution
                  </h2>

                  <span className="text-xs text-ink-faint">
                    1–5 Stars
                  </span>
                </div>

                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={data.rating_distribution}
                    margin={{ top: 10, right: 8, left: -15, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#1E2540"
                      vertical={false}
                    />

                    <XAxis
                      dataKey="rating"
                      stroke="#8B92B2"
                      fontSize={12}
                      tickLine={false}
                    />

                    <YAxis
                      stroke="#8B92B2"
                      fontSize={12}
                      allowDecimals={false}
                      tickLine={false}
                    />

                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ fill: "rgba(124,92,255,0.08)" }}
                      formatter={(value) => [
                        `${value} reviews`,
                        "Count",
                      ]}
                      labelFormatter={(label) => `${label} Star Rating`}
                    />

                    <Bar
                      dataKey="count"
                      name="Reviews"
                      fill="#7C5CFF"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={55}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Sentiment Trend */}
              <div className="glass p-4 sm:p-6 min-w-0">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display font-semibold">
                    Sentiment Trend
                  </h2>

                  <span className="text-xs text-ink-faint">
                    Daily reviews
                  </span>
                </div>

                {data.sentiment_trend.length === 0 ? (
                  <p className="text-sm text-ink-muted py-16 text-center">
                    Not enough dated data yet to plot a trend.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart
                      data={data.sentiment_trend}
                      margin={{ top: 10, right: 8, left: -15, bottom: 0 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#1E2540"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="date"
                        stroke="#8B92B2"
                        fontSize={10}
                        tickLine={false}
                        minTickGap={20}
                      />

                      <YAxis
                        stroke="#8B92B2"
                        fontSize={11}
                        allowDecimals={false}
                        tickLine={false}
                      />

                      <Tooltip
                        contentStyle={tooltipStyle}
                        formatter={(value, name) => [
                          `${value} reviews`,
                          name.charAt(0).toUpperCase() + name.slice(1),
                        ]}
                      />

                      <Legend
                        wrapperStyle={{
                          fontSize: 11,
                          paddingTop: 12,
                        }}
                      />

                      <Line
                        type="monotone"
                        dataKey="positive"
                        name="Positive"
                        stroke="#34D399"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                        activeDot={{ r: 6 }}
                      />

                      <Line
                        type="monotone"
                        dataKey="negative"
                        name="Negative"
                        stroke="#FB7185"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                        activeDot={{ r: 6 }}
                      />

                      <Line
                        type="monotone"
                        dataKey="neutral"
                        name="Neutral"
                        stroke="#FBBF24"
                        strokeWidth={2.5}
                        dot={{ r: 3 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Word Cloud Panels */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 sm:gap-6">
              <WordCloudPanel
                title="Top Words in Positive Reviews"
                words={data.top_positive_words}
                tone="positive"
              />

              <WordCloudPanel
                title="Top Words in Negative Reviews"
                words={data.top_negative_words}
                tone="negative"
              />
            </div>

            {/* Recent Reviews */}
            <div className="glass p-4 sm:p-6 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
                <h2 className="font-display font-semibold">
                  Recent Reviews
                </h2>

                <span className="text-xs text-ink-faint">
                  Latest {data.recent_reviews.length} reviews
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-sm">
                  <thead>
                    <tr className="text-left text-ink-muted border-b border-base-border">
                      <th className="py-3 pr-4 font-medium">Review</th>
                      <th className="py-3 pr-4 font-medium">Product</th>
                      <th className="py-3 pr-4 font-medium">Rating</th>
                      <th className="py-3 pr-4 font-medium">Sentiment</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.recent_reviews.map((r) => (
                      <tr
                        key={r.review_id}
                        className="border-b border-base-border/50 hover:bg-white/[0.02] transition"
                      >
                        <td className="py-3 pr-4 max-w-md truncate text-ink-primary">
                          {r.review_text}
                        </td>

                        <td className="py-3 pr-4 text-ink-muted">
                          {r.product_name || "—"}
                        </td>

                        <td className="py-3 pr-4 text-ink-muted whitespace-nowrap">
                          {r.rating ? `${r.rating} ★` : "—"}
                        </td>

                        <td className="py-3 pr-4">
                          <SentimentPill label={r.sentiment_label} />
                        </td>
                      </tr>
                    ))}

                    {data.recent_reviews.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-8 text-center text-ink-muted"
                        >
                          No reviews yet. Try Predict Review or Upload Reviews.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function WordCloudPanel({ title, words = [], tone }) {
  const color =
    tone === "positive"
      ? "text-sentiment-positive"
      : "text-sentiment-negative";

  const bg =
    tone === "positive"
      ? "bg-sentiment-positive/10"
      : "bg-sentiment-negative/10";

  return (
    <div className="glass p-4 sm:p-6 min-w-0">
      <h2 className="font-display font-semibold mb-4">
        {title}
      </h2>

      {words.length === 0 ? (
        <p className="text-sm text-ink-muted py-8 text-center">
          No data yet.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {words.map((w) => (
            <span
              key={w.word}
              className={`px-3 py-1.5 rounded-full text-xs font-mono ${bg} ${color}`}
              style={{
                fontSize: `${Math.min(11 + w.count, 16)}px`,
              }}
            >
              {w.word} · {w.count}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function SentimentPill({ label }) {
  if (!label) {
    return <span className="text-ink-faint text-xs">—</span>;
  }

  const styles = {
    Positive: "bg-sentiment-positive/15 text-sentiment-positive",
    Negative: "bg-sentiment-negative/15 text-sentiment-negative",
    Neutral: "bg-sentiment-neutral/15 text-sentiment-neutral",
  };

  return (
    <span
      className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
        styles[label] || "bg-base-border text-ink-muted"
      }`}
    >
      {label}
    </span>
  );
}
