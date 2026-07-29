"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Loader2,
  Building2,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { signup } from "@/actions/auth";

export function SignupForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      organizationName: "",
      fullName: "",
      email: "",
      password: "",
      trustWorkstation: true,
    } as any,
  });

  async function onSubmit(data: SignupInput & { fullName?: string; organizationName?: string }) {
    setServerError(null);
    setSuccessMessage(null);

    // Pass additional user metadata if your backend signup action supports it
    const result = await signup(data.email, data.password);

    if (result.error) {
      setServerError(result.error);
      return;
    }

    setSuccessMessage(
      "Account created successfully! Please check your email to verify your account."
    );
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      {/* Title & Header Description */}
      <div className="space-y-1.5 text-left">
        <h1 className="font-serif text-3xl font-normal text-[#162244]">
          Onboard New Organisation
        </h1>
        <p className="text-sm text-stone-500">
          Sign up to configure your organisation name, logo branding, and overview.
        </p>
      </div>

      {/* Main Container Card */}
      <div className="rounded-2xl border border-stone-200/80 bg-[#FAFAFA] p-8 shadow-sm">
        {serverError && (
          <div className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-600 border border-red-200">
            {serverError}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-700 border border-emerald-200">
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Organisation / Business Name */}
          <div className="space-y-2">
            <label
              htmlFor="organizationName"
              className="block text-[11px] font-bold tracking-wider text-stone-600 uppercase"
            >
              Organisation / Business Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Building2 className="absolute left-4 h-5 w-5 text-stone-400 stroke-[1.5]" />
              <input
                {...register("organizationName" as any)}
                id="organizationName"
                type="text"
                placeholder="Apex Creative Advisory"
                disabled={isSubmitting}
                className="w-full rounded-2xl border border-stone-200 bg-[#F3F3F3] py-3.5 pl-11 pr-4 text-sm font-semibold text-[#162244] placeholder-stone-400 transition-colors focus:border-[#162244] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-2">
            <label
              htmlFor="fullName"
              className="block text-[11px] font-bold tracking-wider text-stone-600 uppercase"
            >
              Your Full Name
            </label>
            <div className="relative flex items-center">
              <User className="absolute left-4 h-5 w-5 text-stone-400 stroke-[1.5]" />
              <input
                {...register("fullName" as any)}
                id="fullName"
                type="text"
                placeholder="Marcus Vane"
                disabled={isSubmitting}
                className="w-full rounded-2xl border border-stone-200 bg-[#F3F3F3] py-3.5 pl-11 pr-4 text-sm font-semibold text-[#162244] placeholder-stone-400 transition-colors focus:border-[#162244] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Executive Email Address */}
          <div className="space-y-2">
            <label
              htmlFor="email"
              className="block text-[11px] font-bold tracking-wider text-stone-600 uppercase"
            >
              Executive Email Address <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-4 h-5 w-5 text-stone-400 stroke-[1.5]" />
              <input
                {...register("email")}
                id="email"
                type="email"
                placeholder="marcus.vane@aurelius.com"
                disabled={isSubmitting}
                className="w-full rounded-2xl border border-stone-200 bg-[#F3F3F3] py-3.5 pl-11 pr-4 text-sm font-semibold text-[#162244] placeholder-stone-400 transition-colors focus:border-[#162244] focus:bg-white focus:outline-none"
              />
            </div>
            {errors.email && (
              <p className="text-xs font-medium text-red-500">{errors.email.message}</p>
            )}
          </div>

          {/* Security Key / Password */}
          <div className="space-y-2">
            <label
              htmlFor="password"
              className="block text-[11px] font-bold tracking-wider text-stone-600 uppercase"
            >
              Security Key / Password <span className="text-rose-500">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 h-5 w-5 text-stone-400 stroke-[1.5]" />
              <input
                {...register("password")}
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                disabled={isSubmitting}
                className="w-full rounded-2xl border border-stone-200 bg-[#F3F3F3] py-3.5 pl-11 pr-11 text-sm font-semibold text-[#162244] placeholder-stone-400 transition-colors focus:border-[#162244] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-stone-400 hover:text-stone-600 focus:outline-none"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5 stroke-[1.5]" />
                ) : (
                  <Eye className="h-5 w-5 stroke-[1.5]" />
                )}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs font-medium text-red-500">{errors.password.message}</p>
            )}
          </div>

          {/* Trust Workstation Checkbox */}
          <div className="flex items-center gap-2.5 pt-1">
            <input
              {...register("trustWorkstation" as any)}
              id="trustWorkstation"
              type="checkbox"
              className="h-4 w-4 rounded border-stone-300 text-[#162244] accent-[#0f172a] focus:ring-[#162244]"
            />
            <label
              htmlFor="trustWorkstation"
              className="text-xs font-semibold text-stone-600 select-none cursor-pointer"
            >
              Trust workstation for 30 days
            </label>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0f1a36] py-3.5 text-xs font-bold tracking-wider text-white shadow-md transition-all hover:bg-[#162244] active:scale-[0.99] disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>CREATING WORKSPACE...</span>
                </>
              ) : (
                <>
                  <span>SIGN UP & START ONBOARDING</span>
                  <ArrowRight className="h-4 w-4 stroke-[2.5]" />
                </>
              )}
            </button>
          </div>

          {/* Single Sign-On Divider */}
          <div className="relative flex items-center justify-center pt-3">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-stone-200" />
            </div>
            <span className="relative bg-[#FAFAFA] px-3 text-[10px] font-bold tracking-widest text-stone-400 uppercase">
              OR SINGLE SIGN-ON
            </span>
          </div>
        </form>
      </div>
    </div>
  );
}