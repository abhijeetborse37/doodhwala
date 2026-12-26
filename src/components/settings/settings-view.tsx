"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  LogOut,
  IndianRupee,
  Globe,
  Store,
  Check,
  AlertCircle,
} from "lucide-react";
import { updateSettingsAction } from "@/actions/settings";
import { signOutAction } from "@/app/(auth)/actions";
import { LanguageSwitcher } from "@/components/layout/language-switcher";
import { useI18n } from "@/components/providers/i18n-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToastBanner, useToast } from "@/components/ui/toast-banner";

interface SettingsViewProps {
  profile: {
    name: string;
    email: string;
    businessName: string;
    phone: string;
    upiId: string;
    defaultCowRate: string;
    defaultBuffaloRate: string;
  };
}

export function SettingsView({ profile }: SettingsViewProps) {
  const { t } = useI18n();
  const [isSaving, startSaving] = useTransition();
  const [isSigningOut, startSigningOut] = useTransition();

  const [businessName, setBusinessName] = useState(profile.businessName);
  const [phone, setPhone] = useState(profile.phone);
  const [upiId, setUpiId] = useState(profile.upiId);
  const [defaultCowRate, setDefaultCowRate] = useState(profile.defaultCowRate);
  const [defaultBuffaloRate, setDefaultBuffaloRate] = useState(
    profile.defaultBuffaloRate
  );
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const { toast, showToast, dismissToast } = useToast();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});
    setFormError(null);

    startSaving(async () => {
      const result = await updateSettingsAction({
        businessName,
        phone,
        upiId,
        defaultCowRate,
        defaultBuffaloRate,
      });

      if (!result.ok) {
        setFieldErrors(result.fieldErrors ?? {});
        setFormError(result.error ?? "Failed to save settings.");
        showToast("error", result.error ?? "Failed to save settings.");
        return;
      }

      showToast("success", t.pages.settings.settingsSavedToast);
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          {t.pages.settings.title}
        </h1>
        <p className="text-sm font-semibold text-muted-foreground">
          {t.pages.settings.subtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border-2 border-destructive/40 bg-destructive/10 p-3.5 text-sm font-semibold text-destructive"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{formError}</span>
          </div>
        ) : null}

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2.5">
              <Store className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">
                {t.pages.settings.profileCardTitle}
              </CardTitle>
            </div>
            <CardDescription>
              {profile.name} • {profile.email}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="settings-business">
                {t.auth.businessNameLabel}
              </Label>
              <Input
                id="settings-business"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder={t.auth.businessNamePlaceholder}
                required
              />
              {fieldErrors.businessName?.[0] ? (
                <p className="text-sm font-semibold text-destructive">
                  {fieldErrors.businessName[0]}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="settings-phone">{t.auth.phoneLabel}</Label>
              <div className="flex items-center gap-2">
                <span className="flex h-12 shrink-0 items-center rounded-xl border-2 border-input bg-muted px-3 text-base font-bold text-foreground">
                  +91
                </span>
                <Input
                  id="settings-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                  }
                  placeholder={t.auth.phonePlaceholder}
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
              <Label htmlFor="settings-upi">{t.pages.settings.upiLabel}</Label>
              <Input
                id="settings-upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder={t.pages.settings.upiPlaceholder}
                autoCapitalize="none"
                autoCorrect="off"
              />
              <p className="text-xs font-semibold text-muted-foreground">
                {t.pages.settings.upiHelper}
              </p>
              {fieldErrors.upiId?.[0] ? (
                <p className="text-sm font-semibold text-destructive">
                  {fieldErrors.upiId[0]}
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2.5">
              <IndianRupee className="h-5 w-5 text-primary" />
              <CardTitle className="text-lg">
                {t.pages.settings.ratesCardTitle}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="settings-cow-rate">
                {t.pages.settings.cowRateLabel}
              </Label>
              <Input
                id="settings-cow-rate"
                type="number"
                step="0.5"
                min="1"
                max="1000"
                inputMode="decimal"
                value={defaultCowRate}
                onChange={(e) => setDefaultCowRate(e.target.value)}
                required
              />
              {fieldErrors.defaultCowRate?.[0] ? (
                <p className="text-xs font-semibold text-destructive">
                  {fieldErrors.defaultCowRate[0]}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="settings-buffalo-rate">
                {t.pages.settings.buffaloRateLabel}
              </Label>
              <Input
                id="settings-buffalo-rate"
                type="number"
                step="0.5"
                min="1"
                max="1000"
                inputMode="decimal"
                value={defaultBuffaloRate}
                onChange={(e) => setDefaultBuffaloRate(e.target.value)}
                required
              />
              {fieldErrors.defaultBuffaloRate?.[0] ? (
                <p className="text-xs font-semibold text-destructive">
                  {fieldErrors.defaultBuffaloRate[0]}
                </p>
              ) : null}
            </div>
          </CardContent>
        </Card>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={isSaving}
        >
          <Check className="h-5 w-5" />
          <span>
            {isSaving ? t.common.saving : t.pages.settings.saveSettingsButton}
          </span>
        </Button>
      </form>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2.5">
            <Globe className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">
              {t.pages.settings.languageCardTitle}
            </CardTitle>
          </div>
          <CardDescription>{t.pages.settings.languageHelper}</CardDescription>
        </CardHeader>
        <CardContent>
          <LanguageSwitcher />
        </CardContent>
      </Card>

      <Button
        type="button"
        variant="destructive"
        size="lg"
        className="w-full"
        disabled={isSigningOut}
        onClick={() => startSigningOut(() => signOutAction())}
      >
        <LogOut className="h-5 w-5" />
        <span>{t.auth.signOutButton}</span>
      </Button>

      <ToastBanner toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
