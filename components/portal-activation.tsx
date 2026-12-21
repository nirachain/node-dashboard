'use client'

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, Check, CircleAlert, LoaderCircle, ShieldCheck, Wallet, X } from "lucide-react"
import { authErrorMessage, portalAuthApi } from "@/lib/portal-auth"
import { DemoAccess } from "@/components/demo-access"
import { isDemoModeEnabled } from "@/lib/demo-config"

type EthereumProvider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
  on?: (event: string, listener: (...args: unknown[]) => void) => void
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void
}
declare global { interface Window { ethereum?: EthereumProvider } }

const progress = ["Connect Wallet", "Verify Email", "Validate Purchase", "Access Portal"]
const shortAddress = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`

export function PortalActivation() {
  return isDemoModeEnabled() ? <DemoAccess /> : <VerifiedPortalActivation />
}

function VerifiedPortalActivation() {
  const router = useRouter()
  const [wallet, setWallet] = useState("")
  const [email, setEmail] = useState("")
  const [code, setCode] = useState("")
  const [stage, setStage] = useState<"wallet" | "email" | "otp" | "checking" | "success">("wallet")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [resendIn, setResendIn] = useState(0)

  useEffect(() => {
    if (resendIn <= 0) return
    const timer = window.setTimeout(() => setResendIn(value => value - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendIn])

  const handleAccountsChanged = useCallback((accounts: unknown) => {
    const next = Array.isArray(accounts) && typeof accounts[0] === "string" ? accounts[0] : ""
    setWallet(next)
    setStage("wallet")
    setError(next ? "Wallet changed. Please verify ownership with this wallet." : "Wallet disconnected. Connect your wallet to continue.")
    setNotice("")
  }, [])

  useEffect(() => {
    const provider = window.ethereum
    provider?.on?.("accountsChanged", handleAccountsChanged)
    return () => provider?.removeListener?.("accountsChanged", handleAccountsChanged)
  }, [handleAccountsChanged])

  const connectAndAuthenticate = async () => {
    setBusy(true); setError(""); setNotice("")
    try {
      if (!window.ethereum) throw new Error("No compatible wallet was detected. Install MetaMask or another EVM wallet and try again.")
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" })
      const address = Array.isArray(accounts) && typeof accounts[0] === "string" ? accounts[0] : ""
      if (!address) throw new Error("No wallet account was shared. Please unlock your wallet and try again.")
      setWallet(address)
      const purpose = "login"
      const { nonce } = await portalAuthApi.nonce(address, purpose)
      if (!nonce) throw new Error("The verification service returned an invalid sign-in challenge.")
      let signature: unknown
      try {
        signature = await window.ethereum.request({ method: "personal_sign", params: [nonce, address] })
      } catch (signError) {
        const walletError = signError as { code?: number }
        if (walletError.code === 4001) throw new Error("You declined the wallet signature. Sign the message to verify ownership.")
        throw signError
      }
      await portalAuthApi.verifyWallet(address, String(signature), purpose)
      const account = await portalAuthApi.me().catch(() => ({ authenticated: false, verified: false }))
      if (account.authenticated && account.verified) {
        setStage("success")
        setNotice("Your wallet is verified. Opening your node portal…")
        window.setTimeout(() => router.replace("/dashboard"), 900)
      } else {
        setStage("email")
        setNotice("Wallet signature verified. Continue with the email used for your node purchase.")
      }
    } catch (reason) {
      setError(authErrorMessage(reason))
    } finally { setBusy(false) }
  }

  const sendCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); setNotice("")
    const normalizedEmail = email.trim()
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) { setError("Enter a valid email address to continue."); return }
    setBusy(true)
    try {
      await portalAuthApi.sendOtp(wallet, normalizedEmail)
      setEmail(normalizedEmail); setCode(""); setStage("otp"); setResendIn(30)
      setNotice("If this email is registered to an eligible node purchase, a six-digit code has been sent.")
    } catch (reason) { setError(authErrorMessage(reason)) }
    finally { setBusy(false) }
  }

  const verifyCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); setNotice("")
    if (!/^\d{6}$/.test(code)) { setError("Enter the six-digit verification code."); return }
    setBusy(true); setStage("checking")
    try {
      await portalAuthApi.verifyOtp(wallet, email, code)
      await portalAuthApi.activate(wallet, email)
      const account = await portalAuthApi.me()
      if (!account.authenticated || !account.verified) throw new Error("The account was not verified by the portal. Please try again.")
      setStage("success")
    } catch (reason) {
      setStage("otp")
      setError(authErrorMessage(reason))
    } finally { setBusy(false) }
  }

  const resendCode = async () => {
    if (resendIn > 0 || busy) return
    setBusy(true); setError(""); setNotice("")
    try {
      await portalAuthApi.sendOtp(wallet, email)
      setResendIn(30); setNotice("If this email is registered to an eligible node purchase, a new code has been sent.")
    } catch (reason) { setError(authErrorMessage(reason)) }
    finally { setBusy(false) }
  }

  const reset = () => { setStage("wallet"); setWallet(""); setEmail(""); setCode(""); setError(""); setNotice("") }
  const currentStep = stage === "wallet" ? 0 : stage === "email" || stage === "otp" ? 1 : stage === "checking" ? 2 : 3

  return <main className="verify-page">
    <Link href="/" className="verify-back"><ArrowLeft size={15}/> Back to Nira Chain</Link>
    <section className="verify-card" aria-labelledby="verify-title">
      <Link href="/" className="brand"><span className="brand-mark">N</span><span>NIRA <b>CHAIN</b></span></Link>
      <div className="verify-heading"><div className="page-kicker">NODE OWNER PORTAL</div><h1 id="verify-title">Verify Node Ownership</h1><p>Connect the wallet and verify the email address associated with your Nira Chain node purchase to access your portal.</p></div>
      <ol className="verify-progress" aria-label="Verification progress">{progress.map((item, index) => <li key={item} className={index <= currentStep ? "current" : ""}><span>{index < currentStep ? <Check size={13}/> : index + 1}</span><small>{item}</small></li>)}</ol>

      {stage === "wallet" && <div className="verify-section"><div className="verify-section-title"><span className="verify-step-number">01</span><div><h2>Connect Wallet</h2><p>Use the wallet associated with your node purchase.</p></div></div>
        {wallet ? <div className="connected-wallet"><span className="wallet-icon"><Wallet size={17}/></span><span><small>CONNECTED WALLET</small><strong title={wallet}>{shortAddress(wallet)}</strong></span><button type="button" onClick={() => { setWallet(""); setError("") }} aria-label="Disconnect wallet"><X size={16}/></button></div> : null}
        <button className="verify-primary" type="button" onClick={connectAndAuthenticate} disabled={busy}>{busy ? <LoaderCircle className="spin" size={17}/> : <Wallet size={17}/>} {busy ? "VERIFYING WALLET…" : wallet ? "VERIFY WALLET SIGNATURE" : "CONNECT WALLET"}</button>
        <p className="verify-footnote"><ShieldCheck size={14}/> Your wallet address is verified through a signed, server-issued challenge. No address can be entered manually.</p>
      </div>}

      {stage === "email" && <div className="verify-section"><div className="verify-section-title"><span className="verify-step-number">02</span><div><h2>Verify Email</h2><p>Enter the registered email for your node purchase.</p></div></div><div className="connected-wallet compact"><span className="wallet-icon"><Wallet size={16}/></span><span><small>VERIFIED WALLET</small><strong>{shortAddress(wallet)}</strong></span><button type="button" onClick={reset}>Change</button></div>
        <form onSubmit={sendCode}><label className="verify-label" htmlFor="registered-email">Registered Email Address</label><input className="verify-input" id="registered-email" autoComplete="email" type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="Enter the email used during node purchase"/><button className="verify-primary" type="submit" disabled={busy || !email.trim()}>{busy ? <LoaderCircle className="spin" size={17}/> : null}{busy ? "SENDING CODE…" : "SEND VERIFICATION CODE"}</button></form>
      </div>}

      {stage === "otp" && <div className="verify-section"><div className="verify-section-title"><span className="verify-step-number">02</span><div><h2>Verify Email</h2><p>Enter the six-digit code sent to <strong>{email}</strong>.</p></div></div><form onSubmit={verifyCode}><label className="verify-label" htmlFor="otp-code">Verification Code</label><input className="verify-input otp-input" id="otp-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={event => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="••••••"/><button className="verify-primary" type="submit" disabled={busy || code.length !== 6}>{busy ? <LoaderCircle className="spin" size={17}/> : null}{busy ? "VERIFYING PURCHASE…" : "VERIFY CODE & CHECK PURCHASE"}</button></form><div className="resend-row"><span>Didn&apos;t receive a code?</span><button type="button" disabled={busy || resendIn > 0} onClick={resendCode}>{resendIn ? `Resend in ${resendIn}s` : "Resend code"}</button><button type="button" onClick={() => { setStage("email"); setCode(""); setError("") }}>Change email</button></div></div>}

      {stage === "checking" && <div className="verify-state"><LoaderCircle className="spin" size={30}/><h2>Validating your purchase</h2><p>The portal is securely checking your purchase and activation eligibility.</p></div>}
      {stage === "success" && <div className="verify-state success"><span className="success-mark"><Check size={23}/></span><h2>Congratulations! Your Node Is Verified.</h2><p>Your NIRA Chain node ownership has been successfully verified. You can now access your node dashboard.</p><button className="verify-primary" type="button" onClick={() => router.replace("/dashboard")}>ENTER DASHBOARD <ArrowRight size={16}/></button></div>}

      {error && <div className="verify-alert" role="alert"><CircleAlert size={17}/><p>{error}</p></div>}
      {notice && <div className="verify-notice" role="status"><ShieldCheck size={16}/><p>{notice}</p></div>}
      {(error.includes("couldn't find") || error.includes("pending") || error.includes("refunded") || error.includes("cancelled") || error.includes("already been claimed")) && <div className="verify-retry"><button type="button" onClick={reset}>TRY AGAIN</button><a href="https://nira.network" target="_blank" rel="noreferrer">VISIT NIRA CHAIN WEBSITE</a></div>}
      <div className="verify-security"><ShieldCheck size={14}/><span>Purchase eligibility is confirmed by the NIRA Chain verification service. This page never stores purchase or wallet credentials.</span></div>
    </section>
  </main>
}
