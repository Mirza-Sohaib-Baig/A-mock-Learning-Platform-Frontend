"use client";

import { User } from "@/types/user";
import { createContext, ReactNode, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { httpClient } from "@/config/http-client";
import { redirect, usePathname } from "next/navigation";

interface Session {
  user: User | null;
  token: string | null;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  let session: Session | null = null;
  const token = localStorage.getItem("token");

  useEffect(() => {
    if(!token && pathname !== '/signin') {
      redirect('/signin')
    }
  }, [pathname, token]);

  return (
    <SessionContext.Provider value={session}>
      {children}
    </SessionContext.Provider>
  );
}
