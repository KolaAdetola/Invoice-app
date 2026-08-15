"use client";

import { type ChangeEvent, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Building2,
  ImageIcon,
  Loader2,
  Save,
  UploadCloud,
  X,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  businessProfileSchema,
  type BusinessProfileInput,
} from "@/lib/validations/business-profile";
import {
  removeBusinessLogoAction,
  saveBusinessProfileAction,
  uploadBusinessLogoAction,
} from "@/actions/business-profile";

const MAX_LOGO_FILE_SIZE = 2 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/png", "image/jpeg", "image/webp"];

const defaultValues: BusinessProfileInput = {
  business_name: "",
  email: "",
  phone: "",
  address: "",
  website: "",
  tax_number: "",
  payment_details: "",
  logo_url: "",
};

export default function BusinessProfilePage() {
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isRemovingLogo, setIsRemovingLogo] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<BusinessProfileInput>({
    resolver: zodResolver(businessProfileSchema),
    defaultValues,
  });

  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      setIsLoading(true);
      setError(null);

      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
          if (isMounted) {
            setError("You must be logged in to manage your business profile.");
          }
          return;
        }

        const { data, error: profileError } = await supabase
          .from("business_profiles")
          .select("*")
          .eq("user_id", user.id)
          .maybeSingle();

        if (profileError && profileError.code !== "PGRST116") {
          throw profileError;
        }

        if (isMounted) {
          const profile = data ?? defaultValues;
          setLogoPreview(profile.logo_url || null);
          reset(profile);
        }
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load business profile."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [reset, supabase]);

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setError("Please upload a PNG, JPG, or WEBP logo file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_LOGO_FILE_SIZE) {
      setError("Logo file must be 2MB or less.");
      event.target.value = "";
      return;
    }

    setLogoFile(file);
    const previewUrl = URL.createObjectURL(file);
    setLogoPreview(previewUrl);
    setError(null);
  };

  const handleRemoveLogo = async () => {
    setError(null);
    setSuccess(null);
    setIsRemovingLogo(true);

    try {
      const result = await removeBusinessLogoAction();
      if (result.error) {
        setError(result.error);
        return;
      }

      setLogoFile(null);
      setLogoPreview(null);
      setValue("logo_url", "");
      setSuccess("Business logo removed.");
    } finally {
      setIsRemovingLogo(false);
    }
  };

  async function onSubmit(values: BusinessProfileInput) {
    setError(null);
    setSuccess(null);

    let uploadedLogoUrl: string | null = values.logo_url || null;

    if (logoFile) {
      setIsUploadingLogo(true);
      try {
        const uploadResult = await uploadBusinessLogoAction(logoFile);
        if (uploadResult.error) {
          setError(uploadResult.error);
          return;
        }

        if (uploadResult.url) {
          uploadedLogoUrl = uploadResult.url;
        }
      } finally {
        setIsUploadingLogo(false);
      }
    }

    const result = await saveBusinessProfileAction({
      ...values,
      logo_url: uploadedLogoUrl ?? "",
    });

    if (result?.error) {
      setError(result.error);
      return;
    }

    setLogoFile(null);
    setSuccess("Business profile saved successfully.");
    reset({ ...values, logo_url: uploadedLogoUrl ?? "" });
    setLogoPreview(uploadedLogoUrl || null);
    setValue("logo_url", uploadedLogoUrl ?? "");
  }

  return (
    <div className="min-h-screen bg-[#fbf9f9] p-6 md:p-8 text-[#1b1c1c]">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#162043] p-2.5 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                BUSINESS PROFILE
              </p>
              <h1 className="font-serif text-3xl text-[#162043]">Business Information</h1>
            </div>
          </div>
        </section>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
            {success}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
            <div className="flex items-center gap-2 text-sm text-[#162043]">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading business profile...
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <section className="rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs space-y-6">
              <h2 className="font-serif text-xl text-[#162043]">Business Information</h2>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    Business Name
                  </label>
                  <input
                    {...register("business_name")}
                    className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-bold text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                    placeholder="Your business name"
                  />
                  {errors.business_name && (
                    <p className="text-xs text-red-600">{errors.business_name.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    Business Email
                  </label>
                  <input
                    type="email"
                    {...register("email")}
                    className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                    placeholder="hello@yourbusiness.com"
                  />
                  {errors.email && (
                    <p className="text-xs text-red-600">{errors.email.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    Business Phone
                  </label>
                  <input
                    {...register("phone")}
                    className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                    placeholder="+1 (555) 123-4567"
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-600">{errors.phone.message}</p>
                  )}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    Address
                  </label>
                  <textarea
                    {...register("address")}
                    rows={3}
                    className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                    placeholder="Street, city, country"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    Website
                  </label>
                  <input
                    type="url"
                    {...register("website")}
                    className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                    placeholder="https://yourbusiness.com"
                  />
                  {errors.website && (
                    <p className="text-xs text-red-600">{errors.website.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    Tax / Registration Number
                  </label>
                  <input
                    {...register("tax_number")}
                    className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-mono font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                    placeholder="VAT / EIN / registration number"
                  />
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs space-y-6">
              <h2 className="font-serif text-xl text-[#162043]">Payment Information</h2>

              <div className="space-y-2">
                <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                  Bank / Payment Details
                </label>
                <textarea
                  {...register("payment_details")}
                  rows={4}
                  className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                  placeholder="Bank name, account number, SWIFT, wallet details, or payment instructions"
                />
              </div>
            </section>

            <section className="rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs space-y-6">
              <h2 className="font-serif text-xl text-[#162043]">Logo</h2>

              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-[#d9d2c6] bg-white text-[#162043] shadow-xs">
                  {logoPreview ? (
                    <img src={logoPreview} alt="Business logo preview" className="h-full w-full object-cover" />
                  ) : (
                    <ImageIcon className="h-8 w-8" />
                  )}
                </div>

                <div className="flex-1 rounded-xl border border-dashed border-[#d9d2c6] bg-[#f7f5f1] p-5">
                  <div className="flex items-center gap-3">
                    <UploadCloud className="h-5 w-5 text-[#162043]" />
                    <p className="text-sm font-semibold text-[#162043]">Business Logo</p>
                  </div>
                  <p className="mt-2 text-xs text-[#635e54]">
                    PNG, JPG, or WEBP up to 2MB. Your logo will appear on invoices and PDF exports.
                  </p>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#162043] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#243161] disabled:cursor-not-allowed disabled:opacity-60">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleLogoChange}
                        disabled={isUploadingLogo || isSubmitting}
                        className="hidden"
                      />
                      {isUploadingLogo ? "Uploading..." : "Upload Logo"}
                    </label>

                    {logoPreview && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        disabled={isRemovingLogo || isSubmitting}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#d9d2c6] bg-white px-4 py-2.5 text-xs font-bold text-[#162043] transition-all hover:bg-[#f5f1ee] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isRemovingLogo ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        Remove Logo
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => reset()}
                className="inline-flex items-center gap-2 rounded-xl border border-[#d9d2c6] bg-white px-5 py-3 text-xs font-bold tracking-wider text-[#162043] transition-all hover:bg-[#f5f1ee]"
              >
                <X className="h-4 w-4" />
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#162043] px-5 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#243161] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {isSubmitting ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
