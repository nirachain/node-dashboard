'use client'

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react"
import {
  Activity, ArrowDownToLine, ArrowRight, ArrowUpRight, Bell, Blocks, Check, CheckCircle2,
  ChevronDown, CircleHelp, Clock3, Coins, Copy, FileClock, Globe2, Grid2X2, Layers3,
  LogOut, Menu, Network, Radio, Search, Settings2, ShieldCheck, SlidersHorizontal,
  Terminal, Wallet, X, Zap,
} from "lucide-react"
import { completeDemoWithdrawal, createDemoWithdrawal, getDemoWallet, readDemoWithdrawals, type DemoWithdrawal } from "@/lib/demo-service"

const walletFallback = "0x8a4D21B7cE0396F1A26B902dD4e82F1C7a9B3E51"
const node = { id: "NIRA-MN-000184", package: "MASTER NODE", reference: "DEMO-REF-MN-000184", activated: "Jan 18, 2026", cycle: "Daily allocation" }
const blockRows = [
  { height: "18,504,281", hash: "DEMO-BLK-8A21", tx: 28, age: "12 sec ago", proposer: "NIRA-VAL-008" },
  { height: "18,504,280", hash: "DEMO-BLK-4F09", tx: 34, age: "17 sec ago", proposer: "NIRA-VAL-021" },
  { height: "18,504,279", hash: "DEMO-BLK-31C7", tx: 19, age: "22 sec ago", proposer: "NIRA-VAL-003" },
  { height: "18,504,278", hash: "DEMO-BLK-8E5D", tx: 42, age: "27 sec ago", proposer: "NIRA-VAL-014" },
]
const txRows = [
  { id: "DEMO-TX-9C41", type: "Reward allocation", amount: "+25 NIRA", age: "14 sec ago", status: "FINALIZED" },
  { id: "DEMO-TX-76D0", type: "Validator delegation", amount: "1,200 NIRA", age: "28 sec ago", status: "FINALIZED" },
  { id: "DEMO-TX-450B", type: "Reward allocation", amount: "+25 NIRA", age: "41 sec ago", status: "FINALIZED" },
  { id: "DEMO-TX-2A19", type: "Network transfer", amount: "84 NIRA", age: "56 sec ago", status: "FINALIZED" },
]
const validators = [
  { id: "NIRA-VAL-008", name: "Northstar Validator", commission: "5.0%", voting: "7.82%", status: "ACTIVE" },
  { id: "NIRA-VAL-021", name: "Orbit Infrastructure", commission: "4.5%", voting: "6.14%", status: "ACTIVE" },
  { id: "NIRA-VAL-003", name: "Kepler Nodes", commission: "5.0%", voting: "5.67%", status: "ACTIVE" },
]
const validatorEvents = [
  { validator: "NIRA-VAL-008", event: "Consensus participation updated", result: "RECORDED", age: "16 sec ago" },
  { validator: "NIRA-VAL-021", event: "Delegation set snapshot", result: "RECORDED", age: "31 sec ago" },
  { validator: "NIRA-VAL-003", event: "Commission state unchanged", result: "CONFIRMED", age: "48 sec ago" },
]
const operationRows = [
  ["18:40:04", "NODE", "Managed package activated · NIRA-MN-000184", "good"],
  ["18:40:27", "REWARDS", "Allocation recorded · +25 NIRA", "cyan"],
  ["18:41:03", "REWARDS", "Demo reward approval completed", "good"],
  ["18:41:40", "WITHDRAWAL", "Request submitted · DEMO-WDR-00128", "amber"],
  ["18:42:01", "WITHDRAWAL", "Reference confirmed · DEMO-TX-00128", "good"],
]
const rewardRows = [
  { id: "DEMO-RWD-0428", kind: "Daily allocation", amount: 25, date: "May 28, 2026", status: "CREDITED" },
  { id: "DEMO-RWD-0427", kind: "Daily allocation", amount: 25, date: "May 27, 2026", status: "CREDITED" },
  { id: "DEMO-RWD-0426", kind: "Reward cycle", amount: 175, date: "May 26, 2026", status: "PENDING" },
  { id: "DEMO-RWD-0425", kind: "Daily allocation", amount: 25, date: "May 25, 2026", status: "CREDITED" },
]
const logRows = [
  ["18:42:08", "SYSTEM", "Demo session initialized", "good"],
  ["18:42:09", "WALLET", "Connected wallet loaded", "cyan"],
  ["18:42:10", "NODE", "Managed ownership package loaded", "good"],
  ["18:42:11", "REWARDS", "Internal ledger synchronized · 2,450 NIRA", "amber"],
  ["18:42:12", "NETWORK", "Simulated network feed connected", "cyan"],
]
const groups = [
  { title: "OVERVIEW", links: [{ label: "Command Center", href: "/dashboard", icon: Grid2X2 }] },
  { title: "NODE OPERATIONS", links: [
    { label: "My Node", href: "/dashboard/nodes", icon: Layers3 },
    { label: "Node Status", href: "/dashboard/nodes/status", icon: Radio },
    { label: "Rewards", href: "/dashboard/rewards", icon: Coins },
    { label: "Withdrawals", href: "/dashboard/withdrawals", icon: ArrowDownToLine },
  ] },
  { title: "NETWORK", links: [
    { label: "Network Monitor", href: "/dashboard/network", icon: Network },
    { label: "Block Explorer", href: "/dashboard/network/blocks", icon: Globe2 },
    { label: "Validators", href: "/dashboard/network/validators", icon: ShieldCheck },
  ] },
  { title: "ACCOUNT", links: [
    { label: "Activity Logs", href: "/dashboard/activity", icon: Terminal },
    { label: "Notifications", href: "/dashboard/notifications", icon: Bell },
    { label: "Wallet Settings", href: "/dashboard/settings", icon: Settings2 },
  ] },
]
const shorten = (value: string) => `${value.slice(0, 6)}…${value.slice(-4)}`
const money = (value: number) => new Intl.NumberFormat("en-US").format(value)

