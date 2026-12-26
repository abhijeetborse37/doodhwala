"use client";

import { useMemo, useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  Phone,
  Plus,
  RotateCcw,
  Search,
  UserX,
  Users,
} from "lucide-react";
import {
  moveCustomerOrderAction,
  toggleCustomerActiveAction,
} from "@/actions/customers";
import {
  CustomerDrawer,
  type CustomerRecord,
} from "@/components/customers/customer-drawer";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { ToastBanner, useToast } from "@/components/ui/toast-banner";
import { resolveEffectiveRate } from "@/lib/rates";
import { cn } from "@/lib/utils";

type FilterTab = "all" | "morning" | "evening" | "inactive";

interface CustomersViewProps {
  customers: CustomerRecord[];
  defaultCowRate: number;
  defaultBuffaloRate: number;
}

export function CustomersView({
  customers,
  defaultCowRate,
  defaultBuffaloRate,
}: CustomersViewProps) {
  const { t } = useI18n();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<FilterTab>("all");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<CustomerRecord | null>(
    null
  );
  const [drawerKey, setDrawerKey] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const { toast, showToast, dismissToast } = useToast();

  const counts = useMemo(() => {
    const active = customers.filter((c) => c.isActive);
    return {
      all: active.length,
      morning: active.filter(
        (c) => c.shift === "morning" || c.shift === "both"
      ).length,
      evening: active.filter(
        (c) => c.shift === "evening" || c.shift === "both"
      ).length,
      inactive: customers.filter((c) => !c.isActive).length,
    };
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();

    return customers.filter((c) => {
      if (filter === "inactive") {
        if (c.isActive) return false;
      } else {
        if (!c.isActive) return false;
        if (filter === "morning" && c.shift === "evening") return false;
        if (filter === "evening" && c.shift === "morning") return false;
      }

      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.address?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [customers, filter, search]);

  function openAddDrawer() {
    setEditingCustomer(null);
    setDrawerKey((k) => k + 1);
    setDrawerOpen(true);
  }

  function openEditDrawer(customer: CustomerRecord) {
    setEditingCustomer(customer);
    setDrawerKey((k) => k + 1);
    setDrawerOpen(true);
  }

  function handleMove(id: string, direction: "up" | "down") {
    startTransition(async () => {
      const result = await moveCustomerOrderAction({ id, direction });
      if (!result.ok) {
        showToast("error", result.error ?? "Failed to update route order.");
      }
    });
  }

  function handleToggleActive(customer: CustomerRecord) {
    startTransition(async () => {
      const nextActive = !customer.isActive;
      const result = await toggleCustomerActiveAction({
        id: customer.id,
        isActive: nextActive,
      });
      if (!result.ok) {
        showToast("error", result.error ?? "Could not update status.");
        return;
      }
      showToast(
        "success",
        nextActive
          ? `${customer.name} reactivated.`
          : `${customer.name} marked inactive.`
      );
    });
  }

  const filterTabs: { key: FilterTab; label: string; count: number }[] = [
    { key: "all", label: t.pages.customers.filterAll, count: counts.all },
    {
      key: "morning",
      label: t.pages.customers.filterMorning,
      count: counts.morning,
    },
    {
      key: "evening",
      label: t.pages.customers.filterEvening,
      count: counts.evening,
    },
    {
      key: "inactive",
      label: t.pages.customers.filterInactive,
      count: counts.inactive,
    },
  ];

  const canReorder = search.trim() === "" && filter === "all";
  const totalPages = Math.max(1, Math.ceil(filteredCustomers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedCustomers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredCustomers.slice(start, start + pageSize);
  }, [filteredCustomers, safePage, pageSize]);

  return (
    <div className="space-y-4 pb-20">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          {t.pages.customers.title}
        </h1>
        <p className="text-sm font-semibold text-muted-foreground">
          {t.pages.customers.subtitle}
        </p>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder={t.pages.customers.searchPlaceholder}
          className="pl-11"
        />
      </div>

      <div
        role="tablist"
        aria-label="Customer Filter"
        className="grid grid-cols-4 gap-1.5"
      >
        {filterTabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(tab.key);
                setPage(1);
              }}
              className={cn(
                "flex min-h-12 flex-col items-center justify-center rounded-xl border-2 px-1.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-muted"
              )}
            >
              <span className="truncate">{tab.label}</span>
              <span
                className={cn(
                  "text-[11px] font-extrabold",
                  active ? "text-primary-foreground/90" : "text-muted-foreground"
                )}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredCustomers.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Users className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-extrabold text-foreground">
              {t.pages.customers.emptyTitle}
            </h2>
            <p className="mt-1 max-w-xs text-sm font-medium text-muted-foreground">
              {t.pages.customers.emptyBody}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {paginatedCustomers.map((customer, index) => {
            const globalIndex = (safePage - 1) * pageSize + index;
            const effectiveRate = resolveEffectiveRate(
              customer.customRate,
              customer.milkType,
              defaultCowRate,
              defaultBuffaloRate
            );
            const hasCustomRate =
              customer.customRate !== null && customer.customRate !== "";
            const openingBal = Number(customer.openingBalance) || 0;

            return (
              <Card
                key={customer.id}
                className={cn(
                  "transition-opacity",
                  !customer.isActive && "opacity-75 bg-muted/40"
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-muted px-1.5 text-xs font-extrabold text-muted-foreground">
                          #{globalIndex + 1}
                        </span>
                        <h3 className="truncate text-lg font-extrabold text-foreground">
                          {customer.name}
                        </h3>
                        {!customer.isActive ? (
                          <span className="rounded-md bg-destructive/15 px-2 py-0.5 text-xs font-extrabold text-destructive">
                            {t.pages.customers.inactiveBadge}
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        <span>+91 {customer.phone}</span>
                      </div>

                      {customer.address ? (
                        <p className="mt-1 text-sm font-medium text-muted-foreground">
                          {customer.address}
                        </p>
                      ) : null}
                    </div>

                    {canReorder ? (
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleMove(customer.id, "up")}
                          disabled={isPending || globalIndex === 0}
                          aria-label={t.pages.customers.moveUp}
                          className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-border bg-background text-foreground hover:bg-muted disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowUp className="h-5 w-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleMove(customer.id, "down")}
                          disabled={
                            isPending ||
                            globalIndex === filteredCustomers.length - 1
                          }
                          aria-label={t.pages.customers.moveDown}
                          className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-border bg-background text-foreground hover:bg-muted disabled:opacity-35 cursor-pointer"
                        >
                          <ArrowDown className="h-5 w-5" />
                        </button>
                      </div>
                    ) : null}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-extrabold">
                    <span className="rounded-lg bg-accent px-2.5 py-1.5 text-accent-foreground">
                      {t.common[customer.milkType]} •{" "}
                      {Number(customer.defaultQty)}
                      {t.common.litersUnit}
                    </span>
                    <span className="rounded-lg border border-border bg-muted px-2.5 py-1.5 text-foreground">
                      ₹{effectiveRate}
                      {t.common.perLiter} (
                      {hasCustomRate
                        ? t.pages.customers.customRateTag
                        : t.pages.customers.defaultRateTag}
                      )
                    </span>
                    <span className="rounded-lg border border-border bg-background px-2.5 py-1.5 text-foreground">
                      {t.common[customer.shift]}
                    </span>
                    {openingBal !== 0 ? (
                      <span className="rounded-lg bg-amber-100 px-2.5 py-1.5 text-amber-950">
                        {t.pages.customers.udhaarLabel}: ₹{openingBal}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => openEditDrawer(customer)}
                      disabled={isPending}
                    >
                      <Edit3 className="h-4 w-4" />
                      <span>{t.common.edit}</span>
                    </Button>
                    <Button
                      type="button"
                      variant={customer.isActive ? "secondary" : "default"}
                      onClick={() => handleToggleActive(customer)}
                      disabled={isPending}
                    >
                      {customer.isActive ? (
                        <>
                          <UserX className="h-4 w-4" />
                          <span>{t.pages.customers.deactivateAction}</span>
                        </>
                      ) : (
                        <>
                          <RotateCcw className="h-4 w-4" />
                          <span>{t.pages.customers.reactivateAction}</span>
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <PaginationBar
            totalItems={filteredCustomers.length}
            pageSize={pageSize}
            currentPage={safePage}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size);
              setPage(1);
            }}
          />
        </div>
      )}

      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 mx-auto flex max-w-md justify-end px-4">
        <Button
          type="button"
          size="lg"
          onClick={openAddDrawer}
          className="pointer-events-auto rounded-full shadow-lg"
        >
          <Plus className="h-5 w-5" strokeWidth={2.5} />
          <span>{t.pages.customers.addCustomer}</span>
        </Button>
      </div>

      <CustomerDrawer
        key={drawerKey}
        open={drawerOpen}
        customer={editingCustomer}
        defaultCowRate={defaultCowRate}
        defaultBuffaloRate={defaultBuffaloRate}
        onClose={() => setDrawerOpen(false)}
        onSaved={(msg) => showToast("success", msg)}
        onError={(msg) => showToast("error", msg)}
      />

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
