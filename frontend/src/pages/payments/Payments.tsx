import { Link } from "react-router-dom";
import {
  Plus,
  DollarSign,
  Search,
  MoreVertical,
  Pencil,
  Trash2,
  X,
  Bookmark,
  CheckCircle,
  ChevronDown,
  SlidersVertical,
  ChevronRight,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { Loading } from "../../components/loading/Loading";
import api from "../../lib/api";
import type { Payment } from "../../types/payment";
import { useToast } from "../../components/toast/ToastProvider";
import axios from "axios";
import { formatDate } from "../../lib/date";
import PaymentForm from "./PaymentForm";

export default function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchName, setSearchName] = useState("");
  const [searchService, setSearchService] = useState("");

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [selectedOsId, setSelectedOsId] = useState<string | null>(null);

  const [showFilters, setShowFilters] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState(() => {
    return localStorage.getItem("status-filter") || "";
  });

  const [selectedOrder, setSelectedOrder] = useState<string>(() => {
    return localStorage.getItem("payment-order") || "default";
  });

  const { toast } = useToast();

  /* Buscar OS */
  useEffect(() => {
    async function getPayments() {
      try {
        const response = await api.get("/payments");
        setPayments(response.data.payments);
      } catch (error) {
        console.error(error);
        toast("Erro ao buscar Ordem de Serviço", "error");
      } finally {
        setLoading(false);
      }
    }

    getPayments();
  }, [toast]);

  /* Reload */
  async function reloadPayments() {
    try {
      const response = await api.get("/payments");
      setPayments(response.data.payments);
    } catch (error) {
      console.error(error);
      toast("Erro ao recarregar Ordem de Serviço", "error");
    }
  }

  const formatBRL = (value: number | string) =>
    Number(value).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  /* Filtro de busca */
  const filteredPayments = payments.filter((payment) => {
    const matchesClient = payment.client.name
      .toLowerCase()
      .includes(searchName.toLocaleLowerCase());

    const matchesService = payment.items.some((item) =>
      item.name.toLowerCase().includes(searchService.toLowerCase()),
    );

    const matchesStatus =
      selectedStatus === "" || payment.status === selectedStatus;

    return (
      (searchName === "" || matchesClient) &&
      (searchService === "" || matchesService) &&
      matchesStatus
    );
  });

  const activeFiltersCount = [searchName, searchService, selectedStatus].filter(
    Boolean,
  ).length;

  /* Deletar OS */
  async function deletePayment(id: string) {
    try {
      await api.delete(`/payments/${id}`);

      setPayments((currentPayments) =>
        currentPayments.filter((payment) => payment.id !== id),
      );

      setOpenMenuId(null);
      toast("Ordem de Serviço deletado com sucesso", "success");
    } catch (error) {
      console.error(error);
      setOpenMenuId(null);
      if (axios.isAxiosError(error)) {
        toast(
          error.response?.data?.error ??
            "Não foi possível conectar ao servidor.",
          "error",
        );
      } else {
        toast("Ocorreu um erro inesperado.", "error");
      }
    }
  }

  /* Salvar Preferencia por filtro */
  useEffect(() => {
    localStorage.setItem("status-filter", selectedStatus);
  }, [selectedStatus]);

  /* Salvar Preferencia por Ordenação */
  useEffect(() => {
    localStorage.setItem("payment-order", selectedOrder);
  }, [selectedOrder]);

  /* Config de estilos */
  const paymentStatusConfig = {
    PENDING: {
      label: "Pendente",
      className:
        "bg-yellow-500/80 text-white font-semibold border-yellow-500/20",
    },
    FINALIZED: {
      label: "Finalizada",
      className: "bg-green-500/80 text-white font-semibold border-green-500/20",
    },
    CANCELLED: {
      label: "Cancelado",
      className: "bg-red-500/80 text-white font-semibold border-red-500/20",
    },
    OVERDUE: {
      label: "Atrasado",
      className: "bg-orange-500/10 text-orange-600 border-orange-500/20",
    },
  } as const;

  /* Função que detecta click fora do menu */
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenuId(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  async function finishOs(id: string) {
    setIsSubmitting(true);

    try {
      await api.patch(`/payments/${id}/finalize`);
      toast("OS Finalizada com sucesso!", "success");
      await reloadPayments();
    } catch (error) {
      console.error(error);
      setOpenMenuId(null);
      if (axios.isAxiosError(error)) {
        toast(
          error.response?.data?.error ??
            "Não foi possível conectar ao servidor.",
          "error",
        );
      } else {
        toast("Ocorreu um erro inesperado.", "error");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function cancelOs(id: string) {
    try {
      await api.patch(`/payments/${id}/cancel`);
      toast("OS Cancelada!", "success");
      await reloadPayments();
    } catch (error) {
      console.error(error);
      setOpenMenuId(null);
      if (axios.isAxiosError(error)) {
        toast(
          error.response?.data?.error ??
            "Não foi possível conectar ao servidor.",
          "error",
        );
      } else {
        toast("Ocorreu um erro inesperado.", "error");
      }
    }
  }

  async function reopenOs(id: string) {
    try {
      await api.patch(`/payments/${id}/reopen`);
      toast("OS foi Reaberta!", "success");
      await reloadPayments();
    } catch (error) {
      console.error(error);
      setOpenMenuId(null);
      if (axios.isAxiosError(error)) {
        toast(
          error.response?.data?.error ??
            "Não foi possível conectar ao servidor.",
          "error",
        );
      } else {
        toast("Ocorreu um erro inesperado.", "error");
      }
    }
  }

  const activePayments = filteredPayments.filter((payment) => {
    return payment.status !== "CANCELLED";
  });

  /* Valor Total de OS renderizada no array */
  const totalFilteredPayments = activePayments.reduce((acc, payment) => {
    const total = payment.items.reduce((acc, item) => {
      return acc + Number(String(item.price).replace(",", "."));
    }, 0);

    return acc + total;
  }, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sortedPayments =
    selectedOrder === "nearest"
      ? [...filteredPayments].sort((a, b) => {
          const dateA = new Date(`${a.date}T00:00:00`);
          const dateB = new Date(`${b.date}T00:00:00`);

          const isFutureA = dateA >= today;
          const isFutureB = dateB >= today;

          // Futuras sempre antes das passadas
          if (isFutureA !== isFutureB) {
            return isFutureA ? -1 : 1;
          }

          // Futuras: da mais próxima para a mais distante
          if (isFutureA) {
            return (
              dateA.getTime() - dateB.getTime() ||
              (a.time ?? "").localeCompare(b.time ?? "")
            );
          }

          // Passadas: da mais recente para a mais antiga
          return (
            dateB.getTime() - dateA.getTime() ||
            (b.time ?? "").localeCompare(a.time ?? "")
          );
        })
      : filteredPayments;

  if (loading) {
    return <Loading />;
  }

  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 py-8">
      <header className="flex items-center gap-2 text-base text-gray-400">
        <DollarSign className="text-primary" size={16} aria-hidden="true" />
        <h1 className="text-white">Ordem de Serviço</h1>
      </header>

      {/* Menu de Edição */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl bg-background p-4">
            <button
              type="button"
              onClick={() => setSelectedPayment(null)}
              className="absolute right-3 top-3"
              aria-label="Fechar edição"
            >
              <X size={30} />
            </button>

            <PaymentForm
              key={selectedPayment.id}
              payment={selectedPayment}
              onSuccess={async () => {
                await reloadPayments();
                setSelectedPayment(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Menu de alterar status */}
      {selectedOsId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="relative w-full max-w-[500px] max-h-[90vh] overflow-y-auto rounded-xl bg-background p-4">
            <header className="flex gap-2 mb-4">
              <Bookmark className="bg-secondary p-2 rounded-lg" size={45} />
              <h2 className="flex items-center justify-center text-xl font-bold text-foreground/80">
                Alterar Status
              </h2>
            </header>

            <button
              type="button"
              onClick={() => setSelectedOsId(null)}
              className="absolute right-3 top-3"
              aria-label="Fechar edição"
            >
              <X size={30} />
            </button>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={async () => {
                  await finishOs(selectedOsId);
                  setSelectedOsId(null);
                }}
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-2 font-semibold text-green-500 transition-all hover:bg-foreground/5 active:scale-[0.98]"
              >
                <CheckCircle size={19} />
                Finalizar Ordem de Serviço
              </button>

              <button
                type="button"
                onClick={async () => {
                  await cancelOs(selectedOsId);
                  setSelectedOsId(null);
                }}
                className="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-2 font-semibold text-red-500 transition-all hover:hover:bg-foreground/5 active:scale-[0.98]"
              >
                <X />
                Cancelar Ordem de Serviço
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Barra de ações: sempre visível */}
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/payments/create"
          className="bg-primary rounded-xl px-4 py-3 inline-flex items-center justify-center gap-2 shrink-0"
        >
          <Plus size={18} strokeWidth={2.5} />
          <span className="text-base font-semibold">
            Criar Ordem de Serviço
          </span>
        </Link>

        <span>Total de OS: {formatBRL(totalFilteredPayments)}</span>
      </div>

      {/* Painel de filtros */}
      <section className="mt-4 rounded-xl bg-secondary">
        <button
          type="button"
          onClick={() => setShowFilters(!showFilters)}
          aria-expanded={showFilters}
          aria-controls="painel-filtros"
          className="flex w-full items-center gap-3 p-4 text-left"
        >
          <SlidersVertical
            size={18}
            className="text-primary"
            aria-hidden="true"
          />
          <span className="font-semibold">Filtros</span>

          {activeFiltersCount > 0 && (
            <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold">
              {activeFiltersCount}
            </span>
          )}

          <ChevronRight
            size={20}
            aria-hidden="true"
            className={`ml-auto text-gray-400 transition-transform duration-300 ${
              showFilters ? "rotate-90" : ""
            }`}
          />
        </button>

        <div
          id="painel-filtros"
          className={`grid transition-[grid-template-rows,visibility] duration-300 ease-in-out ${
            showFilters
              ? "visible grid-rows-[1fr]"
              : "invisible grid-rows-[0fr]"
          }`}
        >
          <div className="overflow-hidden">
            <div className="grid grid-cols-1 gap-4 p-4 pt-0 sm:grid-cols-2 lg:grid-cols-3">
              {/* Cliente */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="search-name"
                  className="text-sm text-foreground/70"
                >
                  Cliente
                </label>
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="search-name"
                    type="text"
                    value={searchName}
                    onChange={(event) => setSearchName(event.target.value)}
                    placeholder="Buscar por Cliente"
                    className="w-full rounded-xl border border-white/10 bg-secondary py-3 pl-10 pr-4 text-foreground outline-none transition-colors focus:border-primary"
                  />
                </div>
              </div>

              {/* Serviço */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="search-service"
                  className="text-sm text-foreground/70"
                >
                  Serviço
                </label>
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    id="search-service"
                    type="text"
                    value={searchService}
                    onChange={(event) => setSearchService(event.target.value)}
                    placeholder="Buscar por Serviço"
                    className="w-full rounded-xl border border-white/10 bg-secondary py-3 pl-10 pr-4 text-foreground outline-none transition-colors focus:border-primary"
                  />
                </div>
              </div>

              {/* Situação */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="filter-status"
                  className="text-sm text-foreground/70"
                >
                  Situação
                </label>
                <div className="relative">
                  <select
                    id="filter-status"
                    value={selectedStatus}
                    onChange={(event) => setSelectedStatus(event.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/10 bg-secondary py-3 pl-3 pr-10 text-foreground outline-none transition-colors hover:border-primary focus:border-primary"
                  >
                    <option value="">Todos</option>
                    <option value="PENDING">Pendente</option>
                    <option value="FINALIZED">Finalizado</option>
                    <option value="CANCELLED">Cancelado</option>
                  </select>
                  <ChevronDown
                    size={18}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>

              {/* Ordenar */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="filter-order"
                  className="text-sm text-foreground/70"
                >
                  Ordenar por
                </label>
                <div className="relative">
                  <select
                    id="filter-order"
                    value={selectedOrder}
                    onChange={(event) => setSelectedOrder(event.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/10 bg-secondary py-3 pl-3 pr-10 text-foreground outline-none transition-colors hover:border-primary focus:border-primary"
                  >
                    <option value="default">Normal</option>
                    <option value="nearest">Data mais próxima</option>
                  </select>
                  <ChevronDown
                    size={18}
                    className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="w-full max-w-[900px] mx-auto mt-6"
        aria-label="Lista de serviços"
      >
        <ul className="flex flex-col gap-3">
          {payments.length === 0 ? (
            <div className="flex min-h-screen flex-col items-center gap-2">
              <h2 className="text-center text-base font-semibold">
                Você ainda não tem Ordem de Serviço
              </h2>
              <p className="text-center">
                Suas OS cadastradas aparecerão aqui. Adicione o primeiro para
                começar.
              </p>
              <Link
                to="/payments/create"
                className="bg-primary rounded-xl px-4 py-3 inline-flex items-center justify-center gap-2 shrink-0"
              >
                <Plus size={18} strokeWidth={2.5} />
                <span className="text-base font-semibold">
                  Criar Ordem de Serviço
                </span>
              </Link>
            </div>
          ) : sortedPayments.length === 0 ? (
            <p className="text-center">Nenhum resultado encontrado</p>
          ) : (
            sortedPayments.map((payment) => {
              const total = payment.items.reduce((acc, item) => {
                return acc + Number(String(item.price).replace(",", "."));
              }, 0);

              return (
                <li key={payment.id}>
                  <article className="relative rounded-xl bg-secondary p-4">
                    <header className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-3">
                      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground text-foreground/50">
                            Cliente
                          </span>
                          <h2 className="text-base font-semibold">
                            {payment.client.name}
                          </h2>
                        </div>

                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground text-foreground/50">
                            Data
                          </span>
                          <div className="flex gap-2 text-base">
                            <span
                              className={`${
                                formatDate(payment.date) === "Hoje"
                                  ? "text-primary font-medium"
                                  : formatDate(payment.date) === "Amanhã"
                                    ? "text-amber-300 font-medium"
                                    : "text-foreground"
                              }`}
                            >
                              {formatDate(payment.date)}
                            </span>
                            <span className="text-muted-foreground">
                              {payment.time}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground text-foreground/50">
                            Status
                          </span>
                          <div className="flex gap-2 text-sm">
                            <span
                              className={`rounded-full px-3 ${paymentStatusConfig[payment.status].className}`}
                            >
                              {paymentStatusConfig[payment.status].label}
                            </span>
                          </div>
                        </div>

                        <p className="flex flex-col text-base text-muted-foreground">
                          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground text-foreground/50">
                            Total
                          </span>
                          <strong className="text-foreground font-semibold">
                            {formatBRL(total)}
                          </strong>
                        </p>
                      </div>

                      {/* Opções */}
                      <div className="relative">
                        <button
                          type="button"
                          className="bg-foreground/5 rounded-lg p-2 text-muted-foreground transition-colors hover:bg-white/[0.30] hover:text-foreground"
                          aria-label="Opções do pagamento"
                          onClick={() =>
                            setOpenMenuId(
                              openMenuId === payment.id ? null : payment.id,
                            )
                          }
                        >
                          <MoreVertical size={20} />
                        </button>

                        {openMenuId === payment.id && (
                          <div
                            ref={menuRef}
                            className="absolute right-0 top-full z-20 mt-2 w-44 overflow-hidden rounded-xl border border-white/2 bg-secondary p-1.5"
                          >
                            {payment.status === "CANCELLED" ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  await reopenOs(payment.id);
                                  setOpenMenuId(null);
                                }}
                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground/80 transition-colors hover:bg-primary/10 hover:text-primary"
                              >
                                <Pencil size={16} aria-hidden="true" />
                                <span>Reabrir OS</span>
                              </button>
                            ) : (
                              <>
                                {payment.status !== "FINALIZED" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedPayment(payment);
                                        setOpenMenuId(null);
                                      }}
                                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground/80 transition-colors hover:bg-primary/10 hover:text-primary"
                                    >
                                      <Pencil size={16} aria-hidden="true" />
                                      <span>Editar OS</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedOsId(payment.id);
                                        setOpenMenuId(null);
                                      }}
                                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground/80 transition-colors hover:bg-primary/10 hover:text-primary"
                                    >
                                      <Bookmark size={16} aria-hidden="true" />
                                      <span>Status</span>
                                    </button>
                                  </>
                                )}

                                <div className="my-1 border-t border-white/5" />

                                <button
                                  type="button"
                                  onClick={() => {
                                    deletePayment(payment.id);
                                  }}
                                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300"
                                >
                                  <Trash2 size={16} aria-hidden="true" />
                                  <span>Excluir OS</span>
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </header>

                    <ul className="mt-3 flex flex-col gap-2">
                      {payment.description && (
                        <div className="mb-4">
                          <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2 text-foreground/50">
                            Descrição
                          </h2>
                          <p className="line-clamp-2 text-sm">
                            {payment.description}
                          </p>
                        </div>
                      )}

                      <h2 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-2 text-foreground/50">
                        Serviços
                      </h2>
                      {payment.items.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-center justify-between gap-4 text-base"
                        >
                          <span>{item.name}</span>
                          <span className="tabular-nums">
                            {formatBRL(item.price)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                </li>
              );
            })
          )}
        </ul>
      </section>
    </main>
  );
}