function CookieWallet() {
  const [wallet, setWallet] = useState(walletFallback)
  useEffect(() => setWallet(getDemoWallet() || walletFallback), [])
  return <span className="ops-mono">{shorten(wallet)}</span>
}

function Pill({ children, tone = "green" }: { children: ReactNode; tone?: "green" | "cyan" | "amber" | "red" | "muted" }) {
  return <span className={`ops-pill ${tone}`}><i />{children}</span>
}

function Panel({ title, meta, action, children, className = "" }: { title: string; meta?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`ops-panel ${className}`}><div className="ops-panel-head"><div><h2>{title}</h2>{meta && <p>{meta}</p>}</div>{action}</div>{children}</section>
}

function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: ReactNode }) {
  return <div className="ops-page-title"><div><div className="ops-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>
}

function DemoTag() { return <span className="ops-demo-tag"><i /> DEMO DATA</span> }

function MetricStrip({ items }: { items: { label: string; value: string; note?: string; tone?: string }[] }) {
  return <div className="ops-metric-strip">{items.map((item) => <div className="ops-metric" key={item.label}><span>{item.label}</span><strong className={item.tone || ""}>{item.value}</strong>{item.note && <small>{item.note}</small>}</div>)}</div>
}

function DataTable({ headers, children }: { headers: string[]; children: ReactNode }) {
  return <div className="ops-table-wrap"><table className="ops-table"><thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead><tbody>{children}</tbody></table></div>
}

function ProgressBars() {
  const values = [34, 48, 39, 61, 52, 72, 58, 76, 63, 88, 71, 82, 66, 91, 72, 84, 64, 79, 95, 77, 88, 69, 84, 96]
  return <div className="ops-bars" aria-label="Simulated block time progression chart">{values.map((height, index) => <span key={index} style={{ height: `${height}%` }} title={`Demo interval ${index + 1}`} />)}</div>
}

function RewardBars() {
  const heights = [32, 41, 38, 53, 48, 67, 59, 72, 66, 81, 76, 93]
  return <div className="ops-reward-chart"><div className="ops-chart-y"><span>2,500</span><span>1,250</span><span>0</span></div><div className="ops-chart-area"><div className="ops-chart-grid"><i /><i /><i /></div><div className="ops-reward-bars">{heights.map((height, index) => <span key={index} style={{ height: `${height}%` }}><i /></span>)}</div><div className="ops-chart-labels"><span>JUN 01</span><span>JUN 07</span><span>JUN 14</span><span>JUN 21</span><span>JUN 28</span></div></div></div>
}

function TerminalLog({ entries = logRows }: { entries?: (string | "good" | "cyan" | "amber")[][] }) {
  return <div className="ops-terminal" aria-label="Demo system event log">{entries.map((entry, index) => <div className="ops-log-row" key={`${entry[0]}-${index}`}><time>{entry[0]}</time><strong className={`log-${entry[3]}`}>{entry[1]}</strong><span>{entry[2]}</span></div>)}</div>
}

