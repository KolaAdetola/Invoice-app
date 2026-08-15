"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  ImageIcon,
  Loader2,
  Palette,
  Save,
  Sparkles,
  UploadCloud,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  InvoiceTemplate,
  type InvoiceTemplateConfig,
} from "@/components/invoices/invoice-template";
import {
  DEFAULT_TEMPLATE_CONFIG,
  TEMPLATE_PRESETS,
  mergeInvoiceTemplateConfig,
  type TemplatePresetId,
} from "@/lib/templates/config";
import {
  saveBusinessProfileAction,
  uploadBusinessLogoAction,
  uploadBusinessSignatureAction,
} from "@/actions/business-profile";
import { saveTemplateAction } from "@/actions/templates";
import { completeOnboardingAction } from "@/actions/onboarding";

type InitialProfile = {
  business_name?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  website?: string | null;
  tax_number?: string | null;
  payment_details?: string | null;
  logo_url?: string | null;
  signature_url?: string | null;
  logo_signed_url?: string | null;
  signature_signed_url?: string | null;
} | null;

type BusinessFormState = {
  business_name: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  tax_number: string;
  payment_details: string;
  logo_url: string;
  signature_url: string;
};

const sampleInvoice = {
  id: "INV-ONBOARD-001",
  invoice_number: "INV-ONBOARD-001",
  status: "PENDING",
  created_at: new Date().toISOString(),
  due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  po_reference: "PO-SETUP",
  subtotal: 650,
  tax: 65,
  total: 715,
  client_name: "Sample Client",
  client_email: "accounts@sampleclient.com",
  client_address: "12 Sample Street, Victoria Island, Lagos",
  items: [
    { id: "1", description: "Consulting services", quantity: 1, unit_price: 500, total: 500 },
    { id: "2", description: "Project setup", quantity: 1, unit_price: 150, total: 150 },
  ],
  notes: "This is a preview invoice generated during onboarding.",
};

const STEPS = [
  "Welcome",
  "Business Details",
  "Invoice Style",
  "Preview & Finish",
];

