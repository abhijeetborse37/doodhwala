import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth/signup-form";

export const metadata: Metadata = {
  title: "Create Account | Doodhwala",
};

export default function SignUpPage() {
  return <SignUpForm />;
}
