'use client'

import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, Search, SearchX } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { TransactionAmount } from '@/components/dashboard/transaction-amount'
import { usePortal } from '@/components/providers/portal-provider'
import { Panel, PanelHeader } from '@/components/shared/panel'
import { TransactionStatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDateTime } from '@/lib/format'
import { TRANSACTION_TYPE_LABELS } from '@/lib/labels'
import type { TransactionStatus, TransactionType } from '@/lib/types'

type TypeFilter = 'all' | TransactionType
type StatusFilter = 'all' | TransactionStatus

const PAGE_SIZE = 8

const TYPE_FILTER_ITEMS: Record<TypeFilter, string> = {
  all: 'All types',
  node_purchase: 'Node Purchase',
  daily_reward: 'Daily Reward',
  reward_distribution: 'Reward Distribution',
  reward_withdrawal: 'Reward Withdrawal',
}

const STATUS_FILTER_ITEMS: Record<StatusFilter, string> = {
  all: 'All statuses',
  completed: 'Completed',
  pending: 'Pending',
  failed: 'Failed',
}

export function TransactionsView() {
  const { portalData } = usePortal()
  const [searchId, setSearchId] = useState('')
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [page, setPage] = useState(1)

  const transactions = portalData?.transactions ?? []

  const filtered = useMemo(() => {
    const query = searchId.trim().toLowerCase()
    return transactions.filter((transaction) => {
      if (query && !transaction.id.toLowerCase().includes(query)) return false
      if (typeFilter !== 'all' && transaction.type !== typeFilter) return false
      if (statusFilter !== 'all' && transaction.status !== statusFilter) return false
      const day = transaction.timestamp.slice(0, 10)
      if (dateFrom && day < dateFrom) return false
      if (dateTo && day > dateTo) return false
      return true
    })
  }, [transactions, searchId, typeFilter, statusFilter, dateFrom, dateTo])

  if (!portalData) return null

  const hasFilters =
    searchId.trim().length > 0 ||
    typeFilter !== 'all' ||
    statusFilter !== 'all' ||
    dateFrom.length > 0 ||
    dateTo.length > 0
  const invalidRange = Boolean(dateFrom && dateTo && dateFrom > dateTo)

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const startIndex = (safePage - 1) * PAGE_SIZE
  const pageItems = filtered.slice(startIndex, startIndex + PAGE_SIZE)
  const endIndex = startIndex + pageItems.length

  function resetFilters() {
    setSearchId('')
    setTypeFilter('all')
    setStatusFilter('all')
    setDateFrom('')
    setDateTo('')
    setPage(1)
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      <PageHeader
        eyebrow="Ledger"
        title="Transactions"
        description="Every node purchase, reward credit and withdrawal recorded on this demo account, newest first."
      />

      <Panel aria-label="Transaction filters" className="p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)_minmax(0,0.85fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_auto] xl:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="filter-id" className="text-xs text-muted-foreground">
              Search by transaction ID
            </Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="filter-id"
                type="search"
                autoComplete="off"
                spellCheck={false}
                placeholder="TXN-7F3A9C21"
                value={searchId}
                onChange={(event) => {
                  setSearchId(event.target.value)
                  setPage(1)
                }}
                className="h-9 rounded-lg bg-card pr-3 pl-9 font-mono text-xs md:text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="filter-type" className="text-xs text-muted-foreground">
              Transaction type
            </Label>
            <Select
              items={TYPE_FILTER_ITEMS}
              value={typeFilter}
              onValueChange={(value) => {
                setTypeFilter((value ?? 'all') as TypeFilter)
                setPage(1)
              }}
            >
              <SelectTrigger id="filter-type" className="h-9 w-full rounded-lg bg-card text-[13px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TYPE_FILTER_ITEMS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="filter-status" className="text-xs text-muted-foreground">
              Status
            </Label>
            <Select
              items={STATUS_FILTER_ITEMS}
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter((value ?? 'all') as StatusFilter)
                setPage(1)
              }}
            >
              <SelectTrigger id="filter-status" className="h-9 w-full rounded-lg bg-card text-[13px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(STATUS_FILTER_ITEMS).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="filter-from" className="text-xs text-muted-foreground">
              From date
            </Label>
            <Input
              id="filter-from"
              type="date"
              value={dateFrom}
              max={dateTo || undefined}
              onChange={(event) => {
                setDateFrom(event.target.value)
                setPage(1)
              }}
              className="h-9 rounded-lg bg-card px-3 font-mono text-xs md:text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="filter-to" className="text-xs text-muted-foreground">
              To date
            </Label>
            <Input
              id="filter-to"
              type="date"
              value={dateTo}
              min={dateFrom || undefined}
              onChange={(event) => {
                setDateTo(event.target.value)
                setPage(1)
              }}
              className="h-9 rounded-lg bg-card px-3 font-mono text-xs md:text-xs"
            />
          </div>

          <div className="md:col-span-2 xl:col-span-1">
            <Button
              type="button"
              variant="ghost"
              onClick={resetFilters}
              disabled={!hasFilters}
              className="h-9 w-full gap-1.5 px-3 text-[13px] text-muted-foreground hover:text-foreground xl:w-auto"
            >
              <RotateCcw className="size-3.5" aria-hidden="true" />
              Reset filters
            </Button>
          </div>
        </div>

        {invalidRange ? (
          <p role="status" className="mt-3 text-xs leading-relaxed text-destructive">
            The start date is after the end date, so no transactions can match this range.
          </p>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Filter by ID, type, status or date range. Dates are evaluated in UTC.
          </p>
        )}
      </Panel>

      <Panel aria-labelledby="transaction-history-title">
        <PanelHeader
          title="Transaction history"
          titleId="transaction-history-title"
          description={
            hasFilters
              ? `${filtered.length} of ${transactions.length} transactions match your filters.`
              : `${transactions.length} transactions recorded on this demo account.`
          }
        />

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
            <SearchX className="size-6 text-muted-foreground" aria-hidden="true" />
            <p className="text-[13.5px] font-medium text-foreground">
              No transactions match these filters
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
              Check the transaction ID or widen the date range, type and status filters to see more
              of your history.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-1.5"
              onClick={resetFilters}
            >
              Clear filters
            </Button>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[940px] text-left text-[13px]">
                <caption className="sr-only">Transaction history</caption>
                <thead>
                  <tr className="border-b border-border text-[11px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                    <th scope="col" className="px-4 py-3 font-medium sm:pl-5">
                      Transaction ID
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Date &amp; time
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Type
                    </th>
                    <th scope="col" className="px-4 py-3 font-medium">
                      Description
                    </th>
                    <th scope="col" className="px-4 py-3 text-right font-medium">
                      Amount
                    </th>
                    <th scope="col" className="px-4 py-3 pr-5 text-right font-medium">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {pageItems.map((transaction) => (
                    <tr key={transaction.id} className="transition-colors hover:bg-background/60">
                      <td className="px-4 py-3.5 pl-5 font-mono text-xs whitespace-nowrap text-foreground">
                        {transaction.id}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs whitespace-nowrap text-muted-foreground">
                        {formatDateTime(transaction.timestamp)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-foreground">
                        {TRANSACTION_TYPE_LABELS[transaction.type]}
                      </td>
                      <td className="max-w-[300px] px-4 py-3.5 text-[12.5px] leading-relaxed text-muted-foreground">
                        {transaction.description}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <TransactionAmount transaction={transaction} />
                      </td>
                      <td className="px-4 py-3.5 pr-5 text-right">
                        <TransactionStatusBadge status={transaction.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <ul className="divide-y divide-border md:hidden">
              {pageItems.map((transaction) => (
                <li key={transaction.id} className="px-4 py-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-foreground">
                        {TRANSACTION_TYPE_LABELS[transaction.type]}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {transaction.description}
                      </p>
                    </div>
                    <TransactionAmount transaction={transaction} className="shrink-0" />
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <p className="font-mono text-[11px] text-foreground">{transaction.id}</p>
                    <TransactionStatusBadge status={transaction.status} />
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-muted-foreground">
                    {formatDateTime(transaction.timestamp)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-5">
              <p className="text-[11px] text-muted-foreground">
                Showing{' '}
                <span className="font-mono text-foreground">
                  {startIndex + 1}–{endIndex}
                </span>{' '}
                of <span className="font-mono text-foreground">{filtered.length}</span> transactions
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1"
                  onClick={() => setPage(safePage - 1)}
                  disabled={safePage <= 1}
                >
                  <ChevronLeft className="size-3.5" aria-hidden="true" />
                  Previous
                </Button>
                <span className="px-2 font-mono text-[11px] text-muted-foreground">
                  Page {safePage} / {pageCount}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1"
                  onClick={() => setPage(safePage + 1)}
                  disabled={safePage >= pageCount}
                >
                  Next
                  <ChevronRight className="size-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </>
        )}
      </Panel>
    </div>
  )
}
