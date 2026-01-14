import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
}

interface CustomerContextType {
  customer: Customer | null;
  token: string | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; phone?: string; password: string }) => Promise<void>;
  setPassword: (email: string, password: string) => Promise<void>;
  checkEmail: (email: string) => Promise<{ exists: boolean; hasPassword: boolean; name?: string }>;
  logout: () => void;
  updateProfile: (data: Partial<Customer>) => void;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export function CustomerProvider({ children }: { children: ReactNode }) {
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearAuth = useCallback(() => {
    setToken(null);
    setCustomer(null);
    localStorage.removeItem("customer_token");
    localStorage.removeItem("customer_user");
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem("customer_token");
    const storedCustomer = localStorage.getItem("customer_user");
    
    if (storedToken && storedCustomer) {
      if (isTokenExpired(storedToken)) {
        clearAuth();
      } else {
        setToken(storedToken);
        setCustomer(JSON.parse(storedCustomer));
      }
    }
    setIsLoading(false);
  }, [clearAuth]);

  const login = async (email: string, password: string) => {
    const response = await fetch("/api/customers/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    
    if (!response.ok) {
      throw { ...data, status: response.status };
    }

    setToken(data.token);
    setCustomer(data.customer);
    localStorage.setItem("customer_token", data.token);
    localStorage.setItem("customer_user", JSON.stringify(data.customer));
  };

  const register = async (registerData: { name: string; email: string; phone?: string; password: string }) => {
    const response = await fetch("/api/customers/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(registerData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Registration failed");
    }

    const data = await response.json();
    setToken(data.token);
    setCustomer(data.customer);
    localStorage.setItem("customer_token", data.token);
    localStorage.setItem("customer_user", JSON.stringify(data.customer));
  };

  const setPassword = async (email: string, password: string) => {
    const response = await fetch("/api/customers/set-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Failed to set password");
    }

    const data = await response.json();
    setToken(data.token);
    setCustomer(data.customer);
    localStorage.setItem("customer_token", data.token);
    localStorage.setItem("customer_user", JSON.stringify(data.customer));
  };

  const checkEmail = async (email: string): Promise<{ exists: boolean; hasPassword: boolean; name?: string }> => {
    const response = await fetch("/api/customers/check-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      throw new Error("Failed to check email");
    }

    return response.json();
  };

  const logout = () => {
    clearAuth();
  };

  const updateProfile = (data: Partial<Customer>) => {
    if (customer) {
      const updated = { ...customer, ...data };
      setCustomer(updated);
      localStorage.setItem("customer_user", JSON.stringify(updated));
    }
  };

  return (
    <CustomerContext.Provider value={{ 
      customer, 
      token, 
      isLoading, 
      isLoggedIn: !!customer,
      login, 
      register,
      setPassword,
      checkEmail,
      logout, 
      updateProfile 
    }}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (context === undefined) {
    throw new Error("useCustomer must be used within a CustomerProvider");
  }
  return context;
}

export function useCustomerAuth() {
  const { token, logout } = useCustomer();
  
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
      logout();
      throw new Error("Session expired");
    }

    return response;
  }, [token, logout]);

  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    authFetch,
  };
}
