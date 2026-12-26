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
  HiOutlineMenu,
  HiOutlineX,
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
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = isAdmin
    ? [...adminLinks, ...productLinks]
    : [...userLinks, ...productLinks];

  async function handleLogout() {
    setMobileOpen(false);
    await logout();
    navigate("/login", { replace: true });
  }

  const sidebarContent = (isMobile = false) => (
    <>
      <div className="flex items-center justify-between px-5 py-6">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 shrink-0 rounded-xl bg-accent text-white flex items-center justify-center shadow-glow">
            <HiOutlineSignal size={23} />
          </div>

          <div>
            <h1 className="font-display text-lg font-bold text-ink-primary">
              SentimentAI
            </h1>
            <p className="text-xs text-ink-muted">Review Intelligence</p>
          </div>
        </div>

        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="p-2 rounded-lg text-ink-muted hover:bg-base-bg"
          >
            <HiOutlineX size={22} />
          </button>
        )}
      </div>

      {!isMobile && (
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
      )}

      <nav className="flex-1 px-3 overflow-y-auto space-y-1">
        <p className="px-3 pb-3 text-xs font-semibold uppercase tracking-widest text-ink-faint">
          Workspace
        </p>

        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/" || to === "/home"}
            title={!isMobile && collapsed ? label : undefined}
            onClick={() => {
              if (isMobile) setMobileOpen(false);
            }}
            className={({ isActive }) =>
              `relative flex items-center gap-3 px-3 py-3 rounded-xl
              text-sm font-medium transition-all duration-200
              ${!isMobile && collapsed ? "justify-center" : ""}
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
                {(isMobile || !collapsed) && <span>{label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-base-border">
        {user && (
          <div className={`flex items-center gap-3 p-2 mb-2 ${!isMobile && collapsed ? "justify-center" : ""}`}>
            <div className="w-10 h-10 shrink-0 rounded-full bg-accent/10 text-accent flex items-center justify-center font-bold">
              {user.name?.[0]?.toUpperCase() || "U"}
            </div>

            {(isMobile || !collapsed) && (
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink-primary truncate">
                  {user.name}
                </p>
                <p className="text-xs text-ink-muted">{user.role}</p>
              </div>
            )}
          </div>
        )}

        <button
          onClick={handleLogout}
          title={!isMobile && collapsed ? "Logout" : undefined}
          className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl
          text-sm font-medium text-ink-muted hover:bg-rose-500/10
          hover:text-rose-500 transition-colors
          ${!isMobile && collapsed ? "justify-center" : ""}`}
        >
          <HiOutlineLogout size={20} />
          {(isMobile || !collapsed) && "Logout"}
        </button>
      </div>

      {(isMobile || !collapsed) && (
        <div className="px-5 py-4 text-xs text-ink-faint border-t border-base-border">
          Sentiment-Based Recommendation System
          <p className="mt-1">Powered by Python & ML</p>
        </div>
      )}
    </>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex h-screen sticky top-0 flex-col shrink-0
        bg-base-surface border-r border-base-border transition-all duration-300
        ${collapsed ? "w-20" : "w-64"}`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-40 h-16
        flex items-center justify-between px-4
        bg-base-surface border-b border-base-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent text-white flex items-center justify-center">
            <HiOutlineSignal size={21} />
          </div>
          <div>
            <h1 className="font-display font-bold text-ink-primary">
              SentimentAI
            </h1>
            <p className="text-xs text-ink-muted">Review Intelligence</p>
          </div>
        </div>

        <button
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          className="p-2 rounded-lg text-ink-primary hover:bg-base-bg"
        >
          <HiOutlineMenu size={25} />
        </button>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-50 bg-black/50"
          onClick={() => setMobileOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] h-full flex flex-col
              bg-base-surface border-r border-base-border shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}