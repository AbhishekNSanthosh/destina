"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons";
import { PhoneOTPForm } from "@/components/auth/PhoneOTPForm";
import { resetPassword } from "@/lib/firebase/client";
import toast from "react-hot-toast";

const EmailSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type EmailForm = z.infer<typeof EmailSchema>;
type Tab = "social" | "email" | "phone";

export default function LoginPage() {
  const { signInEmail } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("social");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<EmailForm>({ resolver: zodResolver(EmailSchema) });

  async function onSubmit(data: EmailForm) {
    setLoading(true);
    try {
      await signInEmail(data.email, data.password);
      router.push("/dashboard");
    } catch {
      // error shown by context
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    const email = getValues("email");
    if (!email) {
      toast.error("Enter your email address first");
      return;
    }
    try {
      await resetPassword(email);
      toast.success("Password reset email sent!");
    } catch {
      toast.error("Failed to send reset email");
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "social", label: "Social" },
    { id: "email", label: "Email" },
    { id: "phone", label: "Phone" },
  ];

  return (
    <div className="card p-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back</h1>
      <p className="text-gray-500 text-sm mb-6">
        Sign in to continue your journey
      </p>

      {/* Tab selector */}
      <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition ${
              tab === t.id
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "social" && <SocialAuthButtons />}

      {tab === "email" && (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            required
            {...register("email")}
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            required
            {...register("password")}
          />
          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-xs text-primary-600 hover:underline text-right -mt-2"
          >
            Forgot password?
          </button>
          <Button type="submit" loading={loading} className="w-full">
            Sign in
          </Button>
        </form>
      )}

      {tab === "phone" && <PhoneOTPForm />}

      <p className="text-center text-sm text-gray-500 mt-6">
        No account?{" "}
        <Link
          href="/register"
          className="text-primary-600 font-medium hover:underline"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}
