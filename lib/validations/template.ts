import { z } from "zod";

const hexColorRegex = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

export const invoiceTemplateConfigSchema = z.object({
  colors: z.object({
    primary: z.string().regex(hexColorRegex),
    secondary: z.string().regex(hexColorRegex),
    text: z.string().regex(hexColorRegex),
    accent: z.string().regex(hexColorRegex),
  }),
  typography: z.object({
    headingFont: z.string().min(1).max(120),
    bodyFont: z.string().min(1).max(120),
  }),
  header: z.object({
    layout: z.enum(["left", "center", "right"]),
    showLogo: z.boolean(),
    showPhone: z.boolean(),
    showEmail: z.boolean(),
    showAddress: z.boolean(),
    showWebsite: z.boolean(),
  }),
  sections: z.object({
    clientInformation: z.boolean(),
    paymentInformation: z.boolean(),
    notes: z.boolean(),
    signature: z.boolean(),
  }),
  footer: z.object({
    enabled: z.boolean(),
    text: z.string().max(500).optional(),
  }),
});

export const saveTemplateSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1, "Template name is required.").max(120),
  configuration: invoiceTemplateConfigSchema,
  is_default: z.boolean().optional().default(false),
});

export type SaveTemplateInput = z.infer<typeof saveTemplateSchema>;
