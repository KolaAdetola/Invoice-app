"use client";

import { type ChangeEvent, useEffect, useRef, useState } from "react";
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
import {
  businessProfileSchema,
  type BusinessProfileInput,
} from "@/lib/validations/business-profile";
import {
  getBusinessProfileAction,
  removeBusinessLogoAction,
  removeBusinessSignatureAction,
  saveBusinessProfileAction,
  uploadBusinessLogoAction,
  uploadBusinessSignatureAction,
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
  signature_url: "",
};

export default function BusinessProfilePage() {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Saved image paths in database
  const savedLogoUrl = useRef<string>("");
  const savedSignatureUrl = useRef<string>("");

  // Previews & Files State
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [isRemovingLogo, setIsRemovingLogo] = useState(false);

  const [signaturePreview, setSignaturePreview] = useState<string | null>(null);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);
  const [isRemovingSignature, setIsRemovingSignature] = useState(false);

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

  // Load Initial Profile Data
  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      setIsLoading(true);
      setError(null);

      try {
        const result = await getBusinessProfileAction();
        if (result.error) throw new Error(result.error);

        if (isMounted && result.profile) {
          const profile = result.profile;

          savedLogoUrl.current = profile.logo_url || "";
          savedSignatureUrl.current = profile.signature_url || "";

          setLogoPreview(profile.logo_signed_url || null);
          setSignaturePreview(profile.signature_signed_url || null);

          reset({
            business_name: profile.business_name || "",
            email: profile.email || "",
            phone: profile.phone || "",
            address: profile.address || "",
            website: profile.website || "",
            tax_number: profile.tax_number || "",
            payment_details: profile.payment_details || "",
            logo_url: profile.logo_url || "",
            signature_url: profile.signature_url || "",
          });
        }
      } catch (loadError) {
        if (isMounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Unable to load business profile.",
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [reset]);

  // Handle Logo Upload Selection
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

    if (logoFile && logoPreview?.startsWith("blob:")) {
      URL.revokeObjectURL(logoPreview);
    }

    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setError(null);
    event.target.value = "";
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

      if (logoPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(logoPreview);
      }

      setLogoFile(null);
      setLogoPreview(null);
      savedLogoUrl.current = "";
      setValue("logo_url", "", { shouldValidate: true });
      setSuccess("Business logo removed.");
    } finally {
      setIsRemovingLogo(false);
    }
  };

  // Handle Signature Upload Selection
  const handleSignatureChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_LOGO_TYPES.includes(file.type)) {
      setError("Please upload a PNG, JPG, or WEBP signature file.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_LOGO_FILE_SIZE) {
      setError("Signature file must be 2MB or less.");
      event.target.value = "";
      return;
    }

    if (signatureFile && signaturePreview?.startsWith("blob:")) {
      URL.revokeObjectURL(signaturePreview);
    }

    setSignatureFile(file);
    setSignaturePreview(URL.createObjectURL(file));
    setError(null);
    event.target.value = "";
  };

  const handleRemoveSignature = async () => {
    setError(null);
    setSuccess(null);
    setIsRemovingSignature(true);

    try {
      const result = await removeBusinessSignatureAction();
      if (result.error) {
        setError(result.error);
        return;
      }

      if (signaturePreview?.startsWith("blob:")) {
        URL.revokeObjectURL(signaturePreview);
      }

      setSignatureFile(null);
      setSignaturePreview(null);
      savedSignatureUrl.current = "";
      setValue("signature_url", "", { shouldValidate: true });
      setSuccess("Business signature removed.");
    } finally {
      setIsRemovingSignature(false);
    }
  };

  const handleCancel = () => {
    reset();
    setLogoFile(null);
    setSignatureFile(null);
    setError(null);
    setSuccess(null);
  };

  async function onSubmit(values: BusinessProfileInput) {
    setError(null);
    setSuccess(null);

    try {
      let finalLogoUrl = savedLogoUrl.current;
      let finalSignatureUrl = savedSignatureUrl.current;

      // 1. Upload new Logo if selected
      if (logoFile) {
        const uploadResult = await uploadBusinessLogoAction(logoFile);
        if (uploadResult.error) {
          setError(uploadResult.error);
          return;
        }
        if (uploadResult.url) {
          finalLogoUrl = uploadResult.url;
        }
      }

      // 2. Upload new Signature if selected
      if (signatureFile) {
        const uploadResult = await uploadBusinessSignatureAction(signatureFile);
        if (uploadResult.error) {
          setError(uploadResult.error);
          return;
        }
        if (uploadResult.url) {
          finalSignatureUrl = uploadResult.url;
        }
      }

      // 3. Save profile data
      const result = await saveBusinessProfileAction({
        ...values,
        logo_url: finalLogoUrl,
        signature_url: finalSignatureUrl,
      });

      if (result?.error) {
        setError(result.error);
        return;
      }

      // Clean local blob URLs
      if (logoPreview?.startsWith("blob:")) URL.revokeObjectURL(logoPreview);
      if (signaturePreview?.startsWith("blob:"))
        URL.revokeObjectURL(signaturePreview);

      savedLogoUrl.current = finalLogoUrl;
      savedSignatureUrl.current = finalSignatureUrl;
      setLogoFile(null);
      setSignatureFile(null);

      reset({
        ...values,
        logo_url: finalLogoUrl,
        signature_url: finalSignatureUrl,
      });

      setSuccess("Business profile saved successfully.");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Unable to save your business profile. Please try again.",
      );
    }
  }

  return (
    <div className="min-h-screen bg-[#fbf9f9] p-6 text-[#1b1c1c] md:p-8">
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
              <h1 className="font-serif text-3xl text-[#162043]">
                Business Information
              </h1>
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
          <form
            onSubmit={handleSubmit(onSubmit, (invalidErrors) => {
              // Capture schema validation failures
              const firstErrorKey = Object.keys(invalidErrors)[0];
              if (firstErrorKey) {
                setError(
                  `Validation error: ${invalidErrors[firstErrorKey as keyof typeof invalidErrors]?.message}`,
                );
              }
            })}
            className="space-y-6"
          >
            {/* Business Form Fields */}
            <section className="space-y-6 rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
              <h2 className="font-serif text-xl text-[#162043]">
                Business Information
              </h2>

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
                    <p className="text-xs text-red-600">
                      {errors.business_name.message}
                    </p>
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
                    <p className="text-xs text-red-600">
                      {errors.email.message}
                    </p>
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
                    <p className="text-xs text-red-600">
                      {errors.phone.message}
                    </p>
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
                  {errors.address && (
                    <p className="text-xs text-red-600">
                      {errors.address.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    Website
                  </label>
                  <input
                    type="text"
                    {...register("website")}
                    className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                    placeholder="https://yourbusiness.com"
                  />
                  {errors.website && (
                    <p className="text-xs text-red-600">
                      {errors.website.message}
                    </p>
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
                  {errors.tax_number && (
                    <p className="text-xs text-red-600">
                      {errors.tax_number.message}
                    </p>
                  )}
                </div>
              </div>
            </section>

            {/* Signature Section */}
            <section className="space-y-6 rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
              <h2 className="font-serif text-xl text-[#162043]">Signature</h2>
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="flex h-24 w-52 items-center justify-center overflow-hidden rounded-xl border border-[#d9d2c6] bg-white p-3 text-xs text-[#635e54] shadow-xs">
                  {signaturePreview ? (
                    <img
                      src={signaturePreview}
                      alt="Business signature preview"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    "No signature uploaded"
                  )}
                </div>
                <div className="flex-1 rounded-xl border border-dashed border-[#d9d2c6] bg-[#f7f5f1] p-5">
                  <div className="flex items-center gap-3">
                    <UploadCloud className="h-5 w-5 text-[#162043]" />
                    <p className="text-sm font-semibold text-[#162043]">
                      Business Signature
                    </p>
                  </div>
                  <p className="mt-2 text-xs text-[#635e54]">
                    PNG with a transparent background is recommended. PNG, JPG,
                    or WEBP up to 2MB.
                  </p>
                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#162043] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#243161] disabled:cursor-not-allowed disabled:opacity-60">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleSignatureChange}
                        disabled={isSubmitting}
                        className="hidden"
                      />
                      {signaturePreview
                        ? "Change Signature"
                        : "Upload Signature"}
                    </label>
                    {signaturePreview && (
                      <button
                        type="button"
                        onClick={handleRemoveSignature}
                        disabled={isRemovingSignature || isSubmitting}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#d9d2c6] bg-white px-4 py-2.5 text-xs font-bold text-[#162043] transition-all hover:bg-[#f5f1ee] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {isRemovingSignature ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        Remove Signature
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* Payment Info Section */}
            <section className="space-y-6 rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
              <h2 className="font-serif text-xl text-[#162043]">
                Payment Information
              </h2>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                    Bank / Payment Details
                  </label>
                  <span className="text-[11px] font-medium text-[#635e54]">
                    Press{" "}
                    <kbd className="rounded border border-[#e7ded2] bg-[#f4f2f0] px-1.5 py-0.5 font-mono text-[10px] text-[#162043]">
                      Enter ↵
                    </kbd>{" "}
                    after each entry
                  </span>
                </div>

                <textarea
                  {...register("payment_details")}
                  rows={5}
                  className="w-full rounded-xl border border-[#e7ded2]/80 bg-[#f4f2f0]/60 px-4 py-3 text-xs font-medium text-[#162043] outline-none transition-all focus:border-[#162043] focus:bg-white"
                  placeholder={`Bank Name: First City Monument Bank
                                  Account Name: Acme Corp Ltd
                                  Account Number: 1234567890
                                  SWIFT/BIC: FCMB1234
                                  Sort Code / Routing: 058-152`}
                />

                <p className="text-[11px] text-[#635e54]">
                  Tip: Put each piece of information on a new line (e.g. Bank
                  Name, Account Number, SWIFT) so it displays cleanly on your
                  invoices.
                </p>

                {errors.payment_details && (
                  <p className="text-xs text-red-600">
                    {errors.payment_details.message}
                  </p>
                )}
              </div>
            </section>

            {/* Logo Section */}
            <section className="space-y-6 rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
              <h2 className="font-serif text-xl text-[#162043]">Logo</h2>
              <div className="flex flex-col gap-4 md:flex-row md:items-center">
                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-xl border border-[#d9d2c6] bg-white text-[#162043] shadow-xs">
                  {logoPreview ? (
                    <img
                      src={logoPreview}
                      alt="Business logo preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-8 w-8" />
                  )}
                </div>

                <div className="flex-1 rounded-xl border border-dashed border-[#d9d2c6] bg-[#f7f5f1] p-5">
                  <div className="flex items-center gap-3">
                    <UploadCloud className="h-5 w-5 text-[#162043]" />
                    <p className="text-sm font-semibold text-[#162043]">
                      Business Logo
                    </p>
                  </div>
                  <p className="mt-2 text-xs text-[#635e54]">
                    PNG, JPG, or WEBP up to 2MB. Your logo will appear on
                    invoices and PDF exports.
                  </p>

                  <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                    <label className="inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#162043] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#243161] disabled:cursor-not-allowed disabled:opacity-60">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleLogoChange}
                        disabled={isSubmitting}
                        className="hidden"
                      />
                      Upload Logo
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

            {/* Action Buttons */}
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 rounded-xl border border-[#d9d2c6] bg-white px-5 py-3 text-xs font-bold tracking-wider text-[#162043] transition-all hover:bg-[#f5f1ee] disabled:opacity-50"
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
