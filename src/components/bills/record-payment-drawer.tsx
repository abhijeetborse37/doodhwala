"use client";

import { useState, useTransition, type FormEvent } from "react";
import { AlertCircle, Banknote, IndianRupee, QrCode, X } from "lucide-react";
import { recordPaymentAction } from "@/actions/payments";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface PaymentTarget {
  customerId: string;
  name: string;
  netPayable: number;
}

interface RecordPaymentDrawerProps {
  open: boolean;
  target: PaymentTarget | null;
  defaultDate: string;
  onClose: () => void;
  onSaved: (message: string) => void;
  onError: (message: string) => void;
}

export function RecordPaymentDrawer({
  open,
  target,
  defaultDate,
  onClose,
  onSaved,
  onError,
}: RecordPaymentDrawerProps) {
  const { t } = useI18n();
  const [isPending, startTransition] = useTransition();

  const [amount, setAmount] = useState(
    target && target.netPayable > 0 ? String(target.netPayable) : ""
  );
  const [paymentMode, setPaymentMode] = useState<"cash" | "upi">("cash");
  const [paymentDate, setPaymentDate] = useState(defaultDate);
  const [notes, setNotes] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);

  if (!open || !target) return null;

  const fullAmountDisplay =
    Math.round(target.netPayable * 100) / 100;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!target) return;
    setFieldErrors({});
    setFormError(null);

    startTransition(async () => {
      const result = await recordPaymentAction({
        customerId: target.customerId,
        amount,
        paymentMode,
        paymentDate,
        notes,
      });

      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.error ?? "Failed to record payment.");
        onError(result.error ?? "Failed to record payment.");
        return;
      }

      onSaved(`${t.pages.bills.paymentSavedToast} (₹${amount})`);
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[2px] sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-drawer-title"
    >
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border-2 border-border bg-card p-5 pb-8 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
          <div className="min-w-0">
            <h2
              id="payment-drawer-title"
              className="text-xl font-extrabold text-foreground"
            >
              {t.pages.bills.paymentDrawerTitle}
            </h2>
            <p className="truncate text-sm font-bold text-primary">
              {target.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.cancel}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-border bg-muted text-foreground hover:bg-secondary cursor-pointer"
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

          {fullAmountDisplay > 0 ? (
            <div>
              <button
                type="button"
                onClick={() => setAmount(String(fullAmountDisplay))}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-primary bg-accent px-4 py-2 text-base font-extrabold text-accent-foreground hover:bg-emerald-100 active:scale-[0.99] cursor-pointer"
              >
                <IndianRupee className="h-4 w-4" />
                <span>
                  {t.pages.bills.fullAmountChip} (₹{fullAmountDisplay})
                </span>
              </button>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="pay-amount">{t.pages.bills.amountLabel}</Label>
            <Input
              id="pay-amount"
              type="number"
              step="0.01"
              min="0.01"
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
            {fieldErrors.amount?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {fieldErrors.amount[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label>{t.pages.bills.paymentModeLabel}</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMode("cash")}
                className={cn(
                  "flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 px-3 text-base font-bold transition-colors cursor-pointer",
                  paymentMode === "cash"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <Banknote className="h-5 w-5" />
                <span>{t.pages.bills.cashMode}</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode("upi")}
                className={cn(
                  "flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 px-3 text-base font-bold transition-colors cursor-pointer",
                  paymentMode === "upi"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted"
                )}
              >
                <QrCode className="h-5 w-5" />
                <span>{t.pages.bills.upiMode}</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pay-date">{t.pages.bills.paymentDateLabel}</Label>
            <Input
              id="pay-date"
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              required
            />
            {fieldErrors.paymentDate?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {fieldErrors.paymentDate[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pay-notes">{t.pages.bills.notesLabel}</Label>
            <Input
              id="pay-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.pages.bills.notesPlaceholder}
              maxLength={250}
            />
            {fieldErrors.notes?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {fieldErrors.notes[0]}
              </p>
            ) : null}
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
              {isPending ? t.common.saving : t.pages.bills.savePaymentButton}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
