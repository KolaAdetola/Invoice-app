"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { CheckCircle2, Circle, Loader2, Paintbrush, Save, Star } from "lucide-react"
import {
  InvoiceTemplate,
  type InvoiceTemplateConfig,
} from "@/components/invoices/invoice-template"
import {
  DEFAULT_TEMPLATE_CONFIG,
  TEMPLATE_PRESETS,
  type TemplatePreset,
  type TemplatePresetId,
} from "@/lib/templates/config"
import {
  listTemplatesAction,
  saveTemplateAction,
  setDefaultTemplateAction,
  type UserTemplate,
} from "@/actions/templates"
import { getBusinessProfileAction } from "@/actions/business-profile"
import type { InvoiceTemplateBusiness } from "@/components/invoices/invoice-template"

const sampleBusiness: InvoiceTemplateBusiness = {
  business_name: "Northstar Studio",
  address: "24 Harbour Avenue, Lagos, Nigeria",
  phone: "+234 803 000 2024",
  email: "hello@northstarstudio.com",
  website: "www.northstarstudio.com",
  payment_details: "GTBank • 0123456789 • Northstar Studio",
  logo_url: null,
  signature_url: null,
}

const sampleInvoice = {
  id: "INV-2026-004",
  invoice_number: "INV-2026-004",
  status: "PENDING",
  created_at: "2026-08-12T00:00:00.000Z",
  due_date: "2026-08-26T00:00:00.000Z",
  po_reference: "PO-2041",
  subtotal: 2400,
  tax: 240,
  total: 2640,
  client_name: "Aster Holdings",
  client_email: "finance@asterholdings.co",
  client_address: "22 Marina Road, Ikoyi, Lagos",
  items: [
    { id: "1", description: "Brand strategy sprint", quantity: 1, unit_price: 1800, total: 1800 },
    { id: "2", description: "Design system refresh", quantity: 1, unit_price: 600, total: 600 },
  ],
  notes: "Thank you for the opportunity to support your next campaign.",
}

function getMergedConfig(base: Partial<InvoiceTemplateConfig>, override: Partial<InvoiceTemplateConfig>) {
  return {
    ...DEFAULT_TEMPLATE_CONFIG,
    ...base,
    ...override,
    colors: {
      ...DEFAULT_TEMPLATE_CONFIG.colors,
      ...(base?.colors ?? {}),
      ...(override?.colors ?? {}),
    },
    typography: {
      ...DEFAULT_TEMPLATE_CONFIG.typography,
      ...(base?.typography ?? {}),
      ...(override?.typography ?? {}),
    },
    header: {
      ...DEFAULT_TEMPLATE_CONFIG.header,
      ...(base?.header ?? {}),
      ...(override?.header ?? {}),
    },
    sections: {
      ...DEFAULT_TEMPLATE_CONFIG.sections,
      ...(base?.sections ?? {}),
      ...(override?.sections ?? {}),
    },
    footer: {
      ...DEFAULT_TEMPLATE_CONFIG.footer,
      ...(base?.footer ?? {}),
      ...(override?.footer ?? {}),
    },
  }
}

function toTemplateConfig(config: Partial<InvoiceTemplateConfig> | null | undefined): InvoiceTemplateConfig {
  return getMergedConfig(DEFAULT_TEMPLATE_CONFIG, config ?? {})
}

