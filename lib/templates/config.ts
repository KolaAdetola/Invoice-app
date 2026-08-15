import type { InvoiceTemplateConfig } from "@/components/invoices/invoice-template";

export const DEFAULT_TEMPLATE_CONFIG: InvoiceTemplateConfig = {
  colors: {
    primary: "#003B96",
    secondary: "#FFCC00",
    text: "#1b1c1c",
    accent: "#dbeafe",
  },
  typography: {
    headingFont: "sans-serif",
    bodyFont: "sans-serif",
  },
  header: {
    layout: "center",
    showLogo: true,
    showPhone: true,
    showEmail: true,
    showAddress: true,
    showWebsite: true,
  },
  sections: {
    clientInformation: true,
    paymentInformation: true,
    notes: true,
    signature: true,
  },
  footer: {
    enabled: true,
    text: "Thank you for your business.",
  },
};

export type TemplatePresetId = "classic" | "editorial" | "minimal" | "royal";

export type TemplatePreset = {
  id: TemplatePresetId;
  name: string;
  description: string;
  accent: string;
  config: Partial<InvoiceTemplateConfig>;
};

export const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    id: "classic",
    name: "Classic Blue",
    description: "Corporate and professional with a clean invoice layout.",
    accent: "#003B96",
    config: {
      colors: {
        primary: "#003B96",
        secondary: "#FFCC00",
        text: "#1b1c1c",
        accent: "#dbeafe",
      },
      header: {
        layout: "center",
        showLogo: true,
        showPhone: true,
        showEmail: true,
        showAddress: true,
        showWebsite: true,
      },
      footer: {
        enabled: true,
        text: "Thank you for your business. Please remit your payment to the designated account above.",
      },
    },
  },
  {
    id: "editorial",
    name: "Editorial Luxe",
    description: "Warm, premium styling for boutique and creative businesses.",
    accent: "#684E3B",
    config: {
      colors: {
        primary: "#684E3B",
        secondary: "#EAD7C4",
        text: "#1b1c1c",
        accent: "#f7efe7",
      },
      typography: {
        headingFont: "Georgia, serif",
        bodyFont: "Arial, sans-serif",
      },
      header: {
        layout: "center",
        showLogo: true,
        showPhone: true,
        showEmail: true,
        showAddress: true,
        showWebsite: false,
      },
      footer: {
        enabled: true,
        text: "Thank you for choosing premium service.",
      },
    },
  },
  {
    id: "minimal",
    name: "Minimal Grid",
    description: "A restrained modern system for high-clarity business invoices.",
    accent: "#111827",
    config: {
      colors: {
        primary: "#111827",
        secondary: "#E5E7EB",
        text: "#111827",
        accent: "#F3F4F6",
      },
      typography: {
        headingFont: "Arial, sans-serif",
        bodyFont: "Arial, sans-serif",
      },
      header: {
        layout: "left",
        showLogo: true,
        showPhone: false,
        showEmail: true,
        showAddress: true,
        showWebsite: false,
      },
      footer: {
        enabled: true,
        text: "Thank you for your business.",
      },
    },
  },
  {
    id: "royal",
    name: "Royal Gold",
    description: "Luxury presentation with high-contrast branding accents.",
    accent: "#7A4B26",
    config: {
      colors: {
        primary: "#4B2E18",
        secondary: "#D4AF37",
        text: "#2B1D12",
        accent: "#F5E4B8",
      },
      typography: {
        headingFont: "Georgia, serif",
        bodyFont: "Helvetica, sans-serif",
      },
      header: {
        layout: "center",
        showLogo: true,
        showPhone: true,
        showEmail: true,
        showAddress: true,
        showWebsite: true,
      },
      footer: {
        enabled: true,
        text: "We appreciate your confidence in our work.",
      },
    },
  },
];

export function mergeInvoiceTemplateConfig(
  base: Partial<InvoiceTemplateConfig> = {},
  override: Partial<InvoiceTemplateConfig> = {}
): InvoiceTemplateConfig {
  return {
    ...DEFAULT_TEMPLATE_CONFIG,
    ...base,
    ...override,
    colors: {
      ...DEFAULT_TEMPLATE_CONFIG.colors,
      ...(base.colors ?? {}),
      ...(override.colors ?? {}),
    },
    typography: {
      ...DEFAULT_TEMPLATE_CONFIG.typography,
      ...(base.typography ?? {}),
      ...(override.typography ?? {}),
    },
    header: {
      ...DEFAULT_TEMPLATE_CONFIG.header,
      ...(base.header ?? {}),
      ...(override.header ?? {}),
    },
    sections: {
      ...DEFAULT_TEMPLATE_CONFIG.sections,
      ...(base.sections ?? {}),
      ...(override.sections ?? {}),
    },
    footer: {
      ...DEFAULT_TEMPLATE_CONFIG.footer,
      ...(base.footer ?? {}),
      ...(override.footer ?? {}),
    },
  };
}
