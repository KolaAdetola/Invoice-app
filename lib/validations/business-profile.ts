import { z } from "zod";

export const businessProfileSchema = z.object({
  business_name: z.string().min(1, "Business name is required"),
  email: z.string().email("Please enter a valid email address").or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  website: z
    .string()
    .url("Please enter a valid website URL")
    .or(z.literal(""))
    .optional(),
  tax_number: z.string().optional().or(z.literal("")),
  payment_details: z.string().optional().or(z.literal("")),
  logo_url: z.string().url("Please enter a valid logo URL").or(z.literal("")).optional(),
});

export type BusinessProfileInput = z.infer<typeof businessProfileSchema>;
