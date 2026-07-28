"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuthStore from "@/store/auth";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isInitialized, checkAuthentication } =
    useAuthStore();

  useEffect(() => {
    // Initialize auth check and redirect immediately
    checkAuthentication();
  }, [checkAuthentication]);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      // Redirect to login if not authenticated
      router.replace("/login");
    } else if (isInitialized && isAuthenticated) {
      // Redirect to dashboard if authenticated
      router.replace("/dashboard");
    }
  }, [isAuthenticated, isInitialized, router]);

  // Return empty div - user won't see this as redirects happen immediately
  return <div></div>;
}