function Overview({ wallet }: { wallet: string }) {
  return <>
    <PageTitle eyebrow="OVERVIEW / NODE OWNER" title="Command Center" description="Managed node ownership and simulated network activity at a glance." action={<DemoTag />} />
    <div className="ops-network-strip"><div className="ops-network-state"><Pill>NETWORK HEALTHY</Pill><span>Demo feed · no live RPC connection</span></div><div className="ops-network-stat"><span>LATEST BLOCK</span><strong className="ops-mono">18,504,281</strong></div><div className="ops-network-stat"><span>AVG BLOCK TIME</span><strong>5.2 <small>SEC</small></strong></div><div className="ops-network-stat"><span>TRANSACTIONS</span><strong>8.42M</strong></div><div className="ops-network-stat"><span>ACTIVE VALIDATORS</span><strong>42</strong></div></div>
    <div className="ops-inline-notice"><ShieldCheck size={15} /><span>Demo Environment — Wallet ownership and reward data are simulated for testing.</span><b>SIMULATED STATISTICS</b></div>
    <div className="ops-overview-grid">
      <Panel className="ops-node-panel" title="MY NODE" meta="MANAGED OWNERSHIP PACKAGE" action={<Pill>OWNERSHIP ACTIVE</Pill>}>
        <div className="ops-node-id-row"><div className="ops-node-mark"><Blocks size={21} /></div><div><span>NODE IDENTIFIER</span><strong className="ops-mono">{node.id}</strong></div><div className="ops-node-package"><span>PACKAGE</span><strong>MASTER NODE</strong></div></div>
        <div className="ops-node-state"><span className="ops-pulse" /><strong>ACTIVE</strong><small>PACKAGE STATUS</small><span className="ops-node-line" /><span className="ops-mono ops-small">{node.activated}</span><small>ACTIVATED</small></div>
        <div className="ops-node-facts"><div><span>CONNECTED WALLET</span><strong className="ops-mono">{shorten(wallet)}</strong></div><div><span>REWARD CYCLE</span><strong>{node.cycle}</strong></div><div><span>ACCUMULATED REWARDS</span><strong>2,450 <i>NIRA</i></strong></div></div>
        <Link className="ops-text-link" href="/dashboard/nodes">OPEN NODE RECORD <ArrowRight size={14} /></Link>
      </Panel>
      <Panel title="REWARD INTELLIGENCE" meta="INTERNAL LEDGER · NIRA ONLY" action={<Link className="ops-link-quiet" href="/dashboard/rewards">DETAILS <ArrowRight size={13} /></Link>}>
        <div className="ops-reward-total"><span>TOTAL REWARDS</span><strong>2,450 <i>NIRA</i></strong><small>Illustrative internal reward balance</small></div>
        <div className="ops-reward-split"><div><span>AVAILABLE</span><strong>1,850 <i>NIRA</i></strong></div><div><span>PENDING</span><strong className="ops-amber">100 <i>NIRA</i></strong></div><div><span>WITHDRAWN</span><strong>500 <i>NIRA</i></strong></div></div>
        <RewardBars /><div className="ops-chart-foot"><span>DAILY REWARD ACCRUAL · DEMO</span><span>LAST 30 DAYS</span></div>
      </Panel>
    </div>
    <div className="ops-lower-grid">
      <Panel title="NETWORK ACTIVITY MONITOR" meta="SIMULATED BLOCK INTERVALS · NOT NODE PERFORMANCE" action={<Link className="ops-link-quiet" href="/dashboard/network">NETWORK MONITOR <ArrowRight size={13} /></Link>}>
        <div className="ops-chart-summary"><div><span>BLOCK TIME</span><strong>5.2 sec <i>AVG</i></strong></div><div><span>NETWORK UPTIME</span><strong>99.98% <i>DEMO</i></strong></div><div><span>LAST BLOCK</span><strong className="ops-mono">18,504,281</strong></div></div>
        <ProgressBars /><div className="ops-chart-foot"><span>BLOCK INTERVAL PROGRESSION</span><span>24 INTERVALS</span></div>
      </Panel>
      <Panel title="SYSTEM EVENT LOG" meta="SIMULATED ACCOUNT EVENTS" action={<Link className="ops-link-quiet" href="/dashboard/activity">ALL LOGS <ArrowRight size={13} /></Link>}>
        <TerminalLog />
      </Panel>
    </div>
    <div className="ops-lower-grid">
      <Panel title="LATEST BLOCKS" meta="NETWORK-WIDE · DEMO DATA" action={<Link className="ops-link-quiet" href="/dashboard/network/blocks">EXPLORER <ArrowRight size={13} /></Link>}>
        <DataTable headers={["HEIGHT", "BLOCK ID", "TXNS", "AGE"]}>{blockRows.slice(0, 3).map((row) => <tr key={row.height}><td className="ops-mono">#{row.height}</td><td className="ops-mono ops-cyan">{row.hash}</td><td>{row.tx}</td><td>{row.age}</td></tr>)}</DataTable>
        <p className="ops-table-disclaimer">Network-wide simulated blocks; not produced by your managed node package.</p>
      </Panel>
      <Panel title="RECENT TRANSACTIONS" meta="SIMULATED NETWORK FEED" action={<span className="ops-live"><i /> FEED ACTIVE</span>}>
        <DataTable headers={["REFERENCE", "OPERATION", "AMOUNT", "STATUS"]}>{txRows.slice(0, 3).map((row) => <tr key={row.id}><td className="ops-mono ops-cyan">{row.id}</td><td>{row.type}</td><td className="ops-mono">{row.amount}</td><td><Pill>{row.status}</Pill></td></tr>)}</DataTable>
      </Panel>
    </div>
    <div className="ops-lower-grid">
      <Panel title="RECENT VALIDATOR ACTIVITY" meta="NETWORK-WIDE SAMPLE · DEMO DATA" action={<Link className="ops-link-quiet" href="/dashboard/network/validators">VALIDATORS <ArrowRight size={13} /></Link>}>
        <DataTable headers={["VALIDATOR", "EVENT", "AGE", "RESULT"]}>{validatorEvents.map((event) => <tr key={event.validator}><td className="ops-mono ops-cyan">{event.validator}</td><td>{event.event}</td><td>{event.age}</td><td><Pill>{event.result}</Pill></td></tr>)}</DataTable>
        <p className="ops-table-disclaimer">Sample network validator activity; not activity performed by your managed node package.</p>
      </Panel>
      <Panel title="RECENT OPERATIONS" meta="SIMULATED ACCOUNT EVENTS" action={<Link className="ops-link-quiet" href="/dashboard/activity">ACTIVITY LOG <ArrowRight size={13} /></Link>}><TerminalLog entries={operationRows} /></Panel>
    </div>
  </>
}

function NodePage({ wallet, statusOnly = false }: { wallet: string; statusOnly?: boolean }) {
  return <>
    <PageTitle eyebrow="NODE OPERATIONS / OWNERSHIP" title={statusOnly ? "Node Status" : "My Node"} description="Ownership package record and reward eligibility. Not an individually hosted validator server." action={<DemoTag />} />
    <div className="ops-inline-notice"><ShieldCheck size={15} /><span>This is a managed node ownership package. Individual server hosting and validator runtime are not assigned to each package owner.</span></div>
    <Panel title="OWNERSHIP RECORD" meta="DEMO REFERENCE · SIMULATED ACCOUNT DATA" action={<Pill>ACTIVE</Pill>}>
      <div className="ops-record-grid"><div className="ops-record-lead"><span className="ops-node-mark"><Blocks size={23} /></span><div><span>NODE ID</span><strong className="ops-mono">{node.id}</strong><small>{node.package}</small></div></div>
        <Record label="PACKAGE TYPE" value="Master Node" /><Record label="OWNERSHIP STATUS" value="ACTIVE" tone="green" /><Record label="CONNECTED WALLET" value={shorten(wallet)} mono /><Record label="PURCHASE REFERENCE" value={node.reference} mono /><Record label="ACTIVATION DATE" value={node.activated} /><Record label="REWARD CYCLE" value={node.cycle} /><Record label="ACCUMULATED REWARDS" value="2,450 NIRA" />
      </div>
    </Panel>
    <div className="ops-two-col">
      <Panel title="NODE LIFECYCLE" meta="OWNERSHIP PACKAGE STATUS FLOW">
        <div className="ops-timeline">{[{ name: "PURCHASED", date: "Jan 16, 2026", state: "complete" }, { name: "VERIFIED", date: "Jan 17, 2026", state: "complete" }, { name: "ACTIVATED", date: "Jan 18, 2026", state: "complete" }, { name: "REWARD ELIGIBLE", date: "Jan 19, 2026", state: "complete" }].map((item, index) => <div className="ops-timeline-item" key={item.name}><span className="ops-timeline-mark"><Check size={13} /></span><div><strong>{item.name}</strong><small>{item.date}</small></div>{index < 3 && <i className="ops-timeline-connector" />}</div>)}</div>
      </Panel>
      <Panel title="PACKAGE STATUS" meta="SIMULATED OWNERSHIP INDICATORS"><div className="ops-status-lines"><div><span>OWNERSHIP</span><Pill>ACTIVE</Pill></div><div><span>REWARD ELIGIBILITY</span><Pill>ELIGIBLE</Pill></div><div><span>REWARD CYCLE</span><strong>Daily allocation</strong></div><div><span>INTERNAL LEDGER</span><strong className="ops-mono">SYNCED · DEMO</strong></div></div><p className="ops-table-disclaimer">No server CPU, memory, signing status, or individual block production is measured for this package.</p></Panel>
    </div>
  </>
}
function Record({ label, value, mono = false, tone }: { label: string; value: string; mono?: boolean; tone?: string }) { return <div className="ops-record"><span>{label}</span><strong className={`${mono ? "ops-mono" : ""} ${tone ? `ops-${tone}` : ""}`}>{value}</strong></div> }

function NetworkPage({ mode }: { mode: "monitor" | "blocks" | "validators" }) {
  const title = mode === "blocks" ? "Block Explorer" : mode === "validators" ? "Validators" : "Network Monitor"
  return <>
    <PageTitle eyebrow="NETWORK / SIMULATED FEED" title={title} description="Network-wide demo telemetry. Activity shown here is not generated by your managed node package." action={<DemoTag />} />
    <div className="ops-network-strip"><div className="ops-network-state"><Pill>NETWORK HEALTHY</Pill><span>Simulated feed · no live chain RPC</span></div><div className="ops-network-stat"><span>BLOCK HEIGHT</span><strong className="ops-mono">18,504,281</strong></div><div className="ops-network-stat"><span>AVG BLOCK TIME</span><strong>5.2 <small>SEC</small></strong></div><div className="ops-network-stat"><span>TRANSACTIONS</span><strong>8.42M</strong></div><div className="ops-network-stat"><span>ACTIVE VALIDATORS</span><strong>42</strong></div></div>
    {mode === "monitor" && <div className="ops-two-col"><Panel title="BLOCK HEIGHT PROGRESSION" meta="SIMULATED INTERVALS · LAST 24 BLOCKS"><ProgressBars /><div className="ops-chart-foot"><span>BLOCK INTERVALS</span><span>DEMO DATA</span></div></Panel><Panel title="NETWORK STATUS" meta="SIMULATED HEALTH SNAPSHOT"><div className="ops-status-lines"><div><span>NETWORK STATUS</span><Pill>HEALTHY</Pill></div><div><span>AVERAGE BLOCK TIME</span><strong>5.2 seconds</strong></div><div><span>NETWORK UPTIME</span><strong className="ops-green">99.98% · simulated</strong></div><div><span>LAST UPDATED</span><strong className="ops-mono">12 sec ago</strong></div></div></Panel></div>}
    {(mode === "monitor" || mode === "blocks") && <Panel title="RECENT BLOCKS" meta="SIMULATED BLOCK RECORDS · NOT PERSONAL NODE PRODUCTION"><DataTable headers={["HEIGHT", "BLOCK REFERENCE", "TRANSACTIONS", "AGE", "PROPOSER", "STATUS"]}>{blockRows.map((row) => <tr key={row.height}><td className="ops-mono">#{row.height}</td><td className="ops-mono ops-cyan">{row.hash}</td><td>{row.tx}</td><td>{row.age}</td><td className="ops-mono">{row.proposer}</td><td><Pill>FINALIZED</Pill></td></tr>)}</DataTable></Panel>}
    {(mode === "monitor" || mode === "validators") && <Panel title="VALIDATOR ACTIVITY" meta="NETWORK VALIDATOR SAMPLE · DEMO DATA"><DataTable headers={["VALIDATOR", "OPERATOR", "COMMISSION", "VOTING POWER", "STATUS"]}>{validators.map((validator) => <tr key={validator.id}><td className="ops-mono ops-cyan">{validator.id}</td><td>{validator.name}</td><td>{validator.commission}</td><td className="ops-mono">{validator.voting}</td><td><Pill>{validator.status}</Pill></td></tr>)}</DataTable><p className="ops-table-disclaimer">This list is illustrative. Your managed node package is not represented as a validator operator.</p></Panel>}
    {(mode === "monitor" || mode === "blocks") && <Panel title="RECENT NETWORK TRANSACTIONS" meta="SIMULATED REFERENCES · NO ON-CHAIN TRANSACTIONS"><DataTable headers={["REFERENCE", "TYPE", "AMOUNT", "AGE", "STATUS"]}>{txRows.map((row) => <tr key={row.id}><td className="ops-mono ops-cyan">{row.id}</td><td>{row.type}</td><td className="ops-mono">{row.amount}</td><td>{row.age}</td><td><Pill>{row.status}</Pill></td></tr>)}</DataTable></Panel>}
    {(mode === "monitor" || mode === "validators") && <Panel title="RECENT VALIDATOR ACTIVITY" meta="SIMULATED NETWORK-WIDE EVENTS · NOT NODE OWNER ACTIVITY"><DataTable headers={["VALIDATOR", "EVENT", "AGE", "RESULT"]}>{validatorEvents.map((event) => <tr key={event.validator}><td className="ops-mono ops-cyan">{event.validator}</td><td>{event.event}</td><td>{event.age}</td><td><Pill>{event.result}</Pill></td></tr>)}</DataTable></Panel>}
  </>
}

function RewardsPage() {
  return <>
    <PageTitle eyebrow="NODE OPERATIONS / INTERNAL LEDGER" title="Rewards" description="Simulated reward allocations recorded to the internal account ledger. NIRA is the only reward currency." action={<DemoTag />} />
    <div className="ops-inline-notice"><Coins size={15} /><span>Internal reward balance is separate from any actual on-chain wallet balance. No live chain or treasury is connected.</span></div>
    <MetricStrip items={[{ label: "TOTAL REWARDS", value: "2,450 NIRA" }, { label: "AVAILABLE", value: "1,850 NIRA", tone: "ops-green" }, { label: "PENDING", value: "100 NIRA", tone: "ops-amber" }, { label: "WITHDRAWN", value: "500 NIRA" }]} />
    <Panel title="REWARD HISTORY" meta="DAILY INTERNAL ALLOCATIONS · DEMO DATA" action={<span className="ops-period">LAST 30 DAYS <ChevronDown size={13} /></span>}><RewardBars /><div className="ops-chart-foot"><span>DAILY ACCRUAL · NIRA</span><span>SIMULATED HISTORY</span></div></Panel>
    <Panel title="REWARD DETAILS" meta="ACCOUNT-LEVEL REWARD LEDGER"><DataTable headers={["REFERENCE", "REWARD TYPE", "AMOUNT", "RECORDED", "STATUS"]}>{rewardRows.map((row) => <tr key={row.id}><td className="ops-mono ops-cyan">{row.id}</td><td>{row.kind}</td><td className="ops-mono">{money(row.amount)} NIRA</td><td>{row.date}</td><td><Pill tone={row.status === "PENDING" ? "amber" : "green"}>{row.status}</Pill></td></tr>)}</DataTable><p className="ops-table-disclaimer">All references and amounts above are simulated demo records; they do not represent blockchain transactions.</p></Panel>
  </>
}

const initialWithdrawalRows: DemoWithdrawal[] = [
  { id: "DEMO-WDR-00128", amount: 250, destination: "0x8f2a…5c91", createdAt: "May 21, 2026", status: "SIMULATED · CONFIRMED", reference: "DEMO-TX-00128" },
  { id: "DEMO-WDR-00112", amount: 250, destination: "0x8f2a…5c91", createdAt: "Apr 08, 2026", status: "SIMULATED · CONFIRMED", reference: "DEMO-TX-00112" },
]

function WithdrawalsPage({ toast }: { toast: (message: string) => void }) {
  const [amount, setAmount] = useState("")
  const [destination, setDestination] = useState("")
  const [error, setError] = useState("")
  const [requests, setRequests] = useState<DemoWithdrawal[]>(initialWithdrawalRows)
  const [busy, setBusy] = useState(false)
  useEffect(() => setRequests([...initialWithdrawalRows, ...readDemoWithdrawals()]), [])
  const available = Math.max(0, 1850 - requests.filter((request) => request.status !== "SIMULATED · REJECTED").reduce((total, request) => total + request.amount, 0) + 500)

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError("")
    const value = Number(amount)
    if (!Number.isFinite(value) || value <= 0 || value > available) { setError(`Enter an amount greater than 0 and no more than ${money(available)} NIRA.`); return }
    if (!/^0x[a-fA-F0-9]{40}$/.test(destination.trim())) { setError("Enter a valid 42-character EVM destination wallet."); return }
    setBusy(true)
    try {
      const item = createDemoWithdrawal({ amount: value, destination: destination.trim() })
      setRequests((current) => [item, ...current])
      setAmount(""); setDestination("")
      toast("Demo withdrawal request submitted. No transaction was broadcast.")
      window.setTimeout(() => {
        const completed = completeDemoWithdrawal(item.id)
        setRequests((current) => current.map((request) => request.id === item.id ? completed : request))
      }, 2800)
    } catch { setError("Could not record the demo request. Please try again.") }
    finally { setBusy(false) }
  }

  return <>
    <PageTitle eyebrow="NODE OPERATIONS / INTERNAL LEDGER" title="Withdrawals" description="Submit a simulated request and inspect its demo processing state. No blockchain transfer will be made." action={<DemoTag />} />
    <div className="ops-inline-notice"><ShieldCheck size={15} /><span>Demo requests are stored in this browser session only. They never broadcast a transaction or change an on-chain balance.</span></div>
    <MetricStrip items={[{ label: "AVAILABLE NIRA", value: `${money(available)} NIRA`, tone: "ops-green" }, { label: "PENDING REQUESTS", value: `${requests.filter((request) => request.status === "SIMULATED · PROCESSING").length}` }, { label: "TOTAL WITHDRAWN", value: `${money(500 + requests.filter((request) => request.status === "SIMULATED · CONFIRMED" && !initialWithdrawalRows.some((seed) => seed.id === request.id)).reduce((total, request) => total + request.amount, 0))} NIRA` }, { label: "NETWORK FEE", value: "2.5 NIRA", tone: "ops-amber" }]} />
    <div className="ops-two-col ops-withdraw-grid"><Panel title="REQUEST WITHDRAWAL" meta="SIMULATED REQUEST · NIRA INTERNAL BALANCE"><form className="ops-withdraw-form" onSubmit={submit}>
      <label>WITHDRAWAL AMOUNT <small>AVAILABLE {money(available)} NIRA</small><div className="ops-input-wrap"><input inputMode="decimal" type="number" min="0.01" step="0.01" placeholder="0.00" value={amount} onChange={(event) => setAmount(event.target.value)} required /><span>NIRA</span></div></label>
      <label>DESTINATION WALLET<input className="ops-address-input" inputMode="text" autoComplete="off" placeholder="0x…" value={destination} onChange={(event) => setDestination(event.target.value)} required /></label>
      {error && <p className="ops-form-error" role="alert">{error}</p>}
      <div className="ops-form-total"><span>ESTIMATED DEMO FEE</span><strong>2.5 NIRA</strong></div>
      <button className="ops-button-primary" type="submit" disabled={busy}>{busy ? "SUBMITTING DEMO REQUEST…" : "SUBMIT DEMO REQUEST"}<ArrowRight size={15} /></button>
      <p className="ops-form-caption">Submitting will simulate a status transition. No wallet signature, RPC call, or transfer occurs.</p>
    </form></Panel><Panel title="REQUEST FLOW" meta="DEMO STATUS LIFECYCLE"><div className="ops-status-lines"><div><span>01 · REQUEST</span><strong>Validate internal balance</strong></div><div><span>02 · QUEUE</span><strong>Record demo request</strong></div><div><span>03 · STATUS</span><strong>Simulated processing</strong></div><div><span>04 · SETTLEMENT</span><strong className="ops-amber">No on-chain settlement</strong></div></div><div className="ops-callout"><CheckCircle2 size={16}/><span>Demo request references use a <code>DEMO-TX</code> label and are not transaction hashes.</span></div></Panel></div>
    <Panel title="WITHDRAWAL HISTORY" meta="SIMULATED REQUESTS AND REFERENCES"><DataTable headers={["REQUEST ID", "DESTINATION", "AMOUNT", "SUBMITTED", "REFERENCE", "STATUS"]}>{requests.map((request) => <tr key={request.id}><td className="ops-mono ops-cyan">{request.id}</td><td className="ops-mono">{request.destination}</td><td className="ops-mono">{money(request.amount)} NIRA</td><td>{request.createdAt}</td><td className="ops-mono">{request.reference}</td><td><Pill tone={request.status === "SIMULATED · PROCESSING" ? "amber" : "green"}>{request.status}</Pill></td></tr>)}</DataTable></Panel>
  </>
}

function ActivityPage() {
  const [query, setQuery] = useState("")
  const events = useMemo(() => logRows.filter((row) => row.join(" ").toLowerCase().includes(query.toLowerCase())), [query])
  return <><PageTitle eyebrow="ACCOUNT / OPERATIONS" title="Activity Logs" description="Chronological demo events for this wallet session and managed ownership package." action={<DemoTag />} /><Panel title="SESSION EVENT STREAM" meta="SIMULATED · LOCAL DEMO EVENTS" action={<label className="ops-search"><Search size={14}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Filter events" /></label>}><TerminalLog entries={events} /></Panel></>
}

function NotificationsPage({ toast }: { toast: (message: string) => void }) {
  const [read, setRead] = useState<number[]>([])
  const rows = ["Demo reward allocation of 25 NIRA recorded to the internal ledger.", "Network status remains healthy in the simulated feed.", "Demo withdrawal reference DEMO-WDR-00128 marked confirmed.", "Master Node ownership package activated for this demo account."]
  return <><PageTitle eyebrow="ACCOUNT / UPDATES" title="Notifications" description="Notifications about demo rewards, network feed, and account activity." action={<button className="ops-button-quiet" onClick={() => { setRead(rows.map((_, index) => index)); toast("Demo notifications marked as read.") }}>MARK ALL READ</button>} /><Panel title="INBOX" meta={`${rows.length - read.length} UNREAD · DEMO DATA`}>{rows.map((row, index) => <div className={`ops-notification ${read.includes(index) ? "read" : ""}`} key={row}><span className="ops-notification-mark"><Bell size={15}/></span><div><strong>{row}</strong><small>DEMO EVENT · {index + 1}H AGO</small></div><button className="ops-icon-button" onClick={() => setRead((current) => current.includes(index) ? current : [...current, index])} aria-label={`Mark notification ${index + 1} as read`}><Check size={15}/></button></div>)}</Panel></>
}

function WalletSettings({ wallet, onDisconnect }: { wallet: string; onDisconnect: () => void }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(wallet); setCopied(true); window.setTimeout(() => setCopied(false), 1200) } catch { setCopied(false) } }
  return <><PageTitle eyebrow="ACCOUNT / WALLET" title="Wallet Settings" description="Review the wallet connected to this demo session. It is not a verified ownership credential." action={<DemoTag />} /><Panel title="CONNECTED WALLET" meta="PUBLIC WALLET ADDRESS · DEMO SESSION" action={<Pill>SESSION ACTIVE</Pill>}><div className="ops-wallet-settings"><div><span>WALLET ADDRESS</span><strong className="ops-mono">{wallet}</strong></div><div><span>ACCESS TYPE</span><strong>Temporary demo session</strong></div><div><span>OWNERSHIP VERIFICATION</span><strong className="ops-amber">Not performed</strong></div><div><span>NETWORK</span><strong>DEMO NETWORK</strong></div></div><div className="ops-wallet-actions"><button className="ops-button-quiet" onClick={copy}><Copy size={14}/>{copied ? "COPIED" : "COPY ADDRESS"}</button><button className="ops-button-danger" onClick={onDisconnect}><LogOut size={14}/>DISCONNECT DEMO SESSION</button></div></Panel></>
}

export function OperationsConsole() {
  const pathname = usePathname()
  const router = useRouter()
  const [wallet, setWallet] = useState(walletFallback)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  useEffect(() => setWallet(getDemoWallet() || walletFallback), [])
  useEffect(() => {
    if (!toastMessage) return
    const timer = window.setTimeout(() => setToastMessage(""), 3600)
    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const disconnect = async () => {
    await fetch("/api/demo/session", { method: "DELETE", credentials: "include" }).catch(() => undefined)
    router.replace("/activate")
    router.refresh()
  }
  const isActive = (href: string) => pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`))
  const mode = pathname.endsWith("/validators") ? "validators" : pathname.endsWith("/blocks") ? "blocks" : "monitor"

  let content: ReactNode
  if (pathname === "/dashboard" || pathname === "/dashboard/") content = <Overview wallet={wallet} />
  else if (pathname === "/dashboard/nodes" || pathname === "/dashboard/nodes/") content = <NodePage wallet={wallet} />
  else if (pathname.startsWith("/dashboard/nodes/status")) content = <NodePage wallet={wallet} statusOnly />
  else if (pathname.startsWith("/dashboard/network")) content = <NetworkPage mode={mode} />
  else if (pathname.startsWith("/dashboard/rewards")) content = <RewardsPage />
  else if (pathname.startsWith("/dashboard/withdrawals")) content = <WithdrawalsPage toast={setToastMessage} />
  else if (pathname.startsWith("/dashboard/activity")) content = <ActivityPage />
  else if (pathname.startsWith("/dashboard/notifications")) content = <NotificationsPage toast={setToastMessage} />
  else if (pathname.startsWith("/dashboard/settings")) content = <WalletSettings wallet={wallet} onDisconnect={disconnect} />
  else content = <Overview wallet={wallet} />

  return <div className="ops-app">
    {mobileOpen && <button className="ops-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <aside className={`ops-sidebar ${mobileOpen ? "is-open" : ""}`}>
      <Link className="ops-brand" href="/dashboard"><span className="ops-brand-mark">N</span><span>NIRA <b>CHAIN</b></span></Link>
      <div className="ops-network-chip"><i /><span>DEMO NETWORK</span><ChevronDown size={13}/></div>
      <nav aria-label="Portal navigation">{groups.map((group) => <div className="ops-nav-group" key={group.title}><div className="ops-nav-label">{group.title}</div>{group.links.map(({ label, href, icon: Icon }) => <Link className={`ops-nav-link ${isActive(href) ? "active" : ""}`} href={href} onClick={() => setMobileOpen(false)} key={href}><Icon size={16} strokeWidth={1.8}/><span>{label}</span>{isActive(href) && <i />}</Link>)}</div>)}</nav>
      <div className="ops-sidebar-bottom"><div className="ops-support-row"><CircleHelp size={15}/><span>Demo support</span><ArrowUpRight size={13}/></div><button className="ops-signout" onClick={disconnect}><LogOut size={15}/><span>Exit demo session</span></button><div className="ops-sidebar-foot"><span className="ops-sidebar-avatar">N</span><div><strong>Demo account</strong><small>MASTER NODE OWNER</small></div><span className="ops-sidebar-live" /></div></div>
    </aside>
    <div className="ops-main-column">
      <header className="ops-topbar"><div className="ops-top-left"><button className="ops-icon-button ops-mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={18}/></button><span className="ops-breadcrumb">NIRA PORTAL <i>/</i> <b>{groups.flatMap((group) => group.links).find((link) => isActive(link.href))?.label || "COMMAND CENTER"}</b></span></div><div className="ops-top-actions"><span className="ops-top-demo"><i/> DEMO MODE</span><span className="ops-health"><i/> HEALTHY</span><span className="ops-top-divider"/><span className="ops-top-wallet"><Wallet size={14}/><span className="ops-wallet-connected">CONNECTED</span><CookieWallet /></span><Link className="ops-icon-button ops-notif-top" href="/dashboard/notifications" aria-label="Notifications"><Bell size={16}/><i /></Link><div className="ops-profile-wrap"><button className="ops-profile-button" onClick={() => setProfileOpen((current) => !current)} aria-expanded={profileOpen}><span className="ops-profile-avatar">N</span><ChevronDown size={13}/></button>{profileOpen && <div className="ops-profile-menu"><Link href="/dashboard/settings" onClick={() => setProfileOpen(false)}>Wallet settings</Link><button onClick={disconnect}>Exit demo session</button></div>}</div></div></header>
      <main className="ops-main">{content}<footer className="ops-footer"><span>NIRA CHAIN · VALIDATOR OPERATIONS CONSOLE</span><span><i/> DEMO ENVIRONMENT · ALL FIGURES SIMULATED</span></footer></main>
      {toastMessage && <div className="ops-toast" role="status"><CheckCircle2 size={16}/>{toastMessage}</div>}
    </div>
  </div>
}
