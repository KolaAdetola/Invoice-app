import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: Avoid writing logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser();

  console.log("🔍 [MIDDLEWARE] Path:", request.nextUrl.pathname, "| User:", user ? user.email : "NO USER");

  const isAuthPage =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/signup");
  const isDashboardPage = request.nextUrl.pathname.startsWith("/dashboard");
  const isInvoicesPage = request.nextUrl.pathname.startsWith("/invoices");
  const isClientsPage = request.nextUrl.pathname.startsWith("/clients");
  const isPaymentsPage = request.nextUrl.pathname.startsWith("/payments");
  const isSettingsPage = request.nextUrl.pathname.startsWith("/settings");
  const isTemplatePage = request.nextUrl.pathname.startsWith("/templates");
  const isBusinessProfilePage = request.nextUrl.pathname.startsWith("/business-profile");
  const isOnboardingPage = request.nextUrl.pathname.startsWith("/onboarding");
  const isReportsPage = request.nextUrl.pathname.startsWith("/reports");
  const isProtectedPage =
    isDashboardPage ||
    isInvoicesPage ||
    isClientsPage ||
    isPaymentsPage ||
    isSettingsPage ||
    isTemplatePage ||
    isBusinessProfilePage ||
    isOnboardingPage ||
    isReportsPage;


  // 1. Unauthenticated user trying to access protected route -> send to /login
  if (!user && isProtectedPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // 2. Authenticated user trying to access /login or /signup -> send to /dashboard
  if (user && isAuthPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}