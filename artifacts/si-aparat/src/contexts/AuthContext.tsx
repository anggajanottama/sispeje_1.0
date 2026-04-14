import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import { useGetMe } from "@workspace/api-client-react";

type User = {
  id: number;
  username: string;
  fullName: string;
  role: "admin" | "operator";
  isActive: boolean;
  createdAt: string;
};

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  activeFiscalYearId: number | null;
  setActiveFiscalYearId: (id: number | null) => void;
  refetchUser: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  activeFiscalYearId: null,
  setActiveFiscalYearId: () => {},
  refetchUser: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [activeFiscalYearId, setActiveFiscalYearIdState] = useState<number | null>(() => {
    const stored = localStorage.getItem("activeFiscalYearId");
    return stored ? parseInt(stored) : null;
  });

  const { data: user, isLoading, refetch } = useGetMe({
    query: {
      retry: false,
      staleTime: 30000,
    }
  } as any);

  const setActiveFiscalYearId = (id: number | null) => {
    setActiveFiscalYearIdState(id);
    if (id) {
      localStorage.setItem("activeFiscalYearId", String(id));
    } else {
      localStorage.removeItem("activeFiscalYearId");
    }
  };

  return (
    <AuthContext.Provider value={{
      user: (user as any) ?? null,
      isLoading,
      activeFiscalYearId,
      setActiveFiscalYearId,
      refetchUser: refetch,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
