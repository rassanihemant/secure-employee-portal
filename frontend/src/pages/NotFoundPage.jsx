import React from "react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #0f172a, #1e3a8a)",
        color: "white",
        padding: 24,
      }}
    >
      <div style={{ fontSize: 80, marginBottom: 24 }}>🔍</div>
      <h1 style={{ fontSize: 32, fontWeight: 800, marginBottom: 12 }}>
        404 — Page Not Found
      </h1>
      <p style={{ opacity: 0.7, marginBottom: 32, textAlign: "center" }}>
        The page you're looking for doesn't exist.
      </p>
      <Link
        to="/login"
        style={{
          padding: "12px 32px",
          background: "white",
          color: "#1e3a8a",
          borderRadius: 12,
          fontWeight: 700,
          textDecoration: "none",
          fontSize: 15,
        }}
      >
        Go to Login
      </Link>
    </div>
  );
}
