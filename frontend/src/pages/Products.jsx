import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar.jsx";
import Loader from "../components/Loader.jsx";
import { endpoints } from "../api/axios.js";
import {
  HiOutlineShoppingBag,
  HiOutlineStar,
  HiOutlineSparkles,
} from "react-icons/hi2";

import { HiOutlineSearch } from "react-icons/hi";

export default function Products() {
  const [data, setData] = useState(null);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [compareIds, setCompareIds] = useState([]);
  const [duplicates, setDuplicates] = useState(null);

  useEffect(() => {
    loadProducts();
  }, [category, search]);

  useEffect(() => {
    endpoints.productDuplicateCandidates().then(r => setDuplicates(r.data)).catch(() => setDuplicates(null));
  }, []);

  const selectedProducts = useMemo(() => (data?.products || []).filter(p => compareIds.includes(p.product_id)), [data, compareIds]);
  const toggleCompare = (id) => setCompareIds(current => current.includes(id) ? current.filter(x => x !== id) : current.length < 2 ? [...current, id] : [current[1], id]);

  async function loadProducts() {
    setLoading(true);
    setError("");

    try {
      const response = await endpoints.products({
        category: category || undefined,
        search: search.trim() || undefined,
      });

      setData(response.data);
    } catch (err) {
      setError(
        err?.response?.data?.detail || "Unable to load products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar
        title="Product Catalogue"
        subtitle="Explore products and discover customer feedback"
      />

      <div className="p-6 md:p-8 space-y-6">
        <div className="glass p-6">
          <div className="flex items-center gap-3 mb-2">
            <HiOutlineShoppingBag className="text-accent" size={23} />
            <h2 className="font-display font-semibold text-lg">
              Explore Products
            </h2>
          </div>

          <p className="text-sm text-ink-muted mb-5">
            Browse products using customer ratings and sentiment insights.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="relative">
              <HiOutlineSearch
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint"
                size={18}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-base-bg/50 border border-base-border text-sm text-ink-primary outline-none focus:border-accent"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-base-bg/50 border border-base-border text-sm text-ink-primary outline-none focus:border-accent"
            >
              <option value="">All Categories</option>
              {(data?.categories || []).map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading && <Loader label="Loading product catalogue..." />}

        {!loading && error && (
          <div className="glass p-6 text-sm text-sentiment-negative">
            {error}
            <button
              onClick={loadProducts}
              className="ml-3 underline"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && data && (
          <>
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-muted">
                Showing <span className="text-ink-primary font-semibold">{data.total}</span> products
              </p>
              <span className="text-xs text-ink-faint">
                Customer review analytics
              </span>
            </div>

            {data.products.length === 0 ? (
              <div className="glass p-10 text-center">
                <HiOutlineShoppingBag
                  size={35}
                  className="mx-auto mb-3 text-ink-faint"
                />
                <p className="font-medium text-ink-primary">
                  No products found
                </p>
                <p className="text-sm text-ink-muted mt-1">
                  Try another search term or category.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {data.products.map((product, index) => (
                  <motion.div
                    key={product.product_id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.025 }}
                    className="glass p-5 space-y-4 hover:border-accent/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs text-ink-muted flex items-center gap-2"><input type="checkbox" checked={compareIds.includes(product.product_id)} onChange={() => toggleCompare(product.product_id)} /> Compare</label>
                      <span className="text-[11px] text-ink-faint">Select up to 2</span>
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="w-11 h-11 rounded-xl bg-accent/10 text-accent flex items-center justify-center">
                        <HiOutlineShoppingBag size={22} />
                      </div>
                      <span className="text-xs px-3 py-1 rounded-full bg-accent/10 text-accent">
                        {product.category || "Uncategorized"}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display font-semibold text-lg text-ink-primary">
                        {product.product_name}
                      </h3>
                      <p className="text-xs text-ink-faint mt-1">
                        {product.brand || "Product"}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-y border-base-border py-3">
                      <div>
                        <div className="flex items-center gap-1 text-sentiment-neutral">
                          <HiOutlineStar size={17} />
                          <span className="font-semibold text-ink-primary">
                            {Number(product.average_rating || 0).toFixed(2)}
                          </span>
                          <span className="text-xs text-ink-faint">/ 5</span>
                        </div>
                        <p className="text-xs text-ink-faint mt-1">
                          Average rating
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-semibold text-ink-primary">
                          {product.review_count}
                        </p>
                        <p className="text-xs text-ink-faint">Reviews</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-sentiment-positive">Positive</span>
                        <span className="text-ink-primary">
                          {Number(product.positive_percentage || 0).toFixed(1)}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-base-border overflow-hidden">
                        <div
                          className="h-full bg-sentiment-positive rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              Math.max(0, Number(product.positive_percentage) || 0)
                            )}%`,
                          }}
                        />
                      </div>

                      <div className="flex justify-between text-xs">
                        <span className="text-sentiment-negative">Negative</span>
                        <span className="text-ink-primary">
                          {Number(product.negative_percentage || 0).toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-ink-faint">
                      <HiOutlineSparkles className="text-accent" size={16} />
                      Sentiment-based product insights
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
            {selectedProducts.length === 2 && <section className="glass p-5 space-y-3">
              <h2 className="font-display font-semibold text-ink-primary">Product Comparison</h2>
              <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-sm"><thead><tr className="text-left text-ink-muted"><th className="p-2">Metric</th>{selectedProducts.map(p => <th className="p-2" key={p.product_id}>{p.product_name}</th>)}</tr></thead><tbody>{[["Category",p=>p.category||"—"],["Average rating",p=>`${Number(p.average_rating||0).toFixed(2)} / 5`],["Review count",p=>p.review_count],["Positive reviews",p=>`${Number(p.positive_percentage||0).toFixed(1)}%`],["Negative reviews",p=>`${Number(p.negative_percentage||0).toFixed(1)}%`],["Neutral reviews",p=>`${Number(p.neutral_percentage||0).toFixed(1)}%`]].map(([label,fn])=><tr className="border-t border-base-border" key={label}><td className="p-2 text-ink-muted">{label}</td>{selectedProducts.map(p=><td className="p-2 font-medium" key={p.product_id}>{fn(p)}</td>)}</tr>)}</tbody></table></div>
            </section>}
            {duplicates?.candidates?.length > 0 && <section className="glass p-5 space-y-3"><div><h2 className="font-display font-semibold text-ink-primary">Possible Duplicate Product Names</h2><p className="text-xs text-ink-muted mt-1">Similarity suggestions only. Review manually; no products are merged automatically.</p></div><div className="space-y-2">{duplicates.candidates.slice(0,8).map((item,i)=><div key={i} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 border-b border-base-border/60 pb-2 text-sm"><span className="text-ink-primary">{item.product_a} <span className="text-ink-faint">↔</span> {item.product_b}</span><span className="text-xs text-ink-muted">{item.similarity}% similar · verify manually</span></div>)}</div></section>}
          </>
        )}
      </div>
    </div>
  );
}