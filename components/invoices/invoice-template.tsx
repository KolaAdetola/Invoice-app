export type InvoiceTemplateConfig = {
  colors: {
    primary: string;
    secondary: string;
    text: string;
    accent: string;
  };
  typography: {
    headingFont: string;
    bodyFont: string;
  };
  header: {
    layout: "left" | "center" | "right";
    showLogo: boolean;
    showPhone: boolean;
    showEmail: boolean;
    showAddress: boolean;
    showWebsite: boolean;
  };
  sections: {
    clientInformation: boolean;
    paymentInformation: boolean;
    notes: boolean;
    signature: boolean;
  };
  footer: {
    enabled: boolean;
    text?: string;
  };
};

export type InvoiceTemplateBusiness = {
  business_name: string;
  logo_url?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  payment_details?: string | null;
};

export type InvoiceTemplateLineItem = {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
};

export type InvoiceTemplateInvoice = {
  id: string;
  invoice_number: string;
  status: string;
  created_at: string;
  due_date: string;
  po_reference?: string;
  subtotal: number;
  tax: number;
  total: number;
  client_name: string;
  client_email: string;
  client_address?: string;
  items: InvoiceTemplateLineItem[];
  notes?: string | null;
};

export function InvoiceTemplate({
  invoice,
  business,
  config,
}: {
  invoice: InvoiceTemplateInvoice;
  business?: InvoiceTemplateBusiness;
  config?: Partial<InvoiceTemplateConfig>;
}) {
  const templateConfig: InvoiceTemplateConfig = {
    colors: {
      primary: "#003B96",
      secondary: "#FFCC00",
      text: "#1b1c1c",
      accent: "#dbeafe",
      ...config?.colors,
    },
    typography: {
      headingFont: "sans-serif",
      bodyFont: "sans-serif",
      ...config?.typography,
    },
    header: {
      layout: "center",
      showLogo: true,
      showPhone: true,
      showEmail: true,
      showAddress: true,
      showWebsite: true,
      ...config?.header,
    },
    sections: {
      clientInformation: true,
      paymentInformation: true,
      notes: true,
      signature: true,
      ...config?.sections,
    },
    footer: {
      enabled: true,
      text: "Thank you for your business.",
      ...config?.footer,
    },
  };

  const formattedDateIssued = invoice.created_at
    ? new Date(invoice.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A";

  const formattedDueDate = invoice.due_date
    ? new Date(invoice.due_date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "N/A";

  const businessName = business?.business_name || "Business Name";
  const businessAddress = business?.address || "";
  const businessPhone = business?.phone || "";
  const businessEmail = business?.email || "";
  const businessWebsite = business?.website || "";

  const hasHeaderContact =
    templateConfig.header.showPhone ||
    templateConfig.header.showEmail ||
    templateConfig.header.showAddress ||
    templateConfig.header.showWebsite;

  const headerAlignItems =
    templateConfig.header.layout === "left"
      ? "flex-start"
      : templateConfig.header.layout === "right"
        ? "flex-end"
        : "center";

  const headerTextAlign = templateConfig.header.layout;

  return (
    <>
      <div
        className="text-[#1b1c1c]"
        style={{
          color: templateConfig.colors.text,
          fontFamily: templateConfig.typography.bodyFont,
        }}
      >
        <div
          className="flex flex-col pb-5 border-b-2"
          style={{
            borderColor: templateConfig.colors.primary,
            alignItems: headerAlignItems,
            textAlign: headerTextAlign,
          }}
        >
          <div
            className="flex w-full items-center gap-3 mb-1.5"
            style={{ justifyContent: headerAlignItems }}
          >
            {templateConfig.header.showLogo && (
              <div
                className="h-12 w-12 min-w-12 rounded-full border-2 flex items-center justify-center relative shadow-xs"
              >
                {business?.logo_url ? (
                  <img
                    src={business.logo_url}
                    alt={`${businessName} logo`}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 relative flex items-center justify-center">
                    <div className="absolute w-6 h-2 bg-white border border-[#003B96]" />
                    <div className="absolute h-6 w-2 bg-white border border-[#003B96]" />
                    <svg
                      className="absolute w-4 h-7 text-[#003B96]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        d="M12 2v20M8 6c0-2 8-2 8 2s-8 3-8 5 8 3 8 5-8 4-8 4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </div>
                )}
              </div>
            )}

            <h2
              className="text-xl md:text-2xl font-extrabold tracking-tight uppercase"
              style={{
                color: templateConfig.colors.primary,
                fontFamily: templateConfig.typography.headingFont,
              }}
            >
              {businessName}
            </h2>
          </div>

          {hasHeaderContact && (
            <div
              className="w-full text-[10px] font-semibold space-y-0.5"
              style={{ color: templateConfig.colors.primary }}
            >
              {templateConfig.header.showAddress && businessAddress && (
                <p>{businessAddress}</p>
              )}
              {templateConfig.header.showPhone && businessPhone && (
                <p>Tel: {businessPhone}</p>
              )}
              {templateConfig.header.showEmail && businessEmail && (
                <p>
                  E-mail: <span className="underline">{businessEmail}</span>
                </p>
              )}
              {templateConfig.header.showWebsite && businessWebsite && (
                <p>
                  Website: <span className="underline">{businessWebsite}</span>
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between py-3 border-b border-stone-200">
          <div>
            <span className="text-[9px] font-bold tracking-widest text-stone-400 uppercase">
              DOCUMENT TYPE
            </span>
            <p className="font-bold text-stone-800 text-xs">CLIENT INVOICE</p>
          </div>
          <div className="text-right">
            <h3 className="font-bold text-lg" style={{ color: templateConfig.colors.primary }}>
              {invoice.invoice_number}
            </h3>
            <span
              className={`inline-block mt-0.5 rounded-full px-2 py-0.5 text-[9px] font-bold ${
                invoice.status === "PAID"
                  ? "bg-emerald-100 text-emerald-800"
                  : invoice.status === "OVERDUE"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-amber-100 text-amber-800"
              }`}
            >
              {invoice.status}
            </span>
          </div>
        </div>

        {templateConfig.sections.clientInformation && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4 text-xs border-b border-stone-100">
            <div>
              <span className="text-[9px] font-bold tracking-widest text-stone-400 uppercase">
                BILLED TO / CLIENT
              </span>
              <p className="font-bold capitalize text-stone-900 text-xs mt-0.5">
                {invoice.client_name}
              </p>
              <p className="text-stone-500 text-[11px]">{invoice.client_email}</p>
              {invoice.client_address && (
                <p className="text-stone-500 text-[11px] mt-0.5 max-w-xs">
                  {invoice.client_address}
                </p>
              )}
            </div>

            <div className="space-y-1 md:text-right text-[11px]">
              <p className="text-stone-500">
                Date Issued: <span className="font-bold text-stone-900">{formattedDateIssued}</span>
              </p>
              <p className="text-stone-500">
                Payment Due: <span className="font-bold text-stone-900">{formattedDueDate}</span>
              </p>
              <p className="text-stone-500">
                Ref / PO No: <span className="font-bold text-stone-900">{invoice.po_reference || ""}</span>
              </p>
            </div>
          </div>
        )}

        <div className="py-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 text-[9px] font-bold tracking-widest uppercase" style={{ borderColor: templateConfig.colors.primary, color: templateConfig.colors.primary }}>
                <th className="py-2.5 px-0 font-bold">DESCRIPTION / SERVICE</th>
                <th className="py-2.5 px-3 font-bold text-center">QTY</th>
                <th className="py-2.5 px-3 font-bold text-center">RATE</th>
                <th className="py-2.5 px-3 font-bold text-center">AMOUNT(₦)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100 text-stone-800">
              {invoice.items.map((item) => (
                <tr key={item.id} className="hover:bg-stone-50 transition-colors gap-05">
                  <td className="py-3 px-0 font-semibold text-stone-900 pr-4">{item.description}</td>
                  <td className="py-3 px-3 text-center text-stone-600">{item.quantity}</td>
                  <td className="py-3 px-3 text-right text-stone-600">
                    {item.unit_price.toLocaleString("en-NG", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-stone-900">
                    {item.total.toLocaleString("en-NG", {
                      minimumFractionDigits: 2,
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t border-stone-200 pt-4 mt-2 flex flex-col items-end text-xs space-y-1.5 pb-6">
          <div className="flex flex-col justify-between w-64 text-stone-600">
            <div className="flex justify-between gap-0.5">
              <span>Subtotal: </span>
              <span className="font-semibold text-stone-900">
                {invoice.subtotal.toLocaleString("en-NG", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
            <div className="flex justify-between gap-0.5">
              <span>tax ({invoice.tax > 0 ? "VAT" : "0%"}):</span>
              <span className="font-semibold text-stone-900">
                {invoice.tax.toLocaleString("en-NG", {
                  minimumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>
          <div
            className="flex justify-between w-64 text-sm font-bold pt-2 border-t-2"
            style={{ color: templateConfig.colors.primary, borderColor: templateConfig.colors.primary }}
          >
            <span>Total Amount Due:</span>
            <span className="text-base font-extrabold">
              {invoice.total.toLocaleString("en-NG", {
                minimumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        {templateConfig.sections.paymentInformation && (
          <div className="pt-6 border-t-2 border-stone-200 grid grid-cols-2 gap-5 items-stretch print-footer-row">
            <div
              className="col-span-1 rounded-lg border-2 p-4 text-sm flex flex-col justify-between"
              style={{
                borderColor: templateConfig.colors.primary,
                backgroundColor: templateConfig.colors.accent,
              }}
            >
              <div>
                <div
                  className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider mb-1.5"
                  style={{ color: templateConfig.colors.primary }}
                >
                  <span>REMITTANCE INSTRUCTIONS</span>
                </div>
                <p className="text-stone-700 text-xs font-medium leading-snug mb-2.5">
                  {templateConfig.footer.text || "Thank you for your business."}
                </p>
              </div>
              <div className="rounded-md bg-white border border-blue-200 p-2.5 font-mono text-xs text-[#003B96] font-semibold space-y-1">
                <p>Wire: {businessName}</p>
                <p>
                  Bank:<span className="font-bold text-black"> {business?.payment_details || "Bank details available on request"}</span>
                </p>
              </div>
            </div>

            {templateConfig.sections.signature && (
              <div
                className="col-span-1 rounded-lg border-2 p-4 flex flex-col justify-between relative"
                style={{ borderColor: templateConfig.colors.primary, color: templateConfig.colors.primary }}
              >
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-[#003B96]">
                  <div
                    className="h-10 w-10 min-w-10 rounded-full border flex items-center justify-center relative"
                    style={{
                      borderColor: templateConfig.colors.primary,
                      backgroundColor: templateConfig.colors.secondary,
                    }}
                  >
                    <div className="w-6 h-6 relative flex items-center justify-center">
                      <div className="absolute w-5 h-1 bg-white border border-[#003B96]" />
                      <div className="absolute h-5 w-1 bg-white border border-[#003B96]" />
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-black tracking-tight uppercase leading-tight">
                      {businessName}
                    </h4>
                    {businessAddress && (
                      <p className="text-[10px] font-semibold text-stone-700">{businessAddress}</p>
                    )}
                    {businessPhone && (
                      <p className="text-[10px] font-mono text-stone-600">Tel: {businessPhone}</p>
                    )}
                  </div>
                </div>

                <div className="pt-2 space-y-2 text-xs font-semibold">
                  <div className="flex flex-col relative">
                    <div className="flex items-baseline justify-between z-10">
                      <span className="whitespace-nowrap text-[11px]">Manager&apos;s Signature:</span>
                      <div className="relative flex-1 ml-2">
                        <svg
                          viewBox="0 0 350 120"
                          className="h-10 -mb-3.5 -mt-2 w-auto pointer-events-none filter drop-shadow-xs"
                          style={{ overflow: "visible" }}
                        >
                          <g
                            fill="none"
                            stroke="#111827"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M 30 55 C 20 25, 45 15, 55 40 C 62 60, 42 80, 25 70 C 15 62, 20 40, 35 30 C 45 25, 52 35, 48 45" />
                            <circle cx="58" cy="68" r="2" fill="#111827" />
                            <path d="M 75 65 L 90 28 L 105 68" />
                            <path d="M 68 50 L 110 48" />
                            <path d="M 160 22 L 130 75" />
                            <path d="M 152 28 L 180 78" />
                            <path d="M 125 52 L 182 48" />
                            <path d="M 188 65 C 180 50, 195 40, 202 52 C 208 62, 198 75, 188 68 C 182 64, 186 52, 198 48" />
                            <path d="M 202 26 L 202 70 C 202 72, 205 75, 212 68" />
                            <path d="M 212 62 C 222 58, 224 48, 216 48 C 208 48, 208 68, 222 66" />
                            <path d="M 235 32 L 232 68 C 232 72, 236 74, 240 70" />
                            <path d="M 226 46 L 244 44" />
                            <path d="M 248 58 C 244 48, 256 44, 260 54 C 264 64, 252 72, 246 64 C 244 60, 250 50, 258 52" />
                            <path d="M 268 28 L 266 68 C 266 72, 270 74, 274 68" />
                            <path d="M 280 62 C 276 50, 288 46, 292 54 C 296 62, 288 72, 280 66 C 278 62, 284 52, 292 52 L 292 68 C 292 72, 305 62, 345 52" />
                          </g>
                        </svg>
                      </div>
                    </div>
                    <div className="border-b border-dotted border-[#003B96] w-full h-1" />
                  </div>

                  <div className="flex items-baseline gap-1">
                    <span className="whitespace-nowrap text-[11px]">Date:</span>
                    <span className="text-[11px] font-bold text-stone-800 ml-1">{formattedDateIssued}</span>
                    <div className="border-b border-dotted border-[#003B96] grow h-2" />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {invoice.notes && templateConfig.sections.notes && (
          <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-600">
            <p className="mb-1 font-bold uppercase tracking-wider text-stone-700">Notes</p>
            <p>{invoice.notes}</p>
          </div>
        )}

        {templateConfig.footer.enabled && (
          <div className="mt-6 border-t border-stone-200 pt-3 text-center text-[10px] text-stone-500">
            {templateConfig.footer.text || "Thank you for your business."}
          </div>
        )}
      </div>
    </>
  );
}
