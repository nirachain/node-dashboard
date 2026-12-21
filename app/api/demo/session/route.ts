import { NextRequest, NextResponse } from "next/server"
import { isDemoModeEnabled } from "@/lib/demo-config"

const enabled = isDemoModeEnabled
const walletPattern = /^0x[a-fA-F0-9]{40}$/
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 12,
}

export async function POST(request: NextRequest) {
  if (!enabled()) return NextResponse.json({ error: "Demo mode is disabled." }, { status: 404 })

  const body = await request.json().catch(() => null) as { walletAddress?: unknown } | null
  if (typeof body?.walletAddress !== "string" || !walletPattern.test(body.walletAddress)) {
    return NextResponse.json({ error: "Connect a valid EVM wallet first." }, { status: 400 })
  }

  const response = NextResponse.json({ demo: true, walletAddress: body.walletAddress })
  response.cookies.set("nira_demo_session", crypto.randomUUID(), cookieOptions)
  response.cookies.set("nira_demo_wallet", body.walletAddress, { ...cookieOptions, httpOnly: false })
  return response
}

export async function DELETE() {
  const response = NextResponse.json({ demo: false })
  response.cookies.set("nira_demo_session", "", { ...cookieOptions, maxAge: 0 })
  response.cookies.set("nira_demo_wallet", "", { ...cookieOptions, httpOnly: false, maxAge: 0 })
  return response
}
