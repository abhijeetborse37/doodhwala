"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Milk, AlertCircle } from "lucide-react";
import { signUpAction, type AuthActionState } from "@/app/(auth)/actions";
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

const INITIAL_STATE: AuthActionState = {};

export function SignUpForm() {
  const { t } = useI18n();
  const [state, formAction, isPending] = useActionState(
    signUpAction,
    INITIAL_STATE
  );

  return (
    <Card className="w-full border-2 border-border shadow-md">
      <CardHeader className="space-y-2 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <Milk className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
              {t.app.name}
            </p>
            <CardTitle className="text-2xl">{t.auth.signupTitle}</CardTitle>
          </div>
        </div>
        <CardDescription className="text-base">
          {t.auth.signupSubtitle}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form action={formAction} className="space-y-4" noValidate>
          {state.error ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border-2 border-destructive/40 bg-destructive/10 p-3.5 text-sm font-semibold text-destructive"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{state.error}</span>
            </div>
          ) : null}

          <div className="space-y-2">
            <Label htmlFor="signup-name">{t.auth.nameLabel}</Label>
            <Input
              id="signup-name"
              name="name"
              type="text"
              autoComplete="name"
              required
              placeholder={t.auth.namePlaceholder}
            />
            {state.fieldErrors?.name?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {state.fieldErrors.name[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="signup-business">{t.auth.businessNameLabel}</Label>
            <Input
              id="signup-business"
              name="businessName"
              type="text"
              autoComplete="organization"
              required
              placeholder={t.auth.businessNamePlaceholder}
            />
            {state.fieldErrors?.businessName?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {state.fieldErrors.businessName[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="signup-phone">{t.auth.phoneLabel}</Label>
            <div className="flex items-center gap-2">
              <span className="flex h-12 shrink-0 items-center rounded-xl border-2 border-input bg-muted px-3 text-base font-bold text-foreground">
                +91
              </span>
              <Input
                id="signup-phone"
                name="phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                autoComplete="tel-national"
                required
                placeholder={t.auth.phonePlaceholder}
              />
            </div>
            {state.fieldErrors?.phone?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {state.fieldErrors.phone[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="signup-email">{t.auth.emailLabel}</Label>
            <Input
              id="signup-email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              placeholder={t.auth.emailPlaceholder}
            />
            {state.fieldErrors?.email?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {state.fieldErrors.email[0]}
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="signup-password">{t.auth.passwordLabel}</Label>
            <Input
              id="signup-password"
              name="password"
              type="password"
              autoComplete="new-password"
              required
              placeholder={t.auth.passwordPlaceholder}
            />
            {state.fieldErrors?.password?.[0] ? (
              <p className="text-sm font-semibold text-destructive">
                {state.fieldErrors.password[0]}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={isPending}
          >
            {isPending ? t.auth.creatingAccount : t.auth.signUpButton}
          </Button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center text-sm font-medium text-muted-foreground">
          {t.auth.haveAccount}{" "}
          <Link
            href="/login"
            className="inline-flex min-h-12 items-center font-bold text-primary underline-offset-4 hover:underline"
          >
            {t.auth.signInLink}
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
