"use client";

import { useState, type FormEvent } from "react";
import { Minus, Plus, X, Ban } from "lucide-react";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const PRESET_QUANTITIES = [0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];

export interface QuantityEditTarget {
  customerId: string;
  name: string;
  defaultQty: number;
  effectiveRate: number;
  quantity: number;
}

interface QuantityEditorDrawerProps {
  open: boolean;
  target: QuantityEditTarget | null;
  onClose: () => void;
  onConfirm: (nextQty: number, explicitStatus?: "delivered" | "absent" | "extra") => void;
}

export function QuantityEditorDrawer({
  open,
  target,
  onClose,
  onConfirm,
}: QuantityEditorDrawerProps) {
  const { t } = useI18n();
  const [qtyText, setQtyText] = useState(
    target ? String(target.quantity) : "1"
  );
  const [error, setError] = useState<string | null>(null);

  if (!open || !target) return null;

  const parsedNum = Number(qtyText);
  const isValidNum =
    qtyText.trim() !== "" &&
    Number.isFinite(parsedNum) &&
    parsedNum >= 0 &&
    parsedNum <= 100;
  const previewQty = isValidNum
    ? Math.round(parsedNum * 100) / 100
    : 0;
  const previewAmount = Math.round(previewQty * target.effectiveRate * 100) / 100;

  function stepQty(delta: number) {
    setError(null);
    const base = Number.isFinite(parsedNum) && qtyText.trim() !== "" ? parsedNum : 0;
    const next = Math.max(0, Math.min(100, Math.round((base + delta) * 100) / 100));
    setQtyText(String(next));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValidNum) {
      setError("Enter a valid quantity between 0 and 100 L.");
      return;
    }
    const rounded = Math.round(parsedNum * 100) / 100;
    onConfirm(rounded);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-[2px] sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qty-editor-title"
    >
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border-2 border-border bg-card p-5 pb-8 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
          <div className="min-w-0">
            <h2
              id="qty-editor-title"
              className="text-xl font-extrabold text-foreground"
            >
              {t.pages.today.editQtyTitle}
            </h2>
            <p className="truncate text-sm font-bold text-primary">
              {target.name} • ₹{target.effectiveRate}
              {t.common.perLiter}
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
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label htmlFor="runtime-qty-input">
                {t.pages.today.customQtyLabel}
              </Label>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setQtyText(String(target.defaultQty));
                }}
                className="rounded-lg bg-accent px-2.5 py-1 text-xs font-extrabold text-accent-foreground hover:bg-emerald-100 cursor-pointer"
              >
                {t.pages.today.defaultChip}: {target.defaultQty}
                {t.common.litersUnit}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => stepQty(-0.25)}
                aria-label="Decrease by 0.25 liter"
                className="flex h-14 min-w-14 shrink-0 items-center justify-center rounded-xl border-2 border-border bg-muted px-3 text-sm font-black text-foreground hover:bg-secondary active:scale-95 cursor-pointer"
              >
                <Minus className="h-4 w-4" />
                <span className="ml-0.5">0.25</span>
              </button>

              <Input
                id="runtime-qty-input"
                type="number"
                step="any"
                min="0"
                max="100"
                inputMode="decimal"
                autoFocus
                value={qtyText}
                onChange={(e) => {
                  setError(null);
                  setQtyText(e.target.value);
                }}
                className="h-14 text-center text-2xl font-black tabular-nums"
              />

              <button
                type="button"
                onClick={() => stepQty(0.25)}
                aria-label="Increase by 0.25 liter"
                className="flex h-14 min-w-14 shrink-0 items-center justify-center rounded-xl border-2 border-border bg-muted px-3 text-sm font-black text-foreground hover:bg-secondary active:scale-95 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span className="ml-0.5">0.25</span>
              </button>
            </div>

            {error ? (
              <p className="text-sm font-semibold text-destructive">{error}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {PRESET_QUANTITIES.map((preset) => {
              const active = isValidNum && previewQty === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setError(null);
                    setQtyText(String(preset));
                  }}
                  className={cn(
                    "min-h-12 rounded-xl border-2 px-2 text-sm font-extrabold transition-colors active:scale-95 cursor-pointer",
                    active
                      ? "border-primary bg-primary text-primary-foreground shadow-xs"
                      : "border-border bg-background text-foreground hover:bg-muted"
                  )}
                >
                  {preset}
                  {t.common.litersUnit}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/60 px-4 py-3 text-sm">
            <span className="font-bold text-muted-foreground">
              {t.pages.today.estimatedAmountLabel}
            </span>
            <span className="text-lg font-black text-foreground tabular-nums">
              {previewQty} {t.common.litersUnit} × ₹{target.effectiveRate} = ₹
              {previewAmount}
            </span>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="destructive"
              size="lg"
              onClick={() => {
                onConfirm(0, "absent");
                onClose();
              }}
              className="shrink-0 px-4"
            >
              <Ban className="h-4 w-4" />
              <span>0 {t.common.litersUnit}</span>
            </Button>

            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={onClose}
              className="flex-1"
            >
              {t.common.cancel}
            </Button>

            <Button type="submit" size="lg" className="flex-1">
              {t.pages.today.saveQtyButton}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
