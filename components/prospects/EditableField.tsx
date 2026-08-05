'use client'

import { useState, useTransition, useRef, useEffect } from 'react'
import { Copy, Check, Loader2 } from 'lucide-react'
import { updateAiField } from '@/app/(dashboard)/dashboard/prospects/[id]/actions'

interface EditableFieldProps {
  prospectId: string
  field: 'diagnosis' | 'siteBrief' | 'coldSubject' | 'coldMessage' | 'followUp1' | 'followUp2'
  label: string
  initialValue: string | null
  /** Word-count guidance from CLAUDE.md spec */
  maxWords?: number
  /** Subject line is a single-line input; everything else is a textarea */
  singleLine?: boolean
  edited?: boolean
}

function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length
}

export function EditableField({
  prospectId,
  field,
  label,
  initialValue,
  maxWords,
  singleLine = false,
  edited = false,
}: EditableFieldProps) {
  const [value, setValue] = useState(initialValue ?? '')
  const [savedValue, setSavedValue] = useState(initialValue ?? '')
  const [isPending, startTransition] = useTransition()
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const initialMount = useRef(true)

  // Reset when initialValue changes (e.g. after Generate Copy regenerates)
  useEffect(() => {
    if (initialMount.current) {
      initialMount.current = false
      return
    }
    setValue(initialValue ?? '')
    setSavedValue(initialValue ?? '')
  }, [initialValue])

  function handleBlur() {
    if (value === savedValue) return
    setError(null)

    startTransition(async () => {
      const res = await updateAiField({ prospectId, field, value })
      if (!res.ok) {
        setError(res.error)
        return
      }
      setSavedValue(value)
    })
  }

  async function handleCopy() {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setError('Could not access clipboard')
    }
  }

  const dirty = value !== savedValue
  const wordCount = value ? countWords(value) : 0
  const overLimit = maxWords && wordCount > maxWords

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">{label}</span>
          {edited && (
            <span className="text-[10px] uppercase tracking-wide text-amber-700 bg-amber-50 ring-1 ring-amber-200 rounded px-1.5 py-0.5">
              Edited
            </span>
          )}
          {maxWords && (
            <span
              className={`text-[10px] tabular-nums ${
                overLimit ? 'text-destructive' : 'text-muted-foreground'
              }`}
            >
              {wordCount}/{maxWords} words
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {isPending && (
            <span className="inline-flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" />
              Saving…
            </span>
          )}
          {!isPending && dirty && <span className="text-amber-700">Unsaved</span>}
          {!isPending && !dirty && savedValue && (
            <span className="text-emerald-700">Saved</span>
          )}
          <button
            type="button"
            onClick={handleCopy}
            disabled={!value}
            className="inline-flex items-center gap-1 hover:text-foreground disabled:opacity-50"
            aria-label={`Copy ${label}`}
          >
            {copied ? (
              <>
                <Check className="h-3 w-3" /> Copied
              </>
            ) : (
              <>
                <Copy className="h-3 w-3" /> Copy
              </>
            )}
          </button>
        </div>
      </div>

      {singleLine ? (
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={handleBlur}
          placeholder={`(empty — generate first or write a ${label.toLowerCase()})`}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      ) : (
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={handleBlur}
          placeholder={`(empty — generate first or write a ${label.toLowerCase()})`}
          rows={field === 'siteBrief' ? 5 : 3}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-y"
        />
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
