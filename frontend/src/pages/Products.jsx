import React, { useEffect, useState } from "react";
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

  useEffect(() => {
    loadProducts();
  }, [category, search]);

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
          </>
        )}
      </div>
    </div>
  );
}