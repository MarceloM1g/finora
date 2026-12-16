import { useAuth } from "../../contexts/AuthContext";
import { House, CircleDollarSign, Wrench, User } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../../lib/api";
import { useToast } from "../../components/toast/ToastProvider";
import { useEffect, useState } from "react";

interface Summary {
  finalizedPaymentsTotal: number;
  finalizedPaymentsCount: number;
}

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary>({
    finalizedPaymentsTotal: 0,
    finalizedPaymentsCount: 0,
  });

  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);

  const { user } = useAuth();
  const { toast } = useToast();

  const currentYear = new Date().getFullYear();

  const years = Array.from(
    { length: 5 },
    (_, index) => currentYear - 2 + index,
  );

  const dashboardItems = [
    {
      title: "Ordem De Serviço",
      description: "Gerencie e crie suas Ordem de Serviço",
      icon: CircleDollarSign,
      path: "/payments",
    },
    {
      title: "Serviços",
      description: "Cadastre e gerencie os serviços do sistema",
      icon: Wrench,
      path: "/services",
    },
    {
      title: "Clientes",
      description: "Cadastre e gerencie os seus clientes",
      icon: User,
      path: "/clients",
    },
  ];

  useEffect(() => {
    async function getDashboardSummary() {
      try {
        const response = await api.get("/dashboard/summary", {
          params: {
            month: selectedMonth,
            year: selectedYear,
          },
        });
        setSummary(response.data);
        console.log(response.data);
      } catch (error) {
        console.log(error);
        toast("Erro ao carregar Informações", "error");
      }
    }

    getDashboardSummary();
  }, [selectedMonth, selectedYear, toast]);

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 py-8">
      <div className="flex items-center gap-2 text-base text-gray-400">
        <House className="text-primary" size={16} />
        <p className="text-white">Início</p>
      </div>
      <p className="text-xl font-semibold mt-4">Olá, {user?.name}</p>

      <div className="mt-6 space-y-5">
        {/* Filtros */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="cursor-pointer rounded-lg border border-[#30343D] bg-[#0F1116] px-4 py-3 text-sm text-white outline-none transition focus:border-[#36BBFF]"
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>

          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="cursor-pointer rounded-lg border border-[#30343D] bg-[#0F1116] px-4 py-3 text-sm text-white outline-none transition focus:border-[#36BBFF]"
          >
            <option value={1}>Janeiro</option>
            <option value={2}>Fevereiro</option>
            <option value={3}>Março</option>
            <option value={4}>Abril</option>
            <option value={5}>Maio</option>
            <option value={6}>Junho</option>
            <option value={7}>Julho</option>
            <option value={8}>Agosto</option>
            <option value={9}>Setembro</option>
            <option value={10}>Outubro</option>
            <option value={11}>Novembro</option>
            <option value={12}>Dezembro</option>
          </select>
        </div>

        {/* Indicadores */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Valor total */}
          <div className="rounded-xl bg-[#0F1116] p-5 transition hover:border-[#36BBFF]/50">
            <div className="flex items-center justify-between">
              <span className="text-lg text-gray-100">Valor total</span>
            </div>

            <p className="mt-4 text-3xl font-semibold text-white">
              {Number(summary.finalizedPaymentsTotal).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </p>

            <p className="mt-1 text-xs text-gray-300">
              Em serviços finalizados
            </p>
          </div>

          {/* OS finalizadas */}
          <div className="rounded-xl bg-[#0F1116] p-5 transition hover:border-[#36BBFF]/50">
            <div className="flex items-center justify-between">
              <span className="text-lg text-gray-100">OS Finalizadas</span>
            </div>

            <p className="mt-4 text-3xl font-semibold text-white">
              {summary.finalizedPaymentsCount}
            </p>

            <p className="mt-1 text-xs text-gray-300">
              Ordens de serviço concluídas
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {dashboardItems.map((item) => (
          <Link
            to={item.path}
            key={item.path}
            className="flex items-center gap-4 rounded-xl bg-secondary text-foreground p-5 border-r-10 border-primary cursor-pointer transition-all duration-300 hover:border-r-30 hover:scale-102"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#333]">
              <item.icon size={24} className="text-primary" />
            </div>

            <div>
              <p className="text-sm text-gray-600">Acessar</p>
              <h2 className="text-xl font-semibold">{item.title}</h2>
              <p className="mt-1 text-sm text-foreground">{item.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
