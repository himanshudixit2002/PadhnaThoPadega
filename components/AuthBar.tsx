"use client";

import { useAuth } from "./AuthProvider";

export function AuthBar() {
  const { user, loading, signInGuest, signInWithGoogle, logout } = useAuth();

  if (loading) {
    return <span className="auth-bar muted">Loading…</span>;
  }

  if (user) {
    return (
      <span className="auth-bar">
        <span className="auth-name">{user.displayName ?? user.email ?? "Signed in"}</span>
        <button type="button" className="viz-btn small" onClick={() => void logout()}>
          Sign out
        </button>
      </span>
    );
  }

  return (
    <span className="auth-bar">
      <button type="button" className="viz-btn small" onClick={() => void signInGuest()}>
        Sign in as guest
      </button>
      <button type="button" className="viz-btn small" onClick={() => void signInWithGoogle()}>
        Sign in with Google
      </button>
    </span>
  );
}
