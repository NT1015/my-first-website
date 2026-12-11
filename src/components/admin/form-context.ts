"use client";

import { createContext, useContext } from "react";

export const AdminFormContext = createContext<Record<string, string>>({});
export const useFieldError = (name: string) => useContext(AdminFormContext)[name];
