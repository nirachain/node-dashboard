'use client'

import Link from "next/link"
import { useCallback, useEffect, useState, type FormEvent } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, ArrowRight, LoaderCircle, ShieldCheck, Wallet } from "lucide-react"

type Provider = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
  on?: (event: string, callback: (...args: unknown[]) => void) => void
  removeListener?: (event: string, callback: (...args: unknown[]) => void) => void
}
declare global { interface Window { ethereum?: Provider } }
const shorten = (address: string) => `${address.slice(0, 6)}…${address.slice(-4)}`

export function DemoAccess() {
  const router = useRouter()
  const [wallet, setWallet] = useState("")
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [verificationNotice, setVerificationNotice] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const onAccountsChanged = useCallback((accounts: unknown) => {
    const next = Array.isArray(accounts) && typeof accounts[0] === "string" ? accounts[0] : ""
    setWallet(next)
    setVerificationNotice("")
    setError(next ? "Wallet changed. Review the owner details for this wallet before continuing." : "Wallet disconnected from the browser extension.")
  }, [])

  useEffect(() => {
    window.ethereum?.on?.("accountsChanged", onAccountsChanged)
    return () => window.ethereum?.removeListener?.("accountsChanged", onAccountsChanged)
  }, [onAccountsChanged])

  const connect = async () => {
    setBusy(true); setError("")
    try {
      if (!window.ethereum) throw new Error("No compatible wallet was detected. Install MetaMask or another EVM wallet to continue.")
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" })
      const address = Array.isArray(accounts) && typeof accounts[0] === "string" ? accounts[0] : ""
      if (!/^0x[a-fA-F0-9]{40}$/.test(address)) throw new Error("The wallet did not return a valid EVM account.")
      setWallet(address)
    } catch (reason) {
      const walletError = reason as { code?: number; message?: string }
      setError(walletError.code === 4001 ? "Wallet connection was declined. Connect a wallet to continue." : reason instanceof Error ? reason.message : "Wallet connection failed. Try again.")
    } finally { setBusy(false) }
  }

  const submitOwnerDetails = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError("")
    setVerificationNotice("Database verification is not connected in this preview. These details have not been verified, and dashboard access has not been granted.")
  }

  const enterDemo = async () => {
    if (!wallet || busy) return
    setBusy(true); setError("")
    try {
      const response = await fetch("/api/demo/session", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress: wallet }),
      })
      if (!response.ok) throw new Error("Demo access is unavailable. Check that Demo Mode is enabled and try again.")
      router.replace("/dashboard")
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to start your demo session. Please try again.")
    } finally { setBusy(false) }
  }

  return <main className="verify-page">
    <Link href="/" className="verify-back"><ArrowLeft size={15}/> Back to Nira Chain</Link>
    <section className="verify-card demo-access-card" aria-labelledby="demo-title">
      <Link href="/" className="brand"><span className="brand-mark">N</span><span>NIRA <b>CHAIN</b></span></Link>
      <div className="verify-heading"><div className="page-kicker">NODE OWNER PORTAL</div><h1 id="demo-title">Verify Node Ownership</h1><p>Connect your wallet, then provide the username and email registered to your node. All three details must match the owner record before dashboard access is allowed.</p></div>
      <div className="demo-mode-banner"><span className="demo-indicator-dot"/> UI PREVIEW <span>Owner database verification is not connected</span></div>
      {!wallet ? <button className="verify-primary" type="button" onClick={connect} disabled={busy}>{busy ? <LoaderCircle className="spin" size={17}/> : <Wallet size={17}/>} {busy ? "CONNECTING WALLET…" : "CONNECT WALLET"}</button> : <>
        <div className="connected-wallet"><span className="wallet-icon"><Wallet size={17}/></span><span><small>CONNECTED WALLET</small><strong title={wallet}>{shorten(wallet)}</strong></span><button type="button" onClick={() => { setWallet(""); setVerificationNotice(""); setError("") }}>Change</button></div>
        <form className="owner-details-form" onSubmit={submitOwnerDetails}>
          <label className="verify-label" htmlFor="owner-username">Registered Username</label>
          <input className="verify-input" id="owner-username" name="username" autoComplete="username" required value={username} onChange={event => { setUsername(event.target.value); setVerificationNotice("") }} placeholder="Enter your account username" />
          <label className="verify-label" htmlFor="owner-email">Registered Email Address</label>
          <input className="verify-input" id="owner-email" name="email" type="email" autoComplete="email" required value={email} onChange={event => { setEmail(event.target.value); setVerificationNotice("") }} placeholder="Enter the email on your owner account" />
          <button className="verify-primary" type="submit">SUBMIT FOR VERIFICATION <ArrowRight size={16}/></button>
        </form>
        {verificationNotice && <div className="verify-notice" role="status"><ShieldCheck size={16}/><p>{verificationNotice}</p></div>}
        <div className="demo-access-divider"><span>OR EXPLORE THE DEMO</span></div>
        <button className="verify-demo-button" type="button" onClick={enterDemo} disabled={busy}>{busy ? <LoaderCircle className="spin" size={17}/> : null}{busy ? "STARTING DEMO SESSION…" : <>ENTER UNVERIFIED DEMO <ArrowRight size={16}/></>}</button>
      </>}
      <div className="demo-access-note"><ShieldCheck size={16}/><p>Submitting these fields only previews the verification step. No details are checked or stored here, and this form does not grant dashboard access.</p></div>
      {error && <div className="verify-alert" role="alert"><p>{error}</p></div>}
      <div className="verify-security"><ShieldCheck size={14}/><span>This temporary demo session is separate from production node-owner verification.</span></div>
    </section>
  </main>
}
