"use client";

import { useEffect } from "react";
import useAuthStore from "@/store/auth";

export default function AuthProvider({ children }) {
  const { checkAuthentication, setInitialized } = useAuthStore();

  useEffect(() => {
    // Initialize authentication state on app load
    checkAuthentication();
    setInitialized();
  }, [checkAuthentication, setInitialized]);

  return <>{children}</>;
}
