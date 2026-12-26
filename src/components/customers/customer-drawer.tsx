"use client";

import { useRef, useState, useTransition, type FormEvent } from "react";
import { X, AlertCircle, UserX, RotateCcw } from "lucide-react";
import {
  createCustomerAction,
  toggleCustomerActiveAction,
  updateCustomerAction,
} from "@/actions/customers";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resolveDefaultRate, type MilkType } from "@/lib/rates";
import { cn } from "@/lib/utils";

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  address: string | null;
  milkType: MilkType;
  defaultQty: string;
  customRate: string | null;
  shift: "morning" | "evening" | "both";
  openingBalance: string;
  isActive: boolean;
  sortOrder: number;
}

interface CustomerDrawerProps {
  open: boolean;
  customer: CustomerRecord | null;
  defaultCowRate: number;
  defaultBuffaloRate: number;
  onClose: () => void;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

const QUICK_QUANTITIES = ["0.5", "0.75", "1", "1.5", "2"];

export function CustomerDrawer({
  open,
  customer,
  defaultCowRate,
  defaultBuffaloRate,
  onClose,
  onSaved,
  onError,
}: CustomerDrawerProps) {
  const { t } = useI18n();
  const [isPending, startTransition] = useTransition();
  const drawerRef = useRef<HTMLDivElement>(null);

  const isEditing = Boolean(customer);

  const [name, setName] = useState(customer?.name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [address, setAddress] = useState(customer?.address ?? "");
  const [milkType, setMilkType] = useState<MilkType>(
    customer?.milkType ?? "buffalo"
  );
  const [defaultQty, setDefaultQty] = useState(
    customer ? String(Number(customer.defaultQty)) : "1"
  );
  const [shift, setShift] = useState<"morning" | "evening" | "both">(
    customer?.shift ?? "morning"
  );
  const [customRate, setCustomRate] = useState(
    customer?.customRate ? String(Number(customer.customRate)) : ""
  );
  const [openingBalance, setOpeningBalance] = useState(
    customer ? String(Number(customer.openingBalance)) : "0"
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);

  if (!open) return null;

  const fallbackRate = resolveDefaultRate(
    milkType,
    defaultCowRate,
    defaultBuffaloRate
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);

    startTransition(async () => {
      try {
        const payload = {
          name,
          phone,
          address,
          milkType,
          defaultQty,
          customRate: customRate.trim() === "" ? null : customRate,
          shift,
          openingBalance,
        };

        const result = customer
          ? await updateCustomerAction({ id: customer.id, ...payload })
          : await createCustomerAction(payload);

        if (!result.ok) {
          setFieldErrors(result.fieldErrors ?? {});
          setFormError(result.error ?? "Failed to save customer.");
          onError(result.error ?? "Failed to save customer.");
          drawerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
          return;
        }

        onSaved(
          customer ? `${name} updated!` : `${name} added to route!`
        );
        onClose();
      } catch (err) {
        const message =
          err instanceof Error && err.message
            ? err.message
            : "Network or server error while saving customer. Please refresh and try again.";
        setFormError(message);
        onError(message);
        drawerRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  function handleToggleActive() {
    if (!customer) return;
    startTransition(async () => {
      try {
        const nextActive = !customer.isActive;
        const result = await toggleCustomerActiveAction({
          id: customer.id,
          isActive: nextActive,
        });
        if (!result.ok) {
          onError(result.error ?? "Failed to update customer status.");
          return;
        }
        onSaved(
          nextActive
            ? `${customer.name} reactivated.`
            : `${customer.name} marked inactive.`
        );
        onClose();
      } catch {
        onError("Could not update customer status. Please try again.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[2px] sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-drawer-title"
    >
      <div
        ref={drawerRef}
        className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border-2 border-border bg-card p-5 pb-8 shadow-2xl sm:rounded-3xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
          <h2
            id="customer-drawer-title"
            className="text-xl font-extrabold text-foreground"
          >
            {isEditing
              ? t.pages.customers.editCustomer
              : t.pages.customers.addCustomer}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.cancel}
            className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-border bg-muted text-foreground hover:bg-secondary cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border-2 border-destructive/40 bg-destructive/10 p-3 text-sm font-semibold text-destructive"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{formError}</span>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="cust-name">{t.pages.customers.nameLabel}</Label>
            <Input
              id="cust-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.pages.customers.namePlaceholder}
              required
            />
            {fieldErrors.name?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {fieldErrors.name[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-phone">{t.pages.customers.phoneLabel}</Label>
            <div className="flex items-center gap-2">
              <span className="flex h-12 shrink-0 items-center rounded-xl border-2 border-input bg-muted px-3 text-base font-bold text-foreground">
                +91
              </span>
              <Input
                id="cust-phone"
                type="tel"
                inputMode="numeric"
                value={phone}
                onChange={(e) => {
                  let digits = e.target.value.replace(/\D/g, "").replace(/^0+/, "");
                  if (digits.length > 10 && digits.startsWith("91")) {
                    digits = digits.slice(2);
                  }
                  setPhone(digits.slice(0, 10));
                }}
                placeholder={t.pages.customers.phonePlaceholder}
                required
              />
            </div>
            {fieldErrors.phone?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {fieldErrors.phone[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-address">
              {t.pages.customers.addressLabel}
            </Label>
            <Input
              id="cust-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={t.pages.customers.addressPlaceholder}
            />
            {fieldErrors.address?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {fieldErrors.address[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label>{t.pages.customers.milkTypeLabel}</Label>
            <div className="grid grid-cols-3 gap-2">
              {(["buffalo", "cow", "both"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setMilkType(type)}
                  className={cn(
                    "min-h-12 rounded-xl border-2 px-3 text-sm font-bold transition-colors cursor-pointer",
                    milkType === type
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  {t.common[type]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cust-qty">
              {t.pages.customers.defaultQtyLabel}
            </Label>
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {QUICK_QUANTITIES.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setDefaultQty(q)}
                  className={cn(
                    "min-h-12 rounded-xl border-2 px-1 text-xs font-extrabold transition-colors sm:text-sm cursor-pointer",
                    Number(defaultQty) === Number(q)
                      ? "border-primary bg-accent text-accent-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  {q}L
                </button>
              ))}
            </div>
            <Input
              id="cust-qty"
              type="number"
              step="any"
              min="0.25"
              max="100"
              inputMode="decimal"
              value={defaultQty}
              onChange={(e) => setDefaultQty(e.target.value)}
              required
            />
            {fieldErrors.defaultQty?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {fieldErrors.defaultQty[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label>{t.pages.customers.shiftLabel}</Label>
            <div className="grid grid-cols-3 gap-2">
              {(["morning", "evening", "both"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setShift(s)}
                  className={cn(
                    "min-h-12 rounded-xl border-2 px-3 text-sm font-bold transition-colors cursor-pointer",
                    shift === s
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  {t.common[s]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="cust-custom-rate">
                {t.pages.customers.customRateLabel}
              </Label>
              <Input
                id="cust-custom-rate"
                type="number"
                step="0.5"
                min="1"
                max="1000"
                inputMode="decimal"
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                placeholder={`${t.pages.customers.customRatePlaceholderPrefix} ₹${fallbackRate}/L`}
              />
              {fieldErrors.customRate?.[0] ? (
                <p className="text-xs font-semibold text-destructive">
                  {fieldErrors.customRate[0]}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="cust-opening-balance">
                {t.pages.customers.openingBalanceLabel}
              </Label>
              <Input
                id="cust-opening-balance"
                type="number"
                step="1"
                inputMode="decimal"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
              />
              {fieldErrors.openingBalance?.[0] ? (
                <p className="text-xs font-semibold text-destructive">
                  {fieldErrors.openingBalance[0]}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex gap-2.5 pt-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={onClose}
              disabled={isPending}
            >
              {t.common.cancel}
            </Button>
            <Button
              type="submit"
              size="lg"
              className="flex-1"
              disabled={isPending}
            >
              {isPending ? t.common.saving : t.common.save}
            </Button>
          </div>

          {customer ? (
            <Button
              type="button"
              variant={customer.isActive ? "destructive" : "secondary"}
              size="lg"
              className="w-full"
              disabled={isPending}
              onClick={handleToggleActive}
            >
              {customer.isActive ? (
                <>
                  <UserX className="h-5 w-5" />
                  <span>{t.pages.customers.deactivateAction}</span>
                </>
              ) : (
                <>
                  <RotateCcw className="h-5 w-5" />
                  <span>{t.pages.customers.reactivateAction}</span>
                </>
              )}
            </Button>
          ) : null}
        </form>
      </div>
    </div>
  );
}
