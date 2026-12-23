"use client";

import { createContext, useContext } from "react";
import type { CurrentUserDTO } from "@/server/session";

const CurrentUserContext = createContext<CurrentUserDTO | null>(null);

export const CurrentUserProvider = CurrentUserContext.Provider;

export function useCurrentUser() {
  const user = useContext(CurrentUserContext);
  if (!user) throw new Error("useCurrentUser harus dipakai di dalam AppShell.");
  return user;
}
