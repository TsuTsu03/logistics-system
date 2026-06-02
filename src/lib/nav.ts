import {
  LayoutDashboard,
  PackagePlus,
  Package,
  Navigation,
  Route,
  ClipboardCheck,
  Wallet,
  ReceiptText,
  Truck,
  Users,
  Building2,
  BarChart3,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}
export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV: NavSection[] = [
  {
    title: "Operations",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Bookings", href: "/bookings", icon: PackagePlus },
      { label: "Orders", href: "/orders", icon: Package },
      { label: "Live Tracking", href: "/tracking", icon: Navigation },
      { label: "Routes", href: "/routes", icon: Route },
      { label: "Proof of Delivery", href: "/pod", icon: ClipboardCheck },
    ],
  },
  {
    title: "Finance",
    items: [
      { label: "COD & Remittance", href: "/cod", icon: Wallet },
      { label: "Invoicing", href: "/invoices", icon: ReceiptText },
    ],
  },
  {
    title: "Resources",
    items: [
      { label: "Fleet", href: "/fleet", icon: Truck },
      { label: "Drivers & Staff", href: "/drivers", icon: Users },
      { label: "Customers (CRM)", href: "/customers", icon: Building2 },
    ],
  },
  {
    title: "Insights",
    items: [
      { label: "Reports", href: "/reports", icon: BarChart3 },
      { label: "Settings", href: "/settings", icon: Settings },
    ],
  },
];
