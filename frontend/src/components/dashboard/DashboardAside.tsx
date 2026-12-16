import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import { House, DollarSign, Users, Wrench } from "lucide-react";

const links = [
  { to: "/dashboard", label: "Home", icon: House },
  { to: "/payments", label: "Ordens de Serviço", icon: DollarSign },
  { to: "/clients", label: "Clientes", icon: Users },
  { to: "/services", label: "Serviços", icon: Wrench },
];

type DashboardAsideProps = {
  isOpen: boolean;
  onClose: () => void;
};

export default function DashboardAside({
  isOpen,
  onClose,
}: DashboardAsideProps) {
  /* Fecha com ESC enquanto a gaveta está aberta */
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <>
      {/* Fundo escuro: clicar nele fecha o menu */}
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`fixed inset-0 z-[60] bg-black/50 transition-opacity duration-300 md:hidden ${
          isOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-[70] w-60 shrink-0 border-r border-white/10 bg-secondary p-4 transition-[transform,visibility] duration-300 ease-in-out md:visible md:static md:z-auto md:translate-x-0 ${
          isOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <nav aria-label="Menu principal">
          <ul className="flex flex-col gap-2">
            {links.map((link) => {
              const Icon = link.icon;

              return (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-4 py-3 text-base font-medium transition-colors ${
                        isActive
                          ? "bg-primary text-secondary"
                          : "text-foreground/80 hover:bg-foreground/5 hover:text-foreground"
                      }`
                    }
                  >
                    <Icon size={18} aria-hidden="true" />
                    <span>{link.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}
