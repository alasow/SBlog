"use client";

import { createContext, useContext, type ReactNode } from "react";

const LessonAccessContext = createContext(false);
export function LessonAccessProvider({ value, children }: { value: boolean; children: ReactNode }) {
  return <LessonAccessContext.Provider value={value}>{children}</LessonAccessContext.Provider>;
}
export function useLessonAccess() { return useContext(LessonAccessContext); }
