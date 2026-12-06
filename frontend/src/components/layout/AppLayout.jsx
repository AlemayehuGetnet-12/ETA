import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";
import DashboardSidebar from "./DashboardSidebar";
import CommandPalette from "./CommandPalette";
import Footer from "./Footer";

export default function AppLayout() {
  const [sidebarOpen,       setSidebarOpen]       = useState(false);
  const [paletteOpen,       setPaletteOpen]       = useState(false);
  const [sidebarCollapsed,  setSidebarCollapsed]  = useState(false);

  // ⌘K / Ctrl+K → command palette
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPaletteOpen((p) => !p);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#F0F4F8" }}>

      {/* ── Original Navbar (top — full branding + dropdowns) ── */}
      <Navbar onSearchOpen={() => setPaletteOpen(true)} />

      {/* ── Body: Sidebar + Content ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Dashboard Sidebar (left — all navigation) */}
        <DashboardSidebar
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
        />

        {/* Main content + footer */}
        <main className="flex-1 overflow-y-auto flex flex-col min-w-0">
          <div className="flex-1">
            <Outlet />
          </div>
          <Footer />
        </main>
      </div>

      {/* Command Palette ⌘K */}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
