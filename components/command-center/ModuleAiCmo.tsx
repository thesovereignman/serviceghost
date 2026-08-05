'use client'

import { useState } from 'react'
import { Send, Shield } from 'lucide-react'
import type { Guardrail } from '@/lib/command-center/schema'

interface Props {
  guardrails: Guardrail[]
}

const CANNED_RESPONSES: Record<string, string> = {
  default:
    "Based on your pipeline signals, the highest-leverage action this week is fixing the after-hours missed call issue. At 19 missed calls and a $280 average job value, you're leaving ~$1,330/month on the table.\n\nI've queued three draft emails targeting your top prospects. They need your review before anything sends — check the Approvals module.\n\nRemember: I can draft and recommend, but every action requires your explicit approval.",
}

function guardrailResponse(input: string): string {
  const lower = input.toLowerCase()
  if (lower.includes('send') || lower.includes('email') || lower.includes('publish')) {
    return "I can draft that for you and add it to the Approvals queue — but I won't send anything without your explicit approval. Head to the Approvals module to review any queued drafts."
  }
  if (lower.includes('spend') || lower.includes('ad') || lower.includes('buy')) {
    return "Spending decisions are yours to make. I can help you evaluate options and model ROI, but I won't authorize any spend. What would you like to analyze?"
  }
  return CANNED_RESPONSES.default
}

interface Message {
  role: 'user' | 'assistant'
  content: string
}

export function ModuleAiCmo({ guardrails }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content:
        "Hello. I'm your AI CMO — I surface signals, draft strategy, and queue outreach for your review. I operate within strict guardrails: nothing sends, publishes, or spends without your manual approval.\n\nWhat would you like to work on today?",
    },
  ])
  const [input, setInput] = useState('')

  function send() {
    const text = input.trim()
    if (!text) return
    const userMsg: Message = { role: 'user', content: text }
    const assistantMsg: Message = { role: 'assistant', content: guardrailResponse(text) }
    setMessages((m) => [...m, userMsg, assistantMsg])
    setInput('')
  }

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Guardrail scope pills */}
      <div
        className="rounded-2xl p-4"
        style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)' }}
      >
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] mb-3" style={{ color: 'var(--cc-ink-2)' }}>
          Guardrail Scope
        </p>
        <div className="flex flex-wrap gap-2">
          {guardrails.map((g) => (
            <span
              key={g.id}
              className="text-[10px] font-bold px-2.5 py-1 rounded-full"
              style={{
                backgroundColor: g.allowed ? 'var(--cc-healthy-bg)' : 'var(--cc-problem-bg)',
                color: g.allowed ? 'var(--cc-healthy)' : 'var(--cc-problem)',
              }}
            >
              {g.allowed ? '✓' : '✗'} {g.label}
            </span>
          ))}
        </div>
      </div>

      {/* Chat shell */}
      <div
        className="rounded-2xl flex flex-col"
        style={{ backgroundColor: 'var(--cc-surface)', outline: '1px solid var(--cc-border)', minHeight: 400 }}
      >
        {/* Messages */}
        <div className="flex-1 p-4 space-y-4 overflow-y-auto" style={{ maxHeight: 400 }}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className="max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line"
                style={
                  msg.role === 'user'
                    ? { backgroundColor: 'var(--cc-eyebrow)', color: '#fff' }
                    : { backgroundColor: 'var(--cc-canvas)', color: 'var(--cc-ink)' }
                }
              >
                {msg.content}
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="border-t p-3 flex items-end gap-2" style={{ borderColor: 'var(--cc-border)' }}>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send()
              }
            }}
            placeholder="Ask about strategy, signals, or drafts…"
            rows={2}
            className="flex-1 resize-none rounded-xl px-3 py-2 text-sm outline-none focus:ring-2"
            style={{
              backgroundColor: 'var(--cc-canvas)',
              color: 'var(--cc-ink)',
              border: '1px solid var(--cc-border)',
            }}
          />
          <button
            onClick={send}
            disabled={!input.trim()}
            className="w-10 h-10 flex items-center justify-center rounded-xl text-white transition-opacity disabled:opacity-40"
            style={{ backgroundColor: 'var(--cc-eyebrow)' }}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* HITL footer */}
      <div className="flex items-start gap-2 px-1">
        <Shield className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" style={{ color: 'var(--cc-eyebrow)' }} />
        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--cc-ink-2)' }}>
          Human-in-the-loop: AI CMO drafts strategy and queues actions, but every decision — send, publish, spend — requires your explicit manual approval. Nothing leaves this system automatically.
        </p>
      </div>
    </div>
  )
}
