import { useState } from "react";
import { Outlet } from "react-router-dom";
import DashboardNavbar from "../components/dashboard/DashboardNavbar";
import DashboardAside from "../components/dashboard/DashboardAside";

export default function DashboardLayout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background text-white">
      <DashboardNavbar onMenuClick={() => setIsMenuOpen(true)} />

      <div className="flex flex-1">
        <DashboardAside
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
        />

        <main className="flex min-w-0 flex-1 flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
