"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Truck, Menu, X, Search, Plus } from "lucide-react";
import { NAV } from "@/lib/nav";
import { ORG_TAGLINE } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ResetDemoButton } from "./reset-demo-button";

export function AppShell({
  orgName,
  profileName,
  profileRole,
  children,
}: {
  orgName: string;
  profileName: string;
  profileRole: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = React.useState(false);

  // Close the menu when the page changes.
  const [shownPath, setShownPath] = React.useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setOpen(false);
  }

  const nav = (
    <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 py-4">
      {NAV.map((section) => (
        <div key={section.title}>
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-sidebar-muted">
            {section.title}
          </p>
          <ul className="space-y-0.5">
            {section.items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                      active
                        ? "bg-sidebar-active text-sidebar-active-foreground shadow-sm shadow-sidebar-active/30"
                        : "text-sidebar-foreground hover:bg-sidebar-hover hover:text-white",
                    )}
                  >
                    {active && <span className="absolute -left-3 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r bg-accent" />}
                    <item.icon className={cn("size-[18px] shrink-0", active ? "" : "text-sidebar-muted group-hover:text-white")} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  const brand = (
    <Link href="/dashboard" className="flex items-center gap-2.5 px-5 py-5">
      <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-blue-700 text-white shadow-lg shadow-primary/30">
        <Truck className="size-5" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-base font-bold tracking-tight text-white">{orgName}</span>
        <span className="text-[10px] text-sidebar-muted">{ORG_TAGLINE}</span>
      </span>
    </Link>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        {brand}
        {nav}
        <UserCard name={profileName} role={profileRole} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-[17rem] flex-col bg-sidebar shadow-2xl">
            <div className="flex items-center justify-between">
              {brand}
              <Button variant="ghost" size="icon" className="mr-2 text-sidebar-foreground hover:bg-sidebar-hover hover:text-white" onClick={() => setOpen(false)}>
                <X className="size-5" />
              </Button>
            </div>
            {nav}
            <UserCard name={profileName} role={profileRole} />
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-card/80 px-4 backdrop-blur-md sm:px-6">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)}>
            <Menu className="size-5" />
          </Button>
          <form action="/orders" className="relative hidden max-w-md flex-1 sm:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              name="q"
              placeholder="Search tracking code, customer, address…"
              className="h-9 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
            />
          </form>
          <div className="ml-auto flex items-center gap-2">
            <ResetDemoButton />
            <Link href="/bookings/new">
              <Button size="sm">
                <Plus className="size-4" /> New Booking
              </Button>
            </Link>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="animate-in mx-auto w-full max-w-[1400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}

function UserCard({ name, role }: { name: string; role: string }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div className="mt-auto flex items-center gap-3 border-t border-sidebar-border px-5 py-4">
      <span className="flex size-9 items-center justify-center rounded-full bg-accent/20 text-sm font-semibold text-accent ring-1 ring-accent/30">
        {initials}
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-white">{name}</p>
        <p className="truncate text-xs capitalize text-sidebar-muted">{role}</p>
      </div>
    </div>
  );
}
