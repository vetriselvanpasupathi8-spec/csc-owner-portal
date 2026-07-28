"use client";

import React from "react";
import ManageOrganizations from "@/components/ManageOrganizations";

export default function DebugOrgsPage() {
  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-6xl">
        <ManageOrganizations />
      </div>
    </div>
  );
}
