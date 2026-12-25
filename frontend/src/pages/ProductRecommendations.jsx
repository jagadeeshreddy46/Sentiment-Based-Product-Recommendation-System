import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Navbar from "../components/Navbar.jsx";
import Loader from "../components/Loader.jsx";
import { endpoints } from "../api/axios.js";
import {
    HiOutlineSparkles,
    HiOutlineStar,
} from "react-icons/hi2";

import { HiOutlineTrendingUp, HiOutlineChatAlt2 } from "react-icons/hi";

export default function ProductRecommendations() {
    const [data, setData] = useState(null);
    const [category, setCategory] = useState("");
    const [limit, setLimit] = useState(10);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadRecommendations();
    }, [category, limit]);

    async function loadRecommendations() {
        setLoading(true);
        setError("");

        try {
            const response = await endpoints.productRecommendations({
                category: category || undefined,
                limit,
            });

            setData(response.data);
        } catch (err) {
            setError(
                err?.response?.data?.detail ||
                "Unable to generate product recommendations."
            );
        } finally {
            setLoading(false);
        }
    }

    const categories = [
        "Beauty",
        "Books",
        "Clothing",
        "Electronics",
        "Home & Kitchen",
        "Sports",
    ];

    return (
        <div className="min-h-screen">
            <Navbar
                title="Product Recommendations"
                subtitle="Products ranked using customer ratings and sentiment analysis"
            />

            <div className="p-6 md:p-8 space-y-6">
                <div className="glass p-6 border border-accent/20">
                    <div className="flex items-center gap-3 mb-2">
                        <HiOutlineSparkles size={23} className="text-accent" />
                        <h2 className="font-display font-semibold text-lg">
                            Intelligent Recommendation Engine
                        </h2>
                    </div>

                    <p className="text-sm text-ink-muted leading-relaxed">
                        Products are ranked using Bayesian rating, positive review ratio,
                        sentiment balance and review confidence. Rankings use available
                        customer review data rather than individual purchase histories.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
                        <div>
                            <label className="block text-xs text-ink-muted mb-2">
                                Filter by category
                            </label>

                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-4 py-3 rounded-xl bg-base-bg/50 border border-base-border text-sm text-ink-primary outline-none focus:border-accent"
                            >
                                <option value="">All Categories</option>

                                {categories.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs text-ink-muted mb-2">
                                Number of recommendations
                            </label>

                            <select
                                value={limit}
                                onChange={(e) => setLimit(Number(e.target.value))}
                                className="w-full px-4 py-3 rounded-xl bg-base-bg/50 border border-base-border text-sm text-ink-primary outline-none focus:border-accent"
                            >
                                {[5, 10, 15, 20, 30, 50].map((number) => (
                                    <option key={number} value={number}>
                                        Top {number}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {loading && (
                    <Loader label="Calculating product rankings..." />
                )}

                {!loading && error && (
                    <div className="glass p-6 text-sm text-sentiment-negative">
                        {error}
                        <button
                            onClick={loadRecommendations}
                            className="ml-3 underline"
                        >
                            Retry
                        </button>
                    </div>
                )}

                {!loading && data && (
                    <>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="font-display font-semibold text-lg">
                                    Recommended Products
                                </h2>

                                <p className="text-xs text-ink-faint mt-1">
                                    {data.total} products in this result
                                </p>
                            </div>

                            <span className="px-3 py-2 rounded-xl bg-accent/10 text-accent text-xs font-medium">
                                Sentiment-powered ranking
                            </span>
                        </div>

                        {data.recommendations.length === 0 ? (
                            <div className="glass p-8 text-center text-sm text-ink-muted">
                                No recommendations available for this category.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {data.recommendations.map((product, index) => (
                                    <motion.div
                                        key={product.product_id}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: index * 0.04 }}
                                        className="glass p-5 md:p-6"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                                            <div className="flex gap-4">
                                                <div className="w-12 h-12 shrink-0 rounded-xl bg-accent/10 text-accent flex items-center justify-center font-display font-bold">
                                                    #{index + 1}
                                                </div>

                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="font-display font-semibold text-lg text-ink-primary">
                                                            {product.product_name}
                                                        </h3>

                                                        <span className="text-xs px-2.5 py-1 rounded-full bg-accent/10 text-accent">
                                                            {product.category || "Uncategorized"}
                                                        </span>
                                                    </div>

                                                    <p className="text-xs text-ink-faint mt-1">
                                                        {product.brand || "Product"}
                                                    </p>

                                                    <p className="text-sm text-ink-muted mt-3 leading-relaxed">
                                                        {product.explanation}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="md:text-right shrink-0">
                                                <p className="text-2xl font-display font-bold text-accent">
                                                    {Number(product.recommendation_score).toFixed(2)}%
                                                </p>

                                                <p className="text-xs text-ink-faint">
                                                    Recommendation score
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-5 pt-5 border-t border-base-border">
                                            <div>
                                                <div className="flex items-center gap-1 text-sentiment-neutral">
                                                    <HiOutlineStar size={16} />

                                                    <span className="font-semibold text-ink-primary">
                                                        {Number(product.average_rating).toFixed(2)}
                                                    </span>
                                                </div>

                                                <p className="text-xs text-ink-faint mt-1">
                                                    Average rating
                                                </p>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-1 text-sentiment-positive">
                                                    <HiOutlineTrendingUp size={16} />

                                                    <span className="font-semibold text-ink-primary">
                                                        {Number(product.positive_percentage).toFixed(1)}%
                                                    </span>
                                                </div>

                                                <p className="text-xs text-ink-faint mt-1">
                                                    Positive reviews
                                                </p>
                                            </div>

                                            <div>
                                                <div className="flex items-center gap-1 text-accent">
                                                    <HiOutlineChatAlt2 size={16} />

                                                    <span className="font-semibold text-ink-primary">
                                                        {product.review_count}
                                                    </span>
                                                </div>

                                                <p className="text-xs text-ink-faint mt-1">
                                                    Total reviews
                                                </p>
                                            </div>

                                            <div>
                                                <p className="font-semibold text-ink-primary">
                                                    {Number(
                                                        product.review_confidence
                                                    ).toFixed(0)}%
                                                </p>

                                                <p className="text-xs text-ink-faint mt-1">
                                                    Review confidence
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4">
                                            <div className="flex justify-between text-xs mb-2">
                                                <span className="text-ink-muted">
                                                    Positive sentiment
                                                </span>

                                                <span className="text-sentiment-positive">
                                                    {Number(product.positive_percentage).toFixed(1)}%
                                                </span>
                                            </div>

                                            <div className="h-2 rounded-full bg-base-border overflow-hidden">
                                                <div
                                                    className="h-full bg-sentiment-positive rounded-full"
                                                    style={{
                                                        width: `${Math.min(
                                                            100,
                                                            Math.max(
                                                                0,
                                                                Number(product.positive_percentage) || 0
                                                            )
                                                        )}%`,
                                                    }}
                                                />
                                            </div>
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