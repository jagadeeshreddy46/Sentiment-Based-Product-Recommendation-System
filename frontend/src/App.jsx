import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Sidebar from "./components/Sidebar.jsx";
import { GuestRoute, ProtectedRoute } from "./components/RouteGuards.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import PredictReview from "./pages/PredictReview.jsx";
import UploadReviews from "./pages/UploadReviews.jsx";
import Recommendations from "./pages/Recommendations.jsx";
import Products from "./pages/Products.jsx";
import ProductRecommendations from "./pages/ProductRecommendations.jsx";
import ModelPerformance from "./pages/ModelPerformance.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import { endpoints } from "./api/axios.js";

function AppShell({ children }) {
  const [dataset, setDataset] = useState(null);
  useEffect(() => {
    let active = true;
    const load = () => endpoints.datasetStatus().then((res) => active && setDataset(res.data)).catch(() => {});
    load();
    window.addEventListener("dataset:updated", load);
    return () => { active = false; window.removeEventListener("dataset:updated", load); };
  }, []);
  return <div className="flex h-screen overflow-hidden"><Sidebar /><main className="flex-1 min-w-0 overflow-y-auto pt-16 md:pt-0">
    {dataset?.demo_active && <div className="mx-4 mt-4 md:mx-8 rounded-xl border border-accent/25 bg-accent/5 px-4 py-3 text-sm text-ink-primary">You're viewing the SentimentAI sample dataset ({dataset.demo_reviews} demo reviews). Upload your CSV or Excel reviews to replace the starter sample with your review data.</div>}
    {children}
  </main></div>;
}
function Workspace({ children }) {
  return <ProtectedRoute><AppShell>{children}</AppShell></ProtectedRoute>;
}
export default function App() {
  return <Routes>
    <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
    <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
    <Route path="/" element={<Workspace><Dashboard /></Workspace>} />
    <Route path="/home" element={<Navigate to="/" replace />} />
    <Route path="/dashboard" element={<Navigate to="/" replace />} />
    <Route path="/predict" element={<Workspace><PredictReview /></Workspace>} />
    <Route path="/upload" element={<Workspace><UploadReviews /></Workspace>} />
    <Route path="/recommendations" element={<Workspace><Recommendations /></Workspace>} />
    <Route path="/products" element={<Workspace><Products /></Workspace>} />
    <Route path="/products/recommendations" element={<Workspace><ProductRecommendations /></Workspace>} />
    <Route path="/model-performance" element={<Workspace><ModelPerformance /></Workspace>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
