"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";

import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { login } from "@/actions/auth";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LoginInput) {
    console.log("📱 [CLIENT] Submitting form with email:", data.email);
    setServerError(null);

    const result = await login(data.email, data.password);
    console.log("📱 [CLIENT] Received response from server action:", result);

    if (result?.error) {
      console.log("📱 [CLIENT] Server returned error:", result.error);
      setServerError(result.error);
      return;
    }

    if (result?.success) {
      const destination = result.redirectTo || "/dashboard";
      console.log("📱 [CLIENT] Login success! Performing full page redirect to:", destination);
      window.location.href = destination;
    }
  }

  return (
    <div className="min-h-screen w-full bg-[#fbf9f9] flex items-stretch justify-center font-sans text-[#1b1c1c]">
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 min-h-screen">
        
        {/* Left Editorial Branding Section */}
        <div className="lg:col-span-5 bg-[#162043] text-white p-10 lg:p-16 flex flex-col justify-between relative overflow-hidden">
          {/* Background Geometric Arch Graphic */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140%] h-[140%] opacity-10 pointer-events-none">
            <svg viewBox="0 0 500 700" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
              <path d="M250 50C139.543 50 50 139.543 50 250V650H450V250C450 139.543 360.457 50 250 50Z" stroke="currentColor" strokeWidth="2" />
              <path d="M250 100C167.157 100 100 167.157 100 250V650H400V250C400 167.157 332.843 100 250 100Z" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" />
              <circle cx="250" cy="250" r="80" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>

          {/* Top Logo */}
          <div className="relative z-10 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white backdrop-blur-md">
              <span className="italic text-2xl font-serif">A</span>
            </div>
            <div>
              <span className="text-2xl font-normal tracking-wide block leading-none font-serif">Aurelius</span>
              <span className="text-[9px] text-[#bbc5f1] tracking-widest uppercase">Invoice Management</span>
            </div>
          </div>

          {/* Center Editorial Quote */}
          <div className="relative z-10 my-auto py-12 max-w-md">
            <p className="text-[10px] text-[#bbc5f1] tracking-widest uppercase mb-4 font-mono">
              EXCELLENCE IN CURATION
            </p>
            <h2 className="text-4xl lg:text-5xl font-normal leading-tight mb-6 text-white font-serif">
              Curating simplicity in financial management.
            </h2>
            <p className="text-sm text-[#bbc5f1]/90 leading-relaxed font-light">
              Experience a standard of excellence designed for the modern service provider. Streamlined invoicing, client relationship management, and real-time financial oversight.
            </p>
          </div>

          {/* Footer Badge */}
          <div className="relative z-10 pt-6 border-t border-white/10 flex items-center justify-between text-xs text-[#bbc5f1]/70 font-mono">
            <span>ISO 27001 ENCRYPTED</span>
            <span>VER. 1.0.0</span>
          </div>
        </div>

        {/* Right Authentication Form Section */}
        <div className="lg:col-span-7 bg-[#fbf9f9] p-8 lg:p-16 flex flex-col justify-center items-center">
          <div className="w-full max-w-md">
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-3xl font-normal text-[#162043] mb-2 font-serif">
                Sign In to Portal
              </h1>
              <p className="text-xs text-[#635e54]">
                Enter your credentials to access your invoice workspace.
              </p>
            </div>

            {/* Error Message Alert */}
            {serverError && (
              <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-600">
                {serverError}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-2xl border border-[#D8D2C9] shadow-sm space-y-5">
              
              {/* Email Input */}
              <div>
                <label className="block text-[11px] text-[#45464e] mb-2 font-semibold uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#76767f] w-4 h-4" />
                  <input
                    {...register("email")}
                    id="email"
                    type="email"
                    disabled={isSubmitting}
                    className="w-full pl-10 pr-4 py-3 bg-[#f5f3f3] border border-[#e3e2e2] rounded-xl text-xs text-[#1b1c1c] focus:outline-none focus:border-[#162043] focus:bg-white transition-colors"
                    placeholder="name@example.com"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>
                )}
              </div>

              {/* Password Input */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] text-[#45464e] font-semibold uppercase tracking-wider">
                    Password
                  </label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#76767f] w-4 h-4" />
                  <input
                    {...register("password")}
                    id="password"
                    type={showPassword ? "text" : "password"}
                    disabled={isSubmitting}
                    className="w-full pl-10 pr-10 py-3 bg-[#f5f3f3] border border-[#e3e2e2] rounded-xl text-xs text-[#1b1c1c] focus:outline-none focus:border-[#162043] focus:bg-white transition-colors"
                    placeholder="••••••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#76767f] hover:text-[#1b1c1c]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#162043] hover:bg-[#2c365a] text-white py-3 px-6 rounded-xl text-xs font-semibold tracking-wider transition-all shadow-md flex items-center justify-center gap-2 group disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>AUTHENTICATING...</span>
                  </>
                ) : (
                  <>
                    <span>ACCESS PORTAL</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>

              <p className="pt-2 text-center text-xs text-[#635e54]">
                New here?{" "}
                <Link href="/signup" className="font-semibold text-[#162043] hover:underline">
                  Create your account
                </Link>
              </p>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}