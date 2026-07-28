"use client";

import { Fragment, useEffect, useState } from "react";
import { Dialog, Transition } from "@headlessui/react";
import {
  Cog6ToothIcon,
  XMarkIcon,
  CreditCardIcon,
  ArrowLeftOnRectangleIcon,
  ChevronLeftIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { usePathname, useRouter } from "next/navigation";
import useAuthStore from "@/store/auth";
import Link from "next/link";
import { ToastProvider } from "@/components/ToastProvider";

export const dynamic = "force-dynamic";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Squares2X2Icon },
  { name: "Organizations", href: "/manageOrganization", icon: Cog6ToothIcon },
  { name: "Subscriptions", href: "/manageSubscription", icon: CreditCardIcon },
];

const classNames = (...classes) => classes.filter(Boolean).join(" ");

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [companyLogo, setCompanyLogo] = useState("");
  const [loggedInUserName, setLoggedInUserName] = useState("");
  const router = useRouter();
  const currentPath = usePathname();
  const { isAuthenticated, isInitialized, logout, user } = useAuthStore();

  useEffect(() => {
    const loggedInUser = localStorage.getItem("user");
    if (loggedInUser) {
      const userData = JSON.parse(loggedInUser);
      setCompanyLogo(userData?.logo || "/csc-logo.png");
      setLoggedInUserName(userData?.name);
    }
  }, []);

  useEffect(() => {
    if (isInitialized && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, isInitialized, router]);

  // DYNAMICALLY GET ACTIVE PAGE TITLE
  const getPageTitle = () => {
    const activeNavItem = navigation.find((item) =>
      currentPath.startsWith(item.href)
    );
    return activeNavItem ? activeNavItem.name : "Dashboard";
  };

  const isCurrentPath = (path) => {
    const currentPathParts = currentPath.split("/");
    const pathParts = path.split("/");
    return currentPathParts[1] === pathParts[1];
  };

  const renderNavigationItem = (item) => {
    const active = isCurrentPath(item.href);
    return (
      <Link
        href={item.href}
        className={classNames(
          active
            ? "bg-[#2b4c99] text-white"
            : "text-blue-100 hover:text-white hover:bg-[#233f85]",
          "group flex items-center gap-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150"
        )}
      >
        <item.icon className="h-5 w-5 shrink-0 text-blue-200 group-hover:text-white" aria-hidden="true" />
        {!isCollapsed && <span>{item.name}</span>}
      </Link>
    );
  };

  const renderSidebar = (isMobile = false) => (
    <div className="flex grow flex-col justify-between overflow-y-auto bg-[#1a367d] p-4">
      <div className="flex flex-col gap-y-6">
        {/* LOGO BOX */}
        <div className="flex shrink-0 items-center justify-center">
          <div
            className={classNames(
              isCollapsed && !isMobile ? "w-10 h-10" : "w-full h-20",
              "relative bg-white rounded-xl shadow-sm overflow-hidden p-3 flex items-center justify-center transition-all"
            )}
          >
            <img
              src={companyLogo || "/csc-logo.png"}
              className="w-full h-full object-contain"
              alt="Logo"
            />
          </div>
        </div>

        {/* NAVIGATION LINKS */}
        <nav className="flex flex-col">
          <ul role="list" className="space-y-1.5">
            {navigation.map((item) => (
              <li key={item.name}>{renderNavigationItem(item)}</li>
            ))}
          </ul>
        </nav>
      </div>

      {/* BOTTOM FOOTER USER & COLLAPSE */}
      <div className="mt-auto pt-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="h-8 w-8 bg-amber-500 text-slate-900 font-bold flex items-center justify-center rounded-full text-xs shrink-0 shadow-inner">
              SA
            </div>
            {(!isCollapsed || isMobile) && (
              <div className="flex flex-col truncate">
                <span className="text-xs font-bold text-white truncate">
                  {loggedInUserName || user?.name || "Super Admin"}
                </span>
                <span className="text-[10px] text-blue-200/70 font-medium">
                  Owner account
                </span>
              </div>
            )}
          </div>
          {(!isCollapsed || isMobile) && (
            <button
              onClick={() => logout(router)}
              className="p-1 rounded-lg text-blue-200 hover:text-white transition"
              title="Sign out"
            >
              <ArrowLeftOnRectangleIcon className="h-4 w-4" />
            </button>
          )}
        </div>

        {!isMobile && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-blue-200 hover:text-white bg-blue-900/40 hover:bg-blue-900/60 rounded-lg transition-colors"
          >
            <ChevronLeftIcon
              className={classNames(
                isCollapsed ? "rotate-180" : "",
                "h-3.5 w-3.5 transition-transform duration-200"
              )}
            />
            {!isCollapsed && <span>Collapse</span>}
          </button>
        )}
      </div>
    </div>
  );

  if (!isInitialized || !isAuthenticated) {
    return null;
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#ebf1f9]">
        <div>
          {/* Mobile Drawer */}
          <Transition.Root show={sidebarOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50 lg:hidden" onClose={setSidebarOpen}>
              <Transition.Child
                as={Fragment}
                enter="transition-opacity ease-linear duration-300"
                enterFrom="opacity-0"
                enterTo="opacity-100"
                leave="transition-opacity ease-linear duration-300"
                leaveFrom="opacity-100"
                leaveTo="opacity-0"
              >
                <div className="fixed inset-0 bg-gray-900/80" />
              </Transition.Child>

              <div className="fixed inset-0 flex">
                <Transition.Child
                  as={Fragment}
                  enter="transition ease-in-out duration-300 transform"
                  enterFrom="-translate-x-full"
                  enterTo="translate-x-0"
                  leave="transition ease-in-out duration-300 transform"
                  leaveFrom="translate-x-0"
                  leaveTo="-translate-x-full"
                >
                  <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                    <Transition.Child
                      as={Fragment}
                      enter="ease-in-out duration-300"
                      enterFrom="opacity-0"
                      enterTo="opacity-100"
                      leave="ease-in-out duration-300"
                      leaveFrom="opacity-100"
                      leaveTo="opacity-0"
                    >
                      <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                        <button
                          type="button"
                          className="-m-2.5 p-2.5"
                          onClick={() => setSidebarOpen(false)}
                        >
                          <XMarkIcon className="h-6 w-6 text-white" aria-hidden="true" />
                        </button>
                      </div>
                    </Transition.Child>
                    {renderSidebar(true)}
                  </Dialog.Panel>
                </Transition.Child>
              </div>
            </Dialog>
          </Transition.Root>

          {/* Desktop Fixed Sidebar */}
          <div
            className={classNames(
              isCollapsed ? "lg:w-20" : "lg:w-64",
              "hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:flex-col transition-all duration-300"
            )}
          >
            {renderSidebar()}
          </div>

          {/* Main Dashboard Container */}
          <div className={classNames(isCollapsed ? "lg:pl-20" : "lg:pl-64", "transition-all duration-300")}>
            {/* DYNAMIC TOP BREADCRUMB TITLE (HIDDEN ON ORGANIZATIONS DETAIL PAGES) */}
            {!currentPath.includes("/manageOrganization/") && (
              <div className="px-8 pt-4 pb-2 text-xs font-medium text-slate-600">
                {getPageTitle()}
              </div>
            )}
            <main className="px-8 pb-10">
              {children}
            </main>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}