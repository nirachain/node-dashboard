export type AuthErrorCode =
  | "EMAIL_MISMATCH"
  | "OTP_INVALID"
  | "OTP_EXPIRED"
  | "PURCHASE_NOT_FOUND"
  | "PAYMENT_PENDING"
  | "PURCHASE_REFUNDED"
  | "PURCHASE_CANCELLED"
  | "NODE_ALREADY_CLAIMED"
  | "WALLET_ALREADY_ASSOCIATED"
  | "UNAUTHENTICATED"
  | "NETWORK_ERROR"
  | "UNKNOWN"

type ApiResult = Record<string, unknown>

export class PortalAuthError extends Error {
  code: AuthErrorCode
  constructor(code: AuthErrorCode, message?: string) {
    super(message || code)
    this.name = "PortalAuthError"
    this.code = code
  }
}

async function request<T extends ApiResult>(path: string, body?: ApiResult): Promise<T> {
  let response: Response
  try {
    response = await fetch(path, {
      method: body ? "POST" : "GET",
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    })
  } catch {
    throw new PortalAuthError("NETWORK_ERROR")
  }

  const payload = await response.json().catch(() => ({})) as ApiResult
  if (!response.ok) {
    const code = typeof payload.code === "string" ? payload.code as AuthErrorCode : "UNKNOWN"
    throw new PortalAuthError(code)
  }
  return payload as T
}

export const portalAuthApi = {
  nonce: (walletAddress: string, purpose: "activation" | "login") =>
    request<{ nonce: string }>("/api/v1/auth/wallet/nonce", { walletAddress, purpose }),
  verifyWallet: (walletAddress: string, signature: string, purpose: "activation" | "login") =>
    request<{ authenticated?: boolean; verified?: boolean }>("/api/v1/auth/wallet/verify", { walletAddress, signature, purpose }),
  sendOtp: (walletAddress: string, email: string) =>
    request<{ sent: boolean }>("/api/v1/auth/email/send-otp", { walletAddress, email }),
  verifyOtp: (walletAddress: string, email: string, code: string) =>
    request<{ verified: boolean }>("/api/v1/auth/email/verify", { walletAddress, email, code }),
  activate: (walletAddress: string, email: string) =>
    request<{ activated: boolean }>("/api/v1/auth/activate", { walletAddress, email }),
  me: () => request<{ authenticated?: boolean; verified?: boolean }>("/api/v1/auth/me"),
  logout: () => request<{ loggedOut: boolean }>("/api/v1/auth/logout", {}),
}

export function authErrorMessage(error: unknown): string {
  if (!(error instanceof PortalAuthError)) return error instanceof Error ? error.message : "Something went wrong. Please try again."
  switch (error.code) {
    case "EMAIL_MISMATCH": return "That email does not match the registered email on the purchase."
    case "OTP_INVALID": return "That code is incorrect. Check it and try again."
    case "OTP_EXPIRED": return "That code has expired. Request a new verification code."
    case "PURCHASE_NOT_FOUND": return "We couldn't find a valid NIRA Chain node purchase associated with the connected wallet and email address. You are not currently registered as a node owner, or your node purchase is not complete."
    case "PAYMENT_PENDING": return "Your node purchase payment is still pending. Please try again once payment is complete."
    case "PURCHASE_REFUNDED": return "This purchase was refunded and is not eligible for node activation."
    case "PURCHASE_CANCELLED": return "This purchase was cancelled and is not eligible for node activation."
    case "NODE_ALREADY_CLAIMED": return "This node has already been claimed by another account. Contact NIRA Chain support if you believe this is an error."
    case "WALLET_ALREADY_ASSOCIATED": return "This wallet is already associated with another account. Contact NIRA Chain support for help."
    case "UNAUTHENTICATED": return "Your session has expired. Connect your wallet again to continue."
    case "NETWORK_ERROR": return "We couldn't reach the verification service. Check your connection and try again."
    default: return "Verification could not be completed. Please try again or contact NIRA Chain support."
  }
}
