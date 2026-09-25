'use client'

import { useState, useTransition } from 'react'
import { StatusBadge } from '@/components/ui/status-badge'
import { updateLeadStatus } from '@/app/(dashboard)/dashboard/leads/actions'
import type { Lead } from '@/db/schema'
import { OFFER } from '@/lib/commerce/offer'

const STATUSES = ['new', 'contacted', 'won', 'lost'] as const

export function LeadsTable({ initialLeads }: { initialLeads: Lead[] }) {
  const [leads, setLeads] = useState(initialLeads)
  const [, startTransition] = useTransition()

  function setStatus(id: string, status: (typeof STATUSES)[number]) {
    // Optimistic local update; server action revalidates the page data.
    setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)))
    startTransition(async () => {
      const result = await updateLeadStatus({ id, status })
      if (!result.success) {
        setLeads(initialLeads)
      }
    })
  }

  if (leads.length === 0) {
    return (
      <div className="border rounded-lg p-10 text-center text-sm text-muted-foreground">
        No leads yet. They&apos;ll appear here the moment someone submits the{' '}
        <span className="font-medium text-foreground">/redesign</span> or{' '}
        <span className="font-medium text-foreground">/contact</span> form.
      </div>
    )
  }

  return (
    <div className="border rounded-lg overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th className="px-4 py-3 font-medium">Received</th>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Contact</th>
            <th className="px-4 py-3 font-medium">Business</th>
            <th className="px-4 py-3 font-medium">Source</th>
            <th className="px-4 py-3 font-medium">Notes</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody>
          {leads.map((lead) => (
            <tr key={lead.id} className="border-b last:border-0 align-top">
              <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                {new Date(lead.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                })}{' '}
                {new Date(lead.createdAt).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </td>
              <td className="px-4 py-3 font-medium">{lead.name}</td>
              <td className="px-4 py-3">
                <a href={`mailto:${lead.email}`} className="text-primary hover:underline">
                  {lead.email}
                </a>
                {lead.phone && <div className="text-muted-foreground">{lead.phone}</div>}
              </td>
              <td className="px-4 py-3">
                <div>{lead.businessName ?? '—'}</div>
                {lead.websiteUrl && (
                  <a
                    href={lead.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-muted-foreground hover:underline break-all"
                  >
                    {lead.websiteUrl.replace(/^https?:\/\//, '')}
                  </a>
                )}
                {lead.businessType && (
                  <div className="text-xs text-muted-foreground">{lead.businessType}</div>
                )}
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <StatusBadge
                  status={
                    lead.source === 'assessment' || lead.source === 'scorecard'
                      ? 'silver'
                      : lead.source === 'redesign'
                        ? 'gold'
                        : 'silver'
                  }
                />
                <div className="text-xs text-muted-foreground mt-1">
                  {lead.source === 'assessment' || lead.source === 'scorecard'
                    ? OFFER.scorecard.publicName
                    : lead.source === 'redesign'
                      ? '$199 redesign'
                      : lead.source === 'contact'
                        ? 'Contact form'
                        : lead.source}
                </div>
              </td>
              <td className="px-4 py-3 max-w-[280px]">
                <div className="line-clamp-3 text-muted-foreground">{lead.notes ?? '—'}</div>
              </td>
              <td className="px-4 py-3 whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <StatusBadge status={lead.status} />
                  <select
                    value={lead.status}
                    onChange={(e) => setStatus(lead.id, e.target.value as (typeof STATUSES)[number])}
                    className="border rounded-md bg-background px-2 py-1 text-xs"
                    aria-label={`Status for ${lead.name}`}
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
