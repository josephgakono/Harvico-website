import { useCallback, useEffect, useRef, useState } from 'react'
import { understand } from './engine.js'
import { facts } from './knowledge.js'

const SESSION_KEY = 'hv-chat-session'
const MISS_KEY = 'hv-chat-misses'
const FEEDBACK_KEY = 'hv-chat-feedback'
const MAX_MESSAGES = 50

function readSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null') } catch { return null }
}

export function useChat() {
  const initial = readSession()
  const [messages, setMessages] = useState(initial?.messages || [])
  const [open, setOpen] = useState(Boolean(initial?.open))
  const [typing, setTyping] = useState(false)
  const [streaming, setStreaming] = useState(null)
  const [scrollTop, setScrollTop] = useState(initial?.scrollTop || 0)
  const [context, setContext] = useState(initial?.context || { history: [], role: null, fallbacks: 0, crop: null, follow: [] })
  const timers = useRef([])
  const lastSent = useRef(0)

  useEffect(() => {
    try { sessionStorage.setItem(SESSION_KEY, JSON.stringify({ messages: messages.slice(-MAX_MESSAGES), open, context, scrollTop })) } catch { /* Chat remains usable without storage. */ }
  }, [messages, open, context, scrollTop])

  useEffect(() => {
    if (import.meta.env.DEV) window.__hvChatMisses = () => JSON.parse(localStorage.getItem(MISS_KEY) || '[]')
  }, [])

  useEffect(() => () => timers.current.forEach(window.clearTimeout), [])

  const send = useCallback((raw) => {
    const text = raw.trim().slice(0, 500)
    const now = Date.now()
    if (!text || now - lastSent.current < 600 || messages.at(-1)?.text === text) return
    lastSent.current = now
    if (streaming) { setStreaming(null); timers.current.forEach(window.clearTimeout); timers.current = [] }
    const userMessage = { id: `u-${now}`, role: 'user', text, time: now }
    const declaredRole = /\bfarmer|mkulima\b/i.test(text) ? 'farmer' : /\bbuyer|wholesaler\b/i.test(text) ? 'buyer' : context.role
    const cropMatch = Object.keys(facts).length && /\b(maize|mahindi|beans|maharagwe|tomatoes|nyanya|potato|viazi|kale|sukuma wiki|cabbage|kabichi|onions|vitunguu|banana|ndizi|avocado|parachichi|mango|embe|cassava|mihogo|sorghum|mtama|millet|ulezi|coffee|kahawa|tea|chai)\b/i.exec(text)
    const nextContext = { ...context, role: declaredRole, crop: cropMatch ? cropMatch[0] : context.crop }
    const answer = understand(text, nextContext)
    const nameMatch = /\b(?:i am|i'm|im)\s+([a-z]{2,})/i.exec(text)
    if (nameMatch && !nextContext.name) nextContext.name = nameMatch[1][0].toUpperCase() + nameMatch[1].slice(1).toLowerCase()
    if (nextContext.name && (context.history?.length || 0) % 3 === 0 && answer.blocks[0]?.type === 'text') answer.blocks[0].text = `Nice to meet you, ${nextContext.name}. ${answer.blocks[0].text}`
    const assistantId = `a-${now}`
    setMessages((items) => [...items, userMessage].slice(-MAX_MESSAGES))
    if (answer.intentId === 'fallback') {
      nextContext.fallbacks += 1
      try { const old = JSON.parse(localStorage.getItem(MISS_KEY) || '[]'); localStorage.setItem(MISS_KEY, JSON.stringify([...old, { question: text, at: now }].slice(-100))) } catch { /* Ignore storage failures. */ }
    } else nextContext.fallbacks = 0
    nextContext.history = [...(context.history || []), answer.intentId].slice(-3)
    nextContext.follow = answer.follow
    setContext(nextContext)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const assistantMessage = { id: assistantId, role: 'assistant', blocks: answer.blocks, suggestions: answer.suggestions, intentId: answer.intentId, confidence: answer.confidence, time: Date.now() }
    if (reduced) { setMessages((items) => [...items, assistantMessage].slice(-MAX_MESSAGES)); return }
    const words = answer.blocks.map((block) => block.text || '').join(' ').split(/\s+/).length
    setTyping(true)
    const delay = Math.max(500, Math.min(1100, 500 + words * 9))
    timers.current.push(window.setTimeout(() => {
      setTyping(false)
      setMessages((items) => [...items, assistantMessage].slice(-MAX_MESSAGES))
      setStreaming({ id: assistantId, visible: 0 })
      let visible = 0
      const interval = window.setInterval(() => {
        visible += 1
        setStreaming(visible >= words ? null : { id: assistantId, visible })
        if (visible >= words) window.clearInterval(interval)
      }, 27)
      timers.current.push(interval)
    }, delay))
  }, [context, messages, streaming])

  const reset = useCallback(() => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    setMessages([])
    setContext({ history: [], role: null, fallbacks: 0, crop: null, follow: [] })
    setScrollTop(0)
  }, [])

  const skip = useCallback(() => {
    timers.current.forEach(window.clearTimeout)
    timers.current = []
    setTyping(false)
    setStreaming(null)
  }, [])

  const rate = useCallback((id, value) => {
    try {
      const stored = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || '{}')
      localStorage.setItem(FEEDBACK_KEY, JSON.stringify({ ...stored, [id]: value }))
      if (value < 0) {
        const question = messages.slice(0, messages.findIndex((message) => message.id === id)).filter((message) => message.role === 'user').at(-1)?.text
        const misses = JSON.parse(localStorage.getItem(MISS_KEY) || '[]')
        localStorage.setItem(MISS_KEY, JSON.stringify([...misses, { question, feedback: 'down', at: Date.now() }].slice(-100)))
      }
    } catch { /* Feedback is optional if storage is disabled. */ }
    setMessages((items) => items.map((item) => item.id === id ? { ...item, rating: value } : item))
  }, [messages])

  return { messages, setMessages, open, setOpen, typing, streaming, scrollTop, setScrollTop, send, reset, skip, rate }
}