export function OnboardingWizard({ initialProfile }: { initialProfile: InitialProfile }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [selectedPresetId, setSelectedPresetId] = useState<TemplatePresetId>("classic");
  const [templateName, setTemplateName] = useState("Default Invoice Template");

  const [business, setBusiness] = useState<BusinessFormState>({
    business_name: initialProfile?.business_name ?? "",
    email: initialProfile?.email ?? "",
    phone: initialProfile?.phone ?? "",
    address: initialProfile?.address ?? "",
    website: initialProfile?.website ?? "",
    tax_number: initialProfile?.tax_number ?? "",
    payment_details: initialProfile?.payment_details ?? "",
    logo_url: initialProfile?.logo_url ?? "",
    signature_url: initialProfile?.signature_url ?? "",
  });

  const [logoPreview, setLogoPreview] = useState<string | null>(initialProfile?.logo_signed_url ?? null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [signaturePreview, setSignaturePreview] = useState<string | null>(initialProfile?.signature_signed_url ?? null);
  const [signatureFile, setSignatureFile] = useState<File | null>(null);

  const [config, setConfig] = useState<InvoiceTemplateConfig>(
    mergeInvoiceTemplateConfig(DEFAULT_TEMPLATE_CONFIG, TEMPLATE_PRESETS[0].config)
  );

  const [isSavingStep, setIsSavingStep] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const previewBusiness = useMemo(
    () => ({
      business_name: business.business_name || "Your Business Name",
      email: business.email || undefined,
      phone: business.phone || undefined,
      address: business.address || undefined,
      website: business.website || undefined,
      payment_details: business.payment_details || undefined,
      logo_url: logoPreview || undefined,
      signature_url: signaturePreview || undefined,
    }),
    [business]
  );

  const activePreset = useMemo(
    () => TEMPLATE_PRESETS.find((item) => item.id === selectedPresetId) ?? TEMPLATE_PRESETS[0],
    [selectedPresetId]
  );

  const updateConfig = <K extends keyof InvoiceTemplateConfig>(
    section: K,
    value: Partial<InvoiceTemplateConfig[K]>
  ) => {
    setConfig((previous) =>
      mergeInvoiceTemplateConfig(previous, {
        [section]: {
          ...(previous[section] as Record<string, unknown>),
          ...value,
        },
      } as Partial<InvoiceTemplateConfig>)
    );
  };

  const selectPreset = (presetId: TemplatePresetId) => {
    const preset = TEMPLATE_PRESETS.find((item) => item.id === presetId) ?? TEMPLATE_PRESETS[0];
    setSelectedPresetId(preset.id);
    setConfig(mergeInvoiceTemplateConfig(DEFAULT_TEMPLATE_CONFIG, preset.config));
    setSuccess(`Preset '${preset.name}' loaded.`);
  };

  const handleBusinessField = (key: keyof BusinessFormState, value: string) => {
    setBusiness((previous) => ({ ...previous, [key]: value }));
  };

  const handleLogoSelection = (file: File | undefined) => {
    if (!file) return;

    const isSupported = ["image/png", "image/jpeg", "image/webp"].includes(file.type);
    if (!isSupported) {
      setError("Please upload a PNG, JPG, or WEBP logo file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Logo file must be 2MB or less.");
      return;
    }

    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleSignatureSelection = (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Please upload a PNG, JPG, or WEBP signature file.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError("Signature file must be 2MB or less.");
      return;
    }
    setSignatureFile(file);
    setSignaturePreview(URL.createObjectURL(file));
    setError(null);
  };

  const saveBusinessStep = async () => {
    if (!business.business_name.trim()) {
      setError("Business name is required.");
      return false;
    }

    setError(null);
    setSuccess(null);
    setIsSavingStep(true);

    let uploadedLogoUrl = business.logo_url || "";

    if (logoFile) {
      const uploadResult = await uploadBusinessLogoAction(logoFile);
      if (uploadResult.error) {
        setIsSavingStep(false);
        setError(uploadResult.error);
        return false;
      }
      if (uploadResult.url) {
        uploadedLogoUrl = uploadResult.url;
        setLogoPreview(uploadResult.signedUrl || null);
      }
    }

    const profileResult = await saveBusinessProfileAction({
      ...business,
      logo_url: uploadedLogoUrl,
    });

    setIsSavingStep(false);

    if (profileResult.error) {
      setError(profileResult.error);
      return false;
    }

    if (signatureFile) {
      const uploadResult = await uploadBusinessSignatureAction(signatureFile);
      if (uploadResult.error) {
        setError(uploadResult.error);
        return false;
      }
      setBusiness((previous) => ({ ...previous, logo_url: uploadedLogoUrl, signature_url: uploadResult.url || "" }));
      setSignaturePreview(uploadResult.signedUrl || null);
      setSignatureFile(null);
    } else {
      setBusiness((previous) => ({ ...previous, logo_url: uploadedLogoUrl }));
    }
    setLogoFile(null);
    setSuccess("Business details saved.");
    return true;
  };

  const handleNext = async () => {
    setError(null);

    if (step === 1) {
      const ok = await saveBusinessStep();
      if (!ok) return;
    }

    setStep((previous) => Math.min(previous + 1, STEPS.length - 1));
  };

  const handleBack = () => {
    setError(null);
    setStep((previous) => Math.max(previous - 1, 0));
  };

  const handleFinish = async () => {
    setError(null);
    setSuccess(null);
    setIsFinishing(true);

    const profileResult = await saveBusinessProfileAction({
      ...business,
      logo_url: business.logo_url || "",
      signature_url: business.signature_url || "",
    });

    if (profileResult.error) {
      setIsFinishing(false);
      setError(profileResult.error);
      return;
    }

    const templateResult = await saveTemplateAction({
      name: templateName,
      configuration: config,
      is_default: true,
    });

    if (templateResult.error) {
      setIsFinishing(false);
      setError(templateResult.error);
      return;
    }

    const completionResult = await completeOnboardingAction();
    setIsFinishing(false);

    if (completionResult.error) {
      setError(completionResult.error);
      return;
    }

    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-6 md:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <section className="rounded-2xl border border-[#e7ded2] bg-white p-6 md:p-8 shadow-xs">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
                WELCOME SETUP
              </p>
              <h1 className="font-serif text-3xl text-[#162043]">Let&apos;s launch your invoicing workspace</h1>
              <p className="text-xs text-[#635e54] mt-1">This setup takes about 2-4 minutes.</p>
            </div>
            <div className="rounded-xl bg-[#f7f5f1] border border-[#e7ded2] px-4 py-3 text-xs font-semibold text-[#162043]">
              Step {step + 1} of {STEPS.length}: {STEPS[step]}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-4 gap-2">
            {STEPS.map((label, index) => (
              <div key={label} className="space-y-1">
                <div className={`h-1.5 rounded-full ${index <= step ? "bg-[#162043]" : "bg-[#e7ded2]"}`} />
                <p className="text-[10px] text-[#635e54] uppercase tracking-wide">{label}</p>
              </div>
            ))}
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

        <section className="rounded-2xl border border-[#e7ded2] bg-white p-6 md:p-8 shadow-xs">
          {step === 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#162043]">
                <Sparkles className="h-5 w-5" />
                <h2 className="font-serif text-2xl">Welcome to Aurelius</h2>
              </div>
              <p className="text-sm text-[#4f4a43] max-w-3xl">
                We will connect your existing features in one guided flow: business details, logo, invoice style,
                customization, and a final preview before you land in your dashboard.
              </p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-2">
                {[
                  "Business profile",
                  "Logo upload",
                  "Invoice style",
                  "Live preview",
                ].map((item) => (
                  <div key={item} className="rounded-xl border border-[#e7ded2] bg-[#f7f5f1] p-3 text-xs font-semibold text-[#162043]">
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-[#162043]">
                <Building2 className="h-5 w-5" />
                <h2 className="font-serif text-2xl">Tell us about your business</h2>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Business Name</label>
                  <input
                    value={business.business_name}
                    onChange={(event) => handleBusinessField("business_name", event.target.value)}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                    placeholder="Your business name"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Business Email</label>
                  <input
                    value={business.email}
                    onChange={(event) => handleBusinessField("email", event.target.value)}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                    placeholder="hello@yourbusiness.com"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Phone</label>
                  <input
                    value={business.phone}
                    onChange={(event) => handleBusinessField("phone", event.target.value)}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Address</label>
                  <textarea
                    value={business.address}
                    onChange={(event) => handleBusinessField("address", event.target.value)}
                    rows={2}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                    placeholder="Street, city, country"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Website</label>
                  <input
                    value={business.website}
                    onChange={(event) => handleBusinessField("website", event.target.value)}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                    placeholder="https://yourbusiness.com"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Tax / Registration</label>
                  <input
                    value={business.tax_number}
                    onChange={(event) => handleBusinessField("tax_number", event.target.value)}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                    placeholder="VAT / EIN"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Payment Details</label>
                  <textarea
                    value={business.payment_details}
                    onChange={(event) => handleBusinessField("payment_details", event.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                    placeholder="Bank name, account number, and payment instructions"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-dashed border-[#d9d2c6] bg-[#f7f5f1] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-xl border border-[#d9d2c6] bg-white">
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo preview" className="h-full w-full object-cover" />
                    ) : (
                      <ImageIcon className="h-6 w-6 text-[#162043]" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[#162043]">Upload logo</p>
                    <p className="text-xs text-[#635e54]">PNG, JPG, WEBP up to 2MB.</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#162043] px-3 py-2 text-xs font-bold text-white">
                    <UploadCloud className="h-4 w-4" />
                    Select Logo
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(event) => handleLogoSelection(event.target.files?.[0])}
                    />
                  </label>
                </div>
              </div>

              <div className="rounded-xl border border-dashed border-[#d9d2c6] bg-[#f7f5f1] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-16 w-32 items-center justify-center overflow-hidden rounded-xl border border-[#d9d2c6] bg-white p-2">
                    {signaturePreview ? (
                      <img src={signaturePreview} alt="Signature preview" className="h-full w-full object-contain" />
                    ) : (
                      <span className="text-[10px] text-[#635e54]">No signature uploaded</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-[#162043]">Business Signature</p>
                    <p className="text-xs text-[#635e54]">Optional. PNG with a transparent background is recommended.</p>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#162043] px-3 py-2 text-xs font-bold text-white">
                    <UploadCloud className="h-4 w-4" />
                    {signaturePreview ? "Change Signature" : "Upload Signature"}
                    <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(event) => handleSignatureSelection(event.target.files?.[0])} />
                  </label>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-[#162043]">
                <Palette className="h-5 w-5" />
                <h2 className="font-serif text-2xl">Choose style and preferences</h2>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                {TEMPLATE_PRESETS.map((preset) => {
                  const isActive = selectedPresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectPreset(preset.id)}
                      className={`rounded-xl border p-3 text-left transition ${
                        isActive
                          ? "border-[#162043] bg-[#f7f5f1]"
                          : "border-[#e7ded2] bg-white"
                      }`}
                    >
                      <div className="mb-2 h-2.5 w-10 rounded-full" style={{ backgroundColor: preset.accent }} />
                      <p className="text-sm font-semibold text-[#162043]">{preset.name}</p>
                      <p className="text-[11px] text-[#635e54]">{preset.description}</p>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Template Name</label>
                  <input
                    value={templateName}
                    onChange={(event) => setTemplateName(event.target.value)}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Heading Font</label>
                  <select
                    value={config.typography.headingFont}
                    onChange={(event) => updateConfig("typography", { headingFont: event.target.value })}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                  >
                    <option value="sans-serif">Sans Serif</option>
                    <option value="Georgia, serif">Serif</option>
                    <option value="Arial, sans-serif">Arial</option>
                    <option value="Helvetica, sans-serif">Helvetica</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Primary Color</label>
                  <input
                    type="color"
                    value={config.colors.primary}
                    onChange={(event) => updateConfig("colors", { primary: event.target.value })}
                    className="h-11 w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] p-1"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Accent Color</label>
                  <input
                    type="color"
                    value={config.colors.accent}
                    onChange={(event) => updateConfig("colors", { accent: event.target.value })}
                    className="h-11 w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] p-1"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Header Layout</label>
                  <select
                    value={config.header.layout}
                    onChange={(event) =>
                      updateConfig("header", { layout: event.target.value as "left" | "center" | "right" })
                    }
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">Footer Text</label>
                  <input
                    value={config.footer.text ?? ""}
                    onChange={(event) => updateConfig("footer", { text: event.target.value })}
                    className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  ["showLogo", "Show Logo"],
                  ["showPhone", "Phone"],
                  ["showEmail", "Email"],
                  ["showAddress", "Address"],
                  ["showWebsite", "Website"],
                  ["signature", "Signature"],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center justify-between rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2 text-xs font-medium text-[#162043]">
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={
                        key === "signature"
                          ? config.sections.signature
                          : Boolean(config.header[key as keyof typeof config.header])
                      }
                      onChange={(event) => {
                        if (key === "signature") {
                          updateConfig("sections", { signature: event.target.checked });
                          return;
                        }
                        updateConfig("header", {
                          [key]: event.target.checked,
                        } as Partial<InvoiceTemplateConfig["header"]>);
                      }}
                    />
                  </label>
                ))}
              </div>

              <div className="rounded-2xl border border-[#e7ded2] bg-[#fbf9f9] p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#635e54]">Live Preview</p>
                <InvoiceTemplate invoice={sampleInvoice} business={previewBusiness} config={config} />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-[#162043]">
                <CheckCircle2 className="h-5 w-5" />
                <h2 className="font-serif text-2xl">Preview and finish setup</h2>
              </div>

              <div className="rounded-xl border border-[#e7ded2] bg-[#f7f5f1] p-4 text-xs text-[#4f4a43]">
                <p>
                  You are setting <strong>{templateName || "Default Invoice Template"}</strong> as your default invoice style.
                </p>
                <p className="mt-1">
                  You can edit business profile and template preferences anytime from the sidebar.
                </p>
              </div>

              <div className="rounded-2xl border border-[#e7ded2] bg-[#fbf9f9] p-4">
                <InvoiceTemplate invoice={sampleInvoice} business={previewBusiness} config={config} />
              </div>
            </div>
          )}
        </section>

        <section className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 0 || isSavingStep || isFinishing}
            className="inline-flex items-center gap-2 rounded-xl border border-[#d9d2c6] bg-white px-4 py-2.5 text-xs font-bold tracking-wider text-[#162043] disabled:opacity-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={isSavingStep || isFinishing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#162043] px-5 py-2.5 text-xs font-bold tracking-wider text-white disabled:opacity-60"
            >
              {isSavingStep ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={isFinishing}
              className="inline-flex items-center gap-2 rounded-xl bg-[#162043] px-5 py-2.5 text-xs font-bold tracking-wider text-white disabled:opacity-60"
            >
              {isFinishing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isFinishing ? "Finishing..." : "Finish Setup"}
            </button>
          )}
        </section>
      </div>
    </div>
  );
}
