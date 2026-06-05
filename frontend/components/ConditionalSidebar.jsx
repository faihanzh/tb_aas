"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";

const NO_SIDEBAR_PATHS = ["/", "/login", "/register"];

export default function ConditionalSidebar({ children }) {
  const pathname = usePathname();
  const showSidebar = !NO_SIDEBAR_PATHS.includes(pathname);

  if (!showSidebar) return <>{children}</>;
  return <Sidebar>{children}</Sidebar>;
}