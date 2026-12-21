import { NextRequest, NextResponse } from "next/server"
import { isDemoModeEnabled } from "@/lib/demo-config"

export async function proxy(request: NextRequest) {
  const destination = new URL("/activate", request.url)
  destination.searchParams.set("returnTo", request.nextUrl.pathname)

  if (isDemoModeEnabled()) {
    const demoSession = request.cookies.get("nira_demo_session")?.value
    const demoWallet = request.cookies.get("nira_demo_wallet")?.value
    if (demoSession && demoWallet && /^0x[a-fA-F0-9]{40}$/.test(demoWallet)) return NextResponse.next()
    return NextResponse.redirect(destination)
  }

  const sessionCookie = request.cookies.get("nira_session")
  if (!sessionCookie?.value) return NextResponse.redirect(destination)

  try {
    const response = await fetch(new URL("/api/v1/auth/me", request.url), {
      headers: { cookie: `${sessionCookie.name}=${sessionCookie.value}` },
      cache: "no-store",
    })
    const account = await response.json().catch(() => null) as { authenticated?: boolean; verified?: boolean } | null
    if (response.ok && account?.authenticated === true && account.verified === true) return NextResponse.next()
  } catch {
    // Fail closed when the authoritative session service is unavailable.
  }
  return NextResponse.redirect(destination)
}

export const config = { matcher: ["/dashboard/:path*"] }
