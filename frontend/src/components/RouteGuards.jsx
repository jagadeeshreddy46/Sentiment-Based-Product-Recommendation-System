import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Loader from "./Loader.jsx";

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="flex h-screen items-center justify-center"><Loader label="Checking your session..." /></div>;
  return isAuthenticated ? children : <Navigate to="/login" state={{ from: location }} replace />;
}

export function GuestRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center"><Loader label="Loading..." /></div>;
  return isAuthenticated ? <Navigate to="/" replace /> : children;
}
