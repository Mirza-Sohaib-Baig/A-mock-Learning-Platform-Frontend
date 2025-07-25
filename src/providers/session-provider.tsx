"use client";

import { ReactNode, useCallback, useEffect, useState } from "react";
import { httpClient } from "@/config/http-client";
import { useRouter, usePathname } from "next/navigation";
import { useUser } from "@/hooks/use-user";
import { toast } from "sonner";
import { Session as UserSession } from "@/types/session";

interface SessionState {
  user: UserSession | null;
  token: string | null;
  isLoading: boolean;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const setUser = useUser(state => state.setUser);
  const [session, setSession] = useState<SessionState>({
    user: null,
    token: null,
    isLoading: true
  });

  const fetchUser = useCallback(async (token: string) => {
    try {
      const res = await httpClient.get("/auth/whoami");
      if (res.data.data) {
        setUser(res.data.data);
        setSession(prev => ({ ...prev, user: res.data.data, isLoading: false }));
      }
    } catch (error) {
      console.error("Failed to fetch user:", error);
      toast.error("Authentication failed. Please sign in again.");
      localStorage.removeItem("access_token");
      router.push('/signin');
    }
  }, [setUser, router]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const token = localStorage.getItem("access_token");
    
    if (!token && pathname !== '/signin') {
      router.push('/signin');
      return;
    }

    if (token) {
      setSession(prev => ({ ...prev, token }));
      httpClient.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      fetchUser(token);
    } else {
      setSession(prev => ({ ...prev, isLoading: false }));
    }
  }, [pathname, fetchUser, router]);

  // Don't render children while loading to prevent flash of unauthorized content
  if (session.isLoading) {
    return <div>Loading...</div>; // Consider using a proper loading component
  }

  return <>{children}</>;
}
