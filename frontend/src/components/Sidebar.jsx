import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  HiOutlineChartBar,
  HiOutlineChatAlt2,
  HiOutlineUpload,
  HiOutlineLightBulb,
  HiOutlineLogout,
  HiOutlineHome,
  HiOutlineChevronDoubleLeft,
  HiOutlineChevronDoubleRight,
} from "react-icons/hi";

import {
  HiOutlineSignal,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
} from "react-icons/hi2";

import { useAuth } from "../context/AuthContext.jsx";

const adminLinks = [
  { to: "/", label: "Dashboard", icon: HiOutlineChartBar },
  { to: "/predict", label: "Predict Review", icon: HiOutlineChatAlt2 },
  { to: "/upload", label: "Upload Reviews", icon: HiOutlineUpload },
  { to: "/recommendations", label: "Business Insights", icon: HiOutlineLightBulb },
];

const userLinks = [
  { to: "/home", label: "Home", icon: HiOutlineHome },
];

const productLinks = [
  { to: "/products", label: "Product Catalogue", icon: HiOutlineShoppingBag },
  {
    to: "/products/recommendations",
    label: "Recommendations",
    icon: HiOutlineSparkles,
  },
];

export default function Sidebar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const links = isAdmin
    ? [...adminLinks, ...productLinks]
    : [...userLinks, ...productLinks];

  async function handleLogout() {
    await logout();
    navigate("/login", { replace: true });
  }

  return (
    <aside
      className={`hidden md:flex h-screen sticky top-0 flex-col shrink-0
      bg-base-surface border-r border-base-border transition-all duration-300
      ${collapsed ? "w-20" : "w-64"}`}
    >
      {/* Brand */}
      <div className="flex items-center justify-between px-5 py-6">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-accent text-white flex items-center justify-center shadow-glow">
            <HiOutlineSignal size={23} />
          </div>

          {!collapsed && (
            <div>
              <h1 className="font-display text-lg font-bold text-ink-primary">
                SentimentAI
              </h1>
              <p className="text-xs text-ink-muted">Review Intelligence</p>
            </div>
          )}
        </div>
      </div>

      {/* Collapse button */}
      <div className={`px-4 mb-5 flex ${collapsed ? "justify-center" : "justify-end"}`}>
        <button
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="p-2 rounded-lg text-ink-muted hover:bg-base-bg hover:text-accent"
        >
          {collapsed ? (
            <HiOutlineChevronDoubleRight size={18} />
          ) : (
            <HiOutlineChevronDoubleLeft size={18} />
          )}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 overflow-y-auto space-y-1">
        {!collapsed && (
          <p className="px-3 pb-3 text-xs font-semibold uppercase tracking-widest text-ink-faint">
            Workspace
          </p>
        )}

        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/" || to === "/home"}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3 py-3 rounded-xl
              text-sm font-medium transition-all duration-200
              ${collapsed ? "justify-center" : ""}
              ${isActive
                ? "bg-accent/10 text-accent"
                : "text-ink-muted hover:bg-base-bg hover:text-ink-primary"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-accent" />
                )}
                <Icon size={21} className="shrink-0" />
                {!collapsed && <span>{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User profile */}
      <div className="p-3 border-t border-base-border">
        {user && (
          <div className={`flex items-center gap-3 p-2 mb-2 ${collapsed ? "justify-center" : ""}`}>
            <div className="w-10 h-10 shrink-0 rounded-full bg-accent/10 text-accent flex items-center justify-center font-bold">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>

            {!collapsed && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink-primary truncate">
                  {user.name}
                </p>
                <p className="text-xs text-ink-muted">
                  {user.role}
                </p>
              </div>
            )}
          </div>
        )}

        <button
          onClick={handleLogout}
          title={collapsed ? "Logout" : undefined}
          className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl
          text-sm font-medium text-ink-muted hover:bg-rose-500/10
          hover:text-rose-500 transition-colors
          ${collapsed ? "justify-center" : ""}`}
        >
          <HiOutlineLogout size={20} />
          {!collapsed && "Logout"}
        </button>
      </div>

      {!collapsed && (
        <div className="px-5 py-4 text-xs text-ink-faint border-t border-base-border">
          Sentiment-Based Recommendation System
          <p className="mt-1">Powered by Python & ML</p>
        </div>
      )}
    </aside>
  );
}