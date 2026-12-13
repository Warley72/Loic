import type { Metadata } from "next";
import { RegisterForm } from "@/features/auth/components/RegisterForm/RegisterForm";

export const metadata: Metadata = {
  title: "Criar conta",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
