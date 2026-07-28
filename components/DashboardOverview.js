"use client";

import React from "react";
import {
  BookOpenIcon,
  CheckCircleIcon,
  UserGroupIcon,
  ExclamationTriangleIcon,
  BoltIcon,
} from "@heroicons/react/24/outline";

export default function DashboardOverview() {
  return (
    <div className="space-y-6">
      {/* HEADER TITLE */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Welcome back — here's what's happening across your organizations.
        </p>
      </div>

      {/* TOP 4 METRIC CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1 */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <BookOpenIcon className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
              ↑ +0
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-slate-900">5</div>
            <div className="text-xs text-slate-500 mt-1">
              Total Organizations <span className="text-slate-400">· this month</span>
            </div>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircleIcon className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
              ↑ 80%
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-slate-900">4</div>
            <div className="text-xs text-slate-500 mt-1">
              Active Organizations <span className="text-slate-400">· of all tenants</span>
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <UserGroupIcon className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
              ↑ +8.4%
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-slate-900">1,827</div>
            <div className="text-xs text-slate-500 mt-1">
              Members Managed <span className="text-slate-400">· vs last month</span>
            </div>
          </div>
        </div>

        {/* Card 4 */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100/80 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-700">
              <ExclamationTriangleIcon className="h-5 w-5" />
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700">
              ↓ 1 in grace
            </span>
          </div>
          <div className="mt-4">
            <div className="text-3xl font-bold text-slate-900">2</div>
            <div className="text-xs text-slate-500 mt-1">
              Needs Attention <span className="text-slate-400">· limit reached</span>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: RECENTLY UPDATED & RECENT ACTIVITY */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Updated */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100/80">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recently updated</h2>
            <button className="text-xs font-medium text-blue-600 hover:underline">View all</button>
          </div>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center text-sm font-semibold text-slate-600">
                A
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">Acme Sports Club</div>
                <div className="text-[11px] text-slate-400">acme.csc.app</div>
              </div>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-600 border border-emerald-200/50">
              Active
            </span>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100/80">
          <h2 className="text-base font-bold text-slate-900 mb-4">Recent activity</h2>
          <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <BoltIcon className="h-4 w-4" />
              </div>
              <div className="text-xs text-slate-700">
                <span className="font-bold text-slate-900">Acme Sports Club</span> enabled Corporate Olympics
              </div>
            </div>
            <span className="text-[11px] text-slate-400">2h ago</span>
          </div>
        </div>
      </div>
    </div>
  );
}