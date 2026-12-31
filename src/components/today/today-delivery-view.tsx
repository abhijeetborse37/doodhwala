"use client";

import {
  startTransition,
  useEffect,
  useMemo,
  useOptimistic,
  useState,
  useTransition,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  CheckCheck,
  Milk,
  Minus,
  Moon,
  Pencil,
  Plus,
  Search,
  Sun,
  X,
} from "lucide-react";
import {
  markAllRemainingDeliveredAction,
  upsertDeliveryAction,
} from "@/actions/deliveries";
import { useI18n } from "@/components/providers/i18n-provider";
import { QuantityEditorDrawer } from "@/components/today/quantity-editor-drawer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DateNavigator } from "@/components/ui/date-navigator";
import { Input } from "@/components/ui/input";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { ToastBanner, useToast } from "@/components/ui/toast-banner";
import { shiftDateString } from "@/lib/date";
import type { MilkType } from "@/lib/rates";
import { cn } from "@/lib/utils";

export type DeliveryUiStatus = "pending" | "delivered" | "absent" | "extra";

export interface DeliveryRowItem {
  customerId: string;
  name: string;
  phone: string;
  address: string | null;
  milkType: MilkType;
  defaultQty: number;
  effectiveRate: number;
  quantity: number;
  status: DeliveryUiStatus;
}

type OptimisticAction =
  | {
      type: "set_one";
      customerId: string;
      quantity: number;
      status: Exclude<DeliveryUiStatus, "pending">;
    }
  | {
      type: "mark_all_remaining";
    };

function deliveryReducer(
  state: DeliveryRowItem[],
  action: OptimisticAction
): DeliveryRowItem[] {
  if (action.type === "set_one") {
    return state.map((item) =>
      item.customerId === action.customerId
        ? {
            ...item,
            quantity: action.quantity,
            status: action.status,
          }
        : item
    );
  }

  return state.map((item) =>
    item.status === "pending"
      ? {
          ...item,
          quantity: item.defaultQty,
          status: item.defaultQty === 0 ? "absent" : "delivered",
        }
      : item
  );
}

interface TodayDeliveryViewProps {
  selectedDate: string;
  todayDate: string;
  selectedShift: "morning" | "evening";
  items: DeliveryRowItem[];
}

export function TodayDeliveryView({
  selectedDate,
  todayDate,
  selectedShift,
  items,
}: TodayDeliveryViewProps) {
  const { t } = useI18n();
  const router = useRouter();
  const [optimisticItems, applyOptimistic] = useOptimistic(
    items,
    deliveryReducer
  );
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [isNavigating, startNavTransition] = useTransition();
  const [pendingNav, setPendingNav] = useState<{
    date: string;
    shift: "morning" | "evening";
  } | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [editingItem, setEditingItem] = useState<DeliveryRowItem | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const { toast, showToast, dismissToast } = useToast();

  const activeDate = isNavigating && pendingNav ? pendingNav.date : selectedDate;
  const activeShift =
    isNavigating && pendingNav ? pendingNav.shift : selectedShift;

  useEffect(() => {
    const prevDate = shiftDateString(selectedDate, -1);
    router.prefetch(`/today?date=${prevDate}&shift=${selectedShift}`);
    if (selectedDate < todayDate) {
      const nextDate = shiftDateString(selectedDate, 1);
      router.prefetch(`/today?date=${nextDate}&shift=${selectedShift}`);
    }
    const otherShift = selectedShift === "morning" ? "evening" : "morning";
    router.prefetch(`/today?date=${selectedDate}&shift=${otherShift}`);
  }, [router, selectedDate, selectedShift, todayDate]);

  function navigateTo(nextDate: string, nextShift: "morning" | "evening") {
    if (nextDate === activeDate && nextShift === activeShift) return;
    setPage(1);
    setPendingNav({ date: nextDate, shift: nextShift });
    startNavTransition(() => {
      router.replace(`/today?date=${nextDate}&shift=${nextShift}`);
    });
  }

  const summary = useMemo(() => {
    let totalLiters = 0;
    let doneCount = 0;
    let pendingCount = 0;

    for (const item of optimisticItems) {
      if (item.status === "pending") {
        pendingCount += 1;
      } else {
        doneCount += 1;
        if (item.status === "delivered" || item.status === "extra") {
          totalLiters += item.quantity;
        }
      }
    }

    return {
      totalLiters: Math.round(totalLiters * 100) / 100,
      doneCount,
      pendingCount,
      totalCount: optimisticItems.length,
    };
  }, [optimisticItems]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return optimisticItems;
    return optimisticItems.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.phone.includes(q) ||
        (item.address?.toLowerCase().includes(q) ?? false)
    );
  }, [optimisticItems, search]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredItems.slice(start, start + pageSize);
  }, [filteredItems, safePage, pageSize]);

  function handleMarkDelivery(
    item: DeliveryRowItem,
    nextQty: number,
    explicitStatus?: "delivered" | "absent" | "extra"
  ) {
    const clampedQty = Math.max(0, Math.round(nextQty * 100) / 100);
    const nextStatus: "delivered" | "absent" | "extra" =
      explicitStatus ??
      (clampedQty === 0
        ? "absent"
        : clampedQty === item.defaultQty
          ? "delivered"
          : "extra");

    startTransition(async () => {
      applyOptimistic({
        type: "set_one",
        customerId: item.customerId,
        quantity: nextStatus === "absent" ? 0 : clampedQty,
        status: nextStatus,
      });

      try {
        const result = await upsertDeliveryAction({
          customerId: item.customerId,
          deliveryDate: selectedDate,
          shift: selectedShift,
          quantity: nextStatus === "absent" ? 0 : clampedQty,
          status: nextStatus,
        });

        if (!result.ok) {
          showToast(
            "error",
            result.error ?? "Failed to update delivery. Reverted."
          );
        }
      } catch {
        showToast(
          "error",
          "Could not save delivery. Please check your connection and try again."
        );
      }
    });
  }

  function handleMarkAllRemaining() {
    if (summary.pendingCount === 0) return;
    setIsMarkingAll(true);

    startTransition(async () => {
      applyOptimistic({ type: "mark_all_remaining" });

      try {
        const result = await markAllRemainingDeliveredAction({
          deliveryDate: selectedDate,
          shift: selectedShift,
        });

        if (!result.ok) {
          showToast(
            "error",
            result.error ?? "Could not mark remaining deliveries."
          );
        }
      } catch {
        showToast(
          "error",
          "Could not mark remaining deliveries. Please try again."
        );
      } finally {
        setIsMarkingAll(false);
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Sticky Top Header */}
      <div className="sticky top-16 z-20 -mx-4 space-y-2.5 border-b-2 border-border bg-background/95 px-4 pt-2 pb-3 backdrop-blur-sm">
        <DateNavigator
          activeDate={activeDate}
          todayDate={todayDate}
          isNavigating={isNavigating}
          onSelectDate={(nextDate) => navigateTo(nextDate, activeShift)}
        />

        {/* Shift Toggle */}
        <div
          role="tablist"
          aria-label="Delivery Shift"
          className="grid grid-cols-2 gap-2 rounded-2xl border-2 border-border bg-card p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeShift === "morning"}
            onClick={() => navigateTo(activeDate, "morning")}
            className={cn(
              "flex min-h-12 items-center justify-center gap-2 rounded-xl text-base font-extrabold transition-colors cursor-pointer",
              activeShift === "morning"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-foreground hover:bg-muted"
            )}
          >
            <Sun className="h-5 w-5" />
            <span>{t.pages.today.morningShift}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeShift === "evening"}
            onClick={() => navigateTo(activeDate, "evening")}
            className={cn(
              "flex min-h-12 items-center justify-center gap-2 rounded-xl text-base font-extrabold transition-colors cursor-pointer",
              activeShift === "evening"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-foreground hover:bg-muted"
            )}
          >
            <Moon className="h-5 w-5" />
            <span>{t.pages.today.eveningShift}</span>
          </button>
        </div>

        {/* Live Summary Bar */}
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border-2 border-primary/30 bg-accent px-3.5 py-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-accent-foreground">
              {t.pages.today.totalLitersLabel}
            </p>
            <p className="text-xl font-black text-foreground">
              {summary.totalLiters} {t.common.litersUnit}
            </p>
          </div>
          <div className="rounded-xl border-2 border-border bg-card px-3.5 py-2.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wide text-muted-foreground">
              {t.pages.today.doneCountLabel}
            </p>
            <p className="text-xl font-black text-foreground">
              {summary.doneCount}/{summary.totalCount}
            </p>
          </div>
        </div>
      </div>

      {/* Mark All Remaining Button */}
      {summary.totalCount > 0 && summary.pendingCount > 0 ? (
        <Button
          type="button"
          size="lg"
          onClick={handleMarkAllRemaining}
          disabled={isMarkingAll}
          className="w-full"
        >
          <CheckCheck className="h-5 w-5" />
          <span>
            {isMarkingAll
              ? t.pages.today.markingAll
              : `${t.pages.today.markAllRemaining} (${summary.pendingCount})`}
          </span>
        </Button>
      ) : null}

      {/* Search Bar */}
      {optimisticItems.length > 0 ? (
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            inputMode="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t.pages.today.searchPlaceholder}
            aria-label={t.pages.today.searchPlaceholder}
            className={cn("pl-11", search && "pr-12")}
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              aria-label={t.pages.today.clearSearch}
              className="absolute top-1/2 right-1.5 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Delivery List */}
      <div
        className={cn(
          "space-y-4 transition-opacity",
          isNavigating && "pointer-events-none opacity-60"
        )}
      >
        {optimisticItems.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Milk className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-extrabold text-foreground">
              {t.pages.today.emptyTitle}
            </h2>
            <p className="mt-1 max-w-xs text-sm font-medium text-muted-foreground">
              {t.pages.today.emptyBody}
            </p>
            <Link
              href="/customers"
              className="mt-4 inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 py-3 text-base font-bold text-primary-foreground"
            >
              {t.pages.today.addCustomersCta}
            </Link>
          </CardContent>
        </Card>
      ) : filteredItems.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Search className="h-6 w-6" />
            </div>
            <h2 className="text-lg font-extrabold text-foreground">
              {t.pages.today.noSearchResultsTitle}
            </h2>
            <p className="mt-1 max-w-xs text-sm font-medium text-muted-foreground">
              {t.pages.today.noSearchResultsBody}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearch("");
                setPage(1);
              }}
              className="mt-4"
            >
              {t.pages.today.clearSearch}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {paginatedItems.map((item) => {
            const isDelivered = item.status === "delivered";
            const isAbsent = item.status === "absent";
            const isExtra = item.status === "extra";
            const isPending = item.status === "pending";

            const statusLabel = isDelivered
              ? t.pages.today.deliveredStatus
              : isAbsent
                ? t.pages.today.absentStatus
                : isExtra
                  ? t.pages.today.extraStatus
                  : t.pages.today.pendingStatus;

            return (
              <Card
                key={item.customerId}
                className={cn(
                  "overflow-hidden border-2 transition-colors",
                  isDelivered && "border-primary bg-emerald-50/60",
                  isAbsent && "border-destructive/60 bg-red-50/60",
                  isExtra && "border-amber-600 bg-amber-50/70",
                  isPending && "border-border bg-card"
                )}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-black text-foreground">
                        {item.name}
                      </h3>
                      <p className="text-xs font-bold text-muted-foreground">
                        {t.common[item.milkType]} • ₹{item.effectiveRate}
                        {t.common.perLiter}
                        {item.address ? ` • ${item.address}` : ""}
                      </p>
                    </div>

                    {isPending ? (
                      <button
                        type="button"
                        onClick={() =>
                          handleMarkDelivery(item, item.defaultQty, "delivered")
                        }
                        aria-label={`${t.pages.today.deliveredAction} ${item.name}`}
                        className="shrink-0 rounded-lg bg-secondary px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide text-secondary-foreground hover:bg-primary hover:text-primary-foreground active:scale-95 cursor-pointer"
                      >
                        {statusLabel}
                      </button>
                    ) : (
                      <span
                        className={cn(
                          "shrink-0 rounded-lg px-2.5 py-1 text-xs font-extrabold uppercase tracking-wide",
                          isDelivered && "bg-primary text-primary-foreground",
                          isAbsent && "bg-destructive text-destructive-foreground",
                          isExtra && "bg-amber-600 text-white"
                        )}
                      >
                        {statusLabel}
                      </span>
                    )}
                  </div>

                  {/* Stepper + 1-Tap Actions */}
                  <div className="mt-3 flex items-center gap-1.5 sm:gap-2">
                    {/* -0.25L / Tap-to-Edit Qty / +0.25L */}
                    <div className="flex min-w-0 flex-1 items-center justify-between rounded-xl border-2 border-border bg-background p-1">
                      <button
                        type="button"
                        onClick={() =>
                          handleMarkDelivery(item, item.quantity - 0.25)
                        }
                        disabled={item.quantity <= 0 && isAbsent}
                        aria-label={`Decrease quantity for ${item.name} by 0.25 liter`}
                        className="flex h-12 shrink-0 items-center justify-center rounded-lg bg-muted px-2 text-xs font-black text-foreground hover:bg-secondary active:scale-95 disabled:opacity-35 sm:min-w-12 sm:px-2.5 sm:text-sm cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <span className="ml-0.5">0.25</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem(item);
                          setEditorKey((k) => k + 1);
                        }}
                        aria-label={`Edit quantity for ${item.name}`}
                        className="flex min-h-12 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg px-1.5 text-base font-black tabular-nums text-foreground hover:bg-muted/80 active:scale-95 sm:text-lg cursor-pointer"
                      >
                        <span className="truncate">
                          {item.quantity}
                          {t.common.litersUnit}
                        </span>
                        <Pencil
                          className="h-3.5 w-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleMarkDelivery(item, item.quantity + 0.25)
                        }
                        aria-label={`Increase quantity for ${item.name} by 0.25 liter`}
                        className="flex h-12 shrink-0 items-center justify-center rounded-lg bg-muted px-2 text-xs font-black text-foreground hover:bg-secondary active:scale-95 sm:min-w-12 sm:px-2.5 sm:text-sm cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        <span className="ml-0.5">0.25</span>
                      </button>
                    </div>

                    {/* Green Check (Confirms current qty, or restores defaultQty if Absent) */}
                    <button
                      type="button"
                      onClick={() => {
                        const qtyToDeliver =
                          item.status === "absent" || item.quantity <= 0
                            ? item.defaultQty
                            : item.quantity;
                        handleMarkDelivery(item, qtyToDeliver, "delivered");
                      }}
                      aria-label={`${t.pages.today.deliveredAction} ${item.name}`}
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 font-extrabold transition-colors active:scale-95 sm:h-14 sm:w-14 cursor-pointer",
                        isDelivered
                          ? "border-primary bg-primary text-primary-foreground shadow-sm"
                          : "border-primary bg-background text-primary hover:bg-accent"
                      )}
                    >
                      <Check className="h-6 w-6" strokeWidth={3} />
                    </button>

                    {/* Red X (Absent 0.00) */}
                    <button
                      type="button"
                      onClick={() => handleMarkDelivery(item, 0, "absent")}
                      aria-label={`${t.pages.today.absentAction} ${item.name}`}
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 font-extrabold transition-colors active:scale-95 sm:h-14 sm:w-14 cursor-pointer",
                        isAbsent
                          ? "border-destructive bg-destructive text-destructive-foreground shadow-sm"
                          : "border-destructive bg-background text-destructive hover:bg-red-50"
                      )}
                    >
                      <X className="h-6 w-6" strokeWidth={3} />
                    </button>
                  </div>
                </CardContent>
              </Card>
            );
          })}

          <PaginationBar
            totalItems={filteredItems.length}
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
      </div>

      <QuantityEditorDrawer
        key={editorKey}
        open={Boolean(editingItem)}
        target={editingItem}
        onClose={() => setEditingItem(null)}
        onConfirm={(nextQty, explicitStatus) => {
          if (!editingItem) return;
          handleMarkDelivery(editingItem, nextQty, explicitStatus);
        }}
      />

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