function getPresetById(id: TemplatePresetId): TemplatePreset {
  return TEMPLATE_PRESETS.find((preset) => preset.id === id) ?? TEMPLATE_PRESETS[0]
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<UserTemplate[]>([])
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null)
  const [selectedPresetId, setSelectedPresetId] = useState<TemplatePresetId>("classic")
  const [templateName, setTemplateName] = useState<string>("My Company Invoice")
  const [isDefault, setIsDefault] = useState<boolean>(false)
  const [config, setConfig] = useState<InvoiceTemplateConfig>(toTemplateConfig(TEMPLATE_PRESETS[0].config))

  const [savedSnapshotConfig, setSavedSnapshotConfig] = useState<InvoiceTemplateConfig>(toTemplateConfig(TEMPLATE_PRESETS[0].config))
  const [savedSnapshotName, setSavedSnapshotName] = useState<string>("My Company Invoice")
  const [savedSnapshotDefault, setSavedSnapshotDefault] = useState<boolean>(false)

  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isSettingDefault, setIsSettingDefault] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [previewBusiness, setPreviewBusiness] = useState<InvoiceTemplateBusiness>(sampleBusiness)

  const selectedPreset = useMemo(() => getPresetById(selectedPresetId), [selectedPresetId])

  const applySavedTemplate = useCallback((template: UserTemplate) => {
    const normalized = toTemplateConfig(template.configuration as Partial<InvoiceTemplateConfig>)
    setSelectedTemplateId(template.id)
    setTemplateName(template.name)
    setIsDefault(template.is_default)
    setConfig(normalized)
    setSavedSnapshotConfig(normalized)
    setSavedSnapshotName(template.name)
    setSavedSnapshotDefault(template.is_default)
  }, [])

  const loadTemplates = useCallback(async (templateIdToSelect?: string) => {
    setIsLoading(true)
    setError(null)

    const result = await listTemplatesAction()
    if (result.error) {
      setError(result.error)
      setTemplates([])
      setIsLoading(false)
      return
    }

    const list = result.templates
    setTemplates(list)

    if (list.length === 0) {
      const preset = TEMPLATE_PRESETS[0]
      const baseConfig = toTemplateConfig(preset.config)
      setSelectedTemplateId(null)
      setTemplateName("My Company Invoice")
      setIsDefault(false)
      setConfig(baseConfig)
      setSavedSnapshotConfig(baseConfig)
      setSavedSnapshotName("My Company Invoice")
      setSavedSnapshotDefault(false)
      setIsLoading(false)
      return
    }

    const templateToSelect =
      list.find((item) => item.id === templateIdToSelect) ??
      list.find((item) => item.is_default) ??
      list[0]

    applySavedTemplate(templateToSelect)
    setIsLoading(false)
  }, [applySavedTemplate])

  useEffect(() => {
    loadTemplates()
  }, [loadTemplates])

  useEffect(() => {
    async function loadBusinessProfile() {
      const result = await getBusinessProfileAction()
      if (!result.profile) return
      setPreviewBusiness({
        business_name: result.profile.business_name || sampleBusiness.business_name,
        address: result.profile.address ?? null,
        phone: result.profile.phone ?? null,
        email: result.profile.email ?? null,
        website: result.profile.website ?? null,
        payment_details: result.profile.payment_details ?? null,
        logo_url: result.profile.logo_signed_url ?? null,
        signature_url: result.profile.signature_signed_url ?? null,
      })
    }
    loadBusinessProfile()
  }, [])

  const updateConfig = <K extends keyof InvoiceTemplateConfig>(section: K, value: Partial<InvoiceTemplateConfig[K]>) => {
    setConfig((previous) => ({
      ...previous,
      [section]: {
        ...(previous[section] as Record<string, unknown>),
        ...value,
      },
    }) as InvoiceTemplateConfig)
  }

  const handlePresetSelect = (id: TemplatePresetId) => {
    const preset = getPresetById(id)
    const baseConfig = toTemplateConfig(preset.config)

    setSelectedPresetId(preset.id)
    setSelectedTemplateId(null)
    setTemplateName(`${preset.name} Custom`)
    setIsDefault(false)
    setConfig(baseConfig)
    setSavedSnapshotConfig(baseConfig)
    setSavedSnapshotName(`${preset.name} Custom`)
    setSavedSnapshotDefault(false)
    setError(null)
    setSuccess(`Preset '${preset.name}' loaded.`)
  }

  const resetEditor = () => {
    if (selectedTemplateId) {
      setTemplateName(savedSnapshotName)
      setIsDefault(savedSnapshotDefault)
      setConfig(savedSnapshotConfig)
      setSuccess("Reset to last saved version of this template.")
      return
    }

    const baseConfig = toTemplateConfig(selectedPreset.config)
    setTemplateName(savedSnapshotName)
    setIsDefault(savedSnapshotDefault)
    setConfig(baseConfig)
    setSuccess(`Reset to '${selectedPreset.name}' baseline.`)
  }

  const handleSave = async () => {
    setError(null)
    setSuccess(null)
    setIsSaving(true)

    const result = await saveTemplateAction({
      id: selectedTemplateId ?? undefined,
      name: templateName,
      configuration: config,
      is_default: isDefault,
    })

    setIsSaving(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setSuccess("Template saved successfully.")
    const savedId = result.template?.id
    await loadTemplates(savedId)
  }

  const handleSetDefault = async () => {
    if (!selectedTemplateId) {
      setError("Save this template first before setting it as default.")
      return
    }

    setError(null)
    setSuccess(null)
    setIsSettingDefault(true)

    const result = await setDefaultTemplateAction(selectedTemplateId)

    setIsSettingDefault(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setSuccess("Default template updated.")
    await loadTemplates(selectedTemplateId)
  }

  const handleSetDefaultById = async (templateId: string) => {
    setError(null)
    setSuccess(null)
    setIsSettingDefault(true)

    const result = await setDefaultTemplateAction(templateId)

    setIsSettingDefault(false)

    if (result.error) {
      setError(result.error)
      return
    }

    setSuccess("Default template updated.")
    await loadTemplates(templateId)
  }

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-8 font-sans">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            TEMPLATE CONFIGURATION
          </span>
          <h1 className="mt-1 font-serif text-3xl font-normal text-[#162043]">
            Customize Invoice Style
          </h1>
          <p className="mt-1 text-xs font-medium text-[#635e54]">
            Choose a preset, adjust colors and layout, and preview the invoice instantly.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-xl bg-[#162043] px-6 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a] active:scale-[0.99]">
          <Paintbrush className="h-4 w-4" />
          <span>REQUEST BESPOKE DESIGN</span>
        </button>
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[420px_minmax(0,1fr)]">
        <div className="space-y-6 rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl text-[#162043]">Customization</h2>
              <p className="text-xs text-[#635e54]">
                {selectedTemplateId ? "Editing saved template" : selectedPreset.description}
              </p>
            </div>
            <button
              type="button"
              onClick={resetEditor}
              className="rounded-lg border border-[#d9d2c6] bg-[#f4f2f0] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#162043]"
            >
              Reset
            </button>
          </div>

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

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#635e54]">Template name</label>
            <input
              value={templateName}
              onChange={(event) => setTemplateName(event.target.value)}
              className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043] outline-none"
              placeholder="My Company Invoice"
            />
          </div>

          <label className="flex items-center justify-between rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-xs font-medium text-[#162043]">
            <span>Set as default on save</span>
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(event) => setIsDefault(event.target.checked)}
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isLoading || isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#162043] px-4 py-2.5 text-xs font-bold tracking-wider text-white disabled:opacity-60"
            >
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isSaving ? "Saving..." : "Save Template"}
            </button>

            <button
              type="button"
              onClick={handleSetDefault}
              disabled={isLoading || isSettingDefault || !selectedTemplateId}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#d9d2c6] bg-white px-4 py-2.5 text-xs font-bold tracking-wider text-[#162043] disabled:opacity-60"
            >
              {isSettingDefault ? <Loader2 className="h-4 w-4 animate-spin" /> : <Star className="h-4 w-4" />}
              Set as Default
            </button>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#635e54]">Primary color</label>
              <div className="flex items-center gap-3 rounded-xl border border-[#e7ded2] bg-[#f7f5f1] p-2">
                <input
                  type="color"
                  value={config.colors.primary}
                  onChange={(event) =>
                    updateConfig("colors", { primary: event.target.value })
                  }
                  className="h-10 w-12 rounded-md border-0 bg-transparent p-0"
                />
                <span className="text-xs font-medium text-[#162043]">{config.colors.primary}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#635e54]">Secondary color</label>
              <div className="flex items-center gap-3 rounded-xl border border-[#e7ded2] bg-[#f7f5f1] p-2">
                <input
                  type="color"
                  value={config.colors.secondary}
                  onChange={(event) =>
                    updateConfig("colors", { secondary: event.target.value })
                  }
                  className="h-10 w-12 rounded-md border-0 bg-transparent p-0"
                />
                <span className="text-xs font-medium text-[#162043]">{config.colors.secondary}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#635e54]">Accent color</label>
              <div className="flex items-center gap-3 rounded-xl border border-[#e7ded2] bg-[#f7f5f1] p-2">
                <input
                  type="color"
                  value={config.colors.accent}
                  onChange={(event) =>
                    updateConfig("colors", { accent: event.target.value })
                  }
                  className="h-10 w-12 rounded-md border-0 bg-transparent p-0"
                />
                <span className="text-xs font-medium text-[#162043]">{config.colors.accent}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#635e54]">Heading font</label>
              <select
                value={config.typography.headingFont}
                onChange={(event) =>
                  updateConfig("typography", { headingFont: event.target.value })
                }
                className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043] outline-none"
              >
                <option value="sans-serif">Sans Serif</option>
                <option value="Georgia, serif">Serif</option>
                <option value="Arial, sans-serif">Arial</option>
                <option value="Helvetica, sans-serif">Helvetica</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#635e54]">Page header layout</label>
              <select
                value={config.header.layout}
                onChange={(event) =>
                  updateConfig("header", { layout: event.target.value as "left" | "center" | "right" })
                }
                className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043] outline-none"
              >
                <option value="center">Centered</option>
                <option value="left">Left aligned</option>
                <option value="right">Right aligned</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["showLogo", "Show logo"],
                ["showPhone", "Phone"],
                ["showEmail", "Email"],
                ["showAddress", "Address"],
                ["showWebsite", "Website"],
              ].map(([key, label]) => {
                const headerFlags = {
                  showLogo: config.header.showLogo,
                  showPhone: config.header.showPhone,
                  showEmail: config.header.showEmail,
                  showAddress: config.header.showAddress,
                  showWebsite: config.header.showWebsite,
                };
                const isChecked = Boolean(headerFlags[key as keyof typeof headerFlags]);
                return (
                  <label key={key} className="flex items-center justify-between rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-xs font-medium text-[#162043]">
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(event) =>
                        updateConfig("header", {
                          [key]: event.target.checked,
                        } as Partial<InvoiceTemplateConfig["header"]>)
                      }
                    />
                  </label>
                )
              })}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                ["clientInformation", "Client details"],
                ["paymentInformation", "Payment info"],
                ["notes", "Notes"],
                ["signature", "Signature"],
              ].map(([key, label]) => {
                const sectionFlags = {
                  clientInformation: config.sections.clientInformation,
                  paymentInformation: config.sections.paymentInformation,
                  notes: config.sections.notes,
                  signature: config.sections.signature,
                };
                const isChecked = Boolean(sectionFlags[key as keyof typeof sectionFlags]);
                return (
                  <label key={key} className="flex items-center justify-between rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-xs font-medium text-[#162043]">
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(event) =>
                        updateConfig("sections", {
                          [key]: event.target.checked,
                        } as Partial<InvoiceTemplateConfig["sections"]>)
                      }
                    />
                  </label>
                )
              })}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#635e54]">Footer text</label>
              <textarea
                rows={3}
                value={config.footer.text ?? ""}
                onChange={(event) =>
                  updateConfig("footer", { text: event.target.value })
                }
                className="w-full rounded-xl border border-[#e7ded2] bg-[#f7f5f1] px-3 py-2.5 text-sm text-[#162043] outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <section className="rounded-2xl border border-[#e7ded2] bg-white p-6 shadow-xs">
            <div className="mb-5 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl text-[#162043]">Current preset</h2>
                <p className="text-xs text-[#635e54]">
                  {selectedTemplateId ? "Preset library" : selectedPreset.description}
                </p>
              </div>
              <div
                className="h-5 w-5 rounded-full border-2 border-white shadow-sm"
                style={{ backgroundColor: selectedPreset.accent }}
              />
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
              {TEMPLATE_PRESETS.map((template) => {
                const isActive = selectedPresetId === template.id && !selectedTemplateId

                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => handlePresetSelect(template.id)}
                    className={`group flex flex-col justify-between overflow-hidden rounded-2xl border text-left transition-all duration-200 bg-white ${
                      isActive
                        ? "border-[#162043] ring-1 ring-[#162043] shadow-md"
                        : "border-[#e7ded2] shadow-xs hover:shadow-md"
                    }`}
                  >
                    <div>
                      <div
                        className="relative h-28 w-full overflow-hidden p-4"
                        style={{ background: `linear-gradient(135deg, ${template.accent}22, #ffffff 70%)` }}
                      >
                        <div className="relative flex h-full items-center justify-between">
                          <div className="space-y-2">
                            <div className="h-2.5 w-12 rounded-full" style={{ backgroundColor: template.accent }} />
                            <div className="h-2.5 w-16 rounded-full bg-[#d9d2c6]" />
                            <div className="h-2.5 w-14 rounded-full bg-[#d9d2c6]" />
                          </div>
                          <div
                            className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-sm"
                            style={{ backgroundColor: template.accent }}
                          >
                            {template.name.slice(0, 2).toUpperCase()}
                          </div>
                        </div>
                        {isActive && (
                          <span className="absolute top-3 right-3 rounded-md bg-[#162043] px-2 py-1 text-[8px] font-bold tracking-wider text-white uppercase">
                            IN USE
                          </span>
                        )}
                      </div>

                      <div className="p-4">
                        <div className="mb-1 flex items-center justify-between gap-2">
                          <h3 className="font-serif text-lg font-normal text-[#162043]">
                            {template.name}
                          </h3>
                          <div
                            className="h-3 w-3 rounded-full border border-white shadow-sm"
                            style={{ backgroundColor: template.accent }}
                          />
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#635e54]">
                          {template.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4">
                      {isActive ? (
                        <span className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d1fae5] py-2.5 text-[10px] font-bold tracking-wider text-[#047857]">
                          <CheckCircle2 className="h-4 w-4" />
                          ACTIVE PRESET
                        </span>
                      ) : (
                        <span className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f0eded]/70 py-2.5 text-[10px] font-bold tracking-wider text-[#162043]">
                          <Circle className="h-4 w-4 stroke-2" />
                          USE PRESET
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>

            <div className="mt-6 border-t border-[#e7ded2] pt-5">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="font-serif text-lg text-[#162043]">Saved templates</h3>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin text-[#162043]" />}
              </div>

              <div className="space-y-2">
                {templates.length === 0 ? (
                  <p className="text-xs text-[#635e54]">No saved templates yet. Customize and save one.</p>
                ) : (
                  templates.map((template) => {
                    const isSelected = selectedTemplateId === template.id
                    return (
                      <div
                        key={template.id}
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 ${
                          isSelected ? "border-[#162043] bg-[#f7f5f1]" : "border-[#e7ded2] bg-white"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => applySavedTemplate(template)}
                          className="text-left"
                        >
                          <p className="text-sm font-semibold text-[#162043]">{template.name}</p>
                          <p className="text-[11px] text-[#635e54]">
                            {template.is_default ? "Default template" : "Saved template"}
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSetDefaultById(template.id)}
                          className="rounded-lg border border-[#d9d2c6] px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#162043]"
                        >
                          {template.is_default ? "Default" : "Set default"}
                        </button>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#e7ded2] bg-white p-5 shadow-xs">
            <h2 className="mb-4 font-serif text-xl text-[#162043]">Live preview</h2>
            <div className="rounded-2xl border border-[#e7ded2] bg-[#fbf9f9] p-4">
              <InvoiceTemplate
                invoice={sampleInvoice}
                business={previewBusiness}
                config={config}
              />
            </div>
          </section>
        </div>
      </section>
    </div>
  )
}
