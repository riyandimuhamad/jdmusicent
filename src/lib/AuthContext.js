"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { api } from "@/lib/api";

const AuthContext = createContext();

/**
 * The session lives in an httpOnly cookie set by the server. The browser only
 * asks who is logged in; it never stores a token or a role itself.
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const onLoginPage = pathname?.startsWith("/admin/login");

  useEffect(() => {
    let alive = true;
    // The login page needs no session check: the proxy already sends signed-in admins away from it.
    (onLoginPage ? Promise.reject() : api.auth.me())
      .then((res) => alive && setUser(res.user))
      .catch(() => alive && setUser(null))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (username, password) => {
    try {
      const res = await api.auth.login(username, password);
      setUser(res.user);
      const next = new URLSearchParams(window.location.search).get("next");
      // Only follow a local admin path, never an outside URL.
      router.push(next && /^\/admin(\/|$)/.test(next) ? next : "/admin");
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  };

  const logout = async () => {
    await api.auth.logout().catch(() => {});
    setUser(null);
    router.push("/admin/login");
  };

  const ready = !loading && (user || onLoginPage);

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {ready ? (
        children
      ) : (
        <div className="min-h-screen flex items-center justify-center bg-navy-darker text-white font-bold animate-pulse">
          Memuat Sesi...
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
