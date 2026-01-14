import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { useLocation } from "wouter";

interface Admin {
  id: number;
  email: string;
  name: string;
  role: string;
  phone: string | null;
  profilePhoto: string | null;
}

interface AdminContextType {
  admin: Admin | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<Admin>) => void;
  handleAuthError: () => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [, setLocation] = useLocation();

  const clearAuth = useCallback(() => {
    setToken(null);
    setAdmin(null);
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
  }, []);

  const handleAuthError = useCallback(() => {
    clearAuth();
    setLocation("/admin/login");
  }, [clearAuth, setLocation]);

  useEffect(() => {
    const storedToken = localStorage.getItem("admin_token");
    const storedAdmin = localStorage.getItem("admin_user");
    
    if (storedToken && storedAdmin) {
      if (isTokenExpired(storedToken)) {
        clearAuth();
      } else {
        setToken(storedToken);
        setAdmin(JSON.parse(storedAdmin));
      }
    }
    setIsLoading(false);
  }, [clearAuth]);

  const login = async (email: string, password: string) => {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Login failed");
    }

    const data = await response.json();
    setToken(data.token);
    setAdmin(data.admin);
    localStorage.setItem("admin_token", data.token);
    localStorage.setItem("admin_user", JSON.stringify(data.admin));
  };

  const logout = () => {
    clearAuth();
    setLocation("/admin/login");
  };

  const updateProfile = (data: Partial<Admin>) => {
    if (admin) {
      const updated = { ...admin, ...data };
      setAdmin(updated);
      localStorage.setItem("admin_user", JSON.stringify(updated));
    }
  };

  return (
    <AdminContext.Provider value={{ admin, token, isLoading, login, logout, updateProfile, handleAuthError }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (context === undefined) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
}

export function useAdminAuth() {
  const { token, handleAuthError } = useAdmin();
  
  const authFetch = useCallback(async (url: string, options: RequestInit = {}) => {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (response.status === 401) {
      handleAuthError();
      throw new Error("Session expired");
    }

    return response;
  }, [token, handleAuthError]);

  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    authFetch,
  };
}
