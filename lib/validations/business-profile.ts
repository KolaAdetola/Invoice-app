import { z } from "zod";

export const businessProfileSchema = z.object({
  business_name: z.string().min(1, "Business name is required"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  website: z.string().url("Must be a valid URL (e.g. https://example.com)").optional().or(z.literal("")),
  tax_number: z.string().optional().or(z.literal("")),
  payment_details: z.string().optional().or(z.literal("")),
  logo_url: z.string().optional().or(z.literal("")),
  signature_url: z.string().optional().or(z.literal("")),
});

export type BusinessProfileInput = z.infer<typeof businessProfileSchema>;