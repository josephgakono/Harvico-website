import { useEffect, useRef, useState } from 'react'
import { facts, starterSuggestions } from './knowledge.js'
import { useChat } from './useChat.js'
import './chatbot.css'

const linkAllowed = (href = '') => (/^\/(?!\/)/.test(href) || /^(mailto:|tel:|https:\/\/)/i.test(href))

function CopyButton({ value }) {
  const [copied, setCopied] = useState(false)
  return <button className="hv-chat-copy" type="button" onClick={async () => {
    try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1400) } catch { setCopied(false) }
  }}>{copied ? 'Copied ✓' : 'Copy'}</button>
}

function FounderCards({ ids = ['joseph', 'elvis'] }) {
  const founders = facts.team.founders.filter((person) => ids.includes(person.id))
  const personal = facts.settings.showFounderPersonalContacts
  return <div className="hv-chat-founders">
    {founders.map((person) => <article className="hv-chat-founder" key={person.id}>
      <span className="hv-chat-initials" aria-hidden="true">{person.name.split(' ').map((word) => word[0]).join('')}</span>
      <h4>{person.name}</h4><div className="hv-chat-roles">{person.roles.map((role) => <span key={role}>{role}</span>)}</div>
      <div className="hv-chat-actions">
        {personal ? <><a href={`tel:${person.phone.tel}`}>Call</a><a href={`mailto:${person.email}`}>Email</a><CopyButton value={person.phone.display} /><CopyButton value={person.email} /></> : <><a href={`mailto:${facts.contact.general}`}>Email Harvico</a><a href={`tel:${facts.contact.tel}`}>Call Harvico</a></>}
        {personal && person.linkedin && <a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
      </div>
    </article>)}
    <p className="hv-chat-founder-foot">Two founders, one goal: a fairer journey from farm to market.</p>
  </div>
}

function ContactCard() {
  return <div className="hv-chat-contact-card">
    <b>Reach the Harvico team</b>
    <a href={`mailto:${facts.contact.general}`}>{facts.contact.general}</a><CopyButton value={facts.contact.general} />
    <a href={`mailto:${facts.contact.support}`}>App support: {facts.contact.support}</a><CopyButton value={facts.contact.support} />
    <a href={`tel:${facts.contact.tel}`}>{facts.contact.phone}</a><CopyButton value={facts.contact.phone} />
  </div>
}

function Block({ block }) {
  if (block.type === 'steps') return <ol className="hv-chat-steps">{block.items.map((item, index) => <li key={`${item}-${index}`}>{item}</li>)}</ol>
  if (block.type === 'links') return <div className="hv-chat-links">{block.items.filter((item) => linkAllowed(item.href)).map((item) => <a href={item.href} key={item.href}>{item.label} <span aria-hidden="true">↗</span></a>)}</div>
  if (block.type === 'contact-card') return <ContactCard />
  if (block.type === 'founder-cards') return <FounderCards ids={block.ids} />
  if (block.type === 'handoff') return <div className="hv-chat-handoff"><a href={`mailto:${block.general || facts.contact.general}`}>Email support</a><a href={`tel:${block.tel || facts.contact.tel}`}>Call us</a><a href={block.href || '/contact'}>Open contact form</a></div>
  if (block.text) return <p>{block.text}</p>
  return null
}

function streamedBlocks(message, streaming) {
  if (streaming?.id !== message.id) return message.blocks
  let remaining = streaming.visible
  let consumed = 0
  return message.blocks.map((block) => {
    if (!block.text) return block
    const ownWords = block.text.split(/\s+/)
    const visible = Math.max(0, Math.min(ownWords.length, remaining - consumed))
    consumed += ownWords.length
    return visible ? { ...block, text: ownWords.slice(0, visible).join(' ') } : { ...block, text: '' }
  }).filter((block) => !block.text || block.text !== '')
}

export default function Chatbot() {
  const chat = useChat()
  const launcherRef = useRef(null)
  const inputRef = useRef(null)
  const messagesRef = useRef(null)
  const dialogRef = useRef(null)
  const restoredScroll = useRef(false)
  const [tooltip, setTooltip] = useState(false)
  const [draft, setDraft] = useState('')
  const [splashDone, setSplashDone] = useState(!document.querySelector('.welcome-splash'))
  const [minimized, setMinimized] = useState(false)

  useEffect(() => {
    const splashCheck = window.setInterval(() => {
      if (!document.querySelector('.welcome-splash')) { setSplashDone(true); window.clearInterval(splashCheck) }
    }, 120)
    return () => window.clearInterval(splashCheck)
  }, [])
  useEffect(() => {
    if (!splashDone) return undefined
    try {
      if (!sessionStorage.getItem('hv-chat-tooltip-dismissed')) {
        const timer = window.setTimeout(() => { setTooltip(true); sessionStorage.setItem('hv-chat-tooltip-dismissed', 'yes') }, 6000)
        return () => window.clearTimeout(timer)
      }
    } catch { return undefined }
    return undefined
  }, [splashDone])
  useEffect(() => {
    if (!chat.open) return undefined
    inputRef.current?.focus()
    if (window.matchMedia('(max-width: 639px)').matches) {
      const old = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = old }
    }
    return undefined
  }, [chat.open])
  useEffect(() => {
    const el = messagesRef.current
    if (!el) return
    if (!restoredScroll.current) { el.scrollTop = chat.scrollTop; restoredScroll.current = true; return }
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100
    if (nearBottom) el.scrollTop = el.scrollHeight
  }, [chat.messages, chat.typing, chat.streaming, chat.open, chat.scrollTop])
  useEffect(() => {
    function keydown(event) {
      if (event.key === 'Escape' && chat.open) { chat.setOpen(false); launcherRef.current?.focus() }
      if (event.key === 'Tab' && chat.open && window.matchMedia('(max-width: 639px)').matches) {
        const focusable = [...dialogRef.current.querySelectorAll('button:not([disabled]),a[href],textarea')]
        const first = focusable[0]; const last = focusable.at(-1)
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus() }
      }
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [chat.open, chat])

  function openChat() {
    setTooltip(false)
    try { sessionStorage.setItem('hv-chat-tooltip-dismissed', 'yes') } catch { /* Tooltip is optional. */ }
    chat.setOpen(true)
    setMinimized(false)
  }
  function closeChat() {
    chat.setOpen(false)
    launcherRef.current?.focus()
  }
  function submit(event) {
    event?.preventDefault()
    if (chat.streaming) { chat.skip(); return }
    if (draft.trim()) { chat.send(draft); setDraft('') }
  }
  const latestAssistant = [...chat.messages].reverse().find((message) => message.role === 'assistant')

  return <div className="hv-chat-root">
    {splashDone && <>
      {!chat.open && tooltip && <div className="hv-chat-tooltip"><span>Questions about Harvico? Ask Mavuno</span><button type="button" aria-label="Dismiss" onClick={() => { setTooltip(false); try { sessionStorage.setItem('hv-chat-tooltip-dismissed', 'yes') } catch { /* Ignore storage issues. */ } }}>×</button></div>}
      <button ref={launcherRef} type="button" className="hv-chat-launcher" aria-label="Open Mavuno, Harvico assistant" aria-expanded={chat.open} aria-controls="hv-chat-dialog" onClick={chat.open ? closeChat : openChat}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c-5 0-9 3.35-9 7.48 0 2.1 1.1 4 2.87 5.36L5 20.5l4.4-2.15c.83.2 1.7.3 2.6.3 5 0 9-3.35 9-7.48S17 3.5 12 3.5Z"/><path d="M8 11.2h.01M12 11.2h.01M16 11.2h.01"/></svg><i />
      </button>
      {chat.open && <section ref={dialogRef} id="hv-chat-dialog" className={`hv-chat-window${minimized ? ' hv-chat-minimized' : ''}`} role="dialog" aria-label="Harvico assistant" aria-modal="true">
        <header className="hv-chat-header"><span className="hv-chat-avatar">✳</span><div className="hv-chat-title"><b>Mavuno <small>AI</small></b><span>Harvico Assistant <i /> online</span></div><button type="button" onClick={chat.reset} aria-label="New chat" title="New chat">↺</button><button type="button" onClick={() => setMinimized(!minimized)} aria-label={minimized ? 'Restore chat' : 'Minimise chat'}>−</button><button type="button" onClick={closeChat} aria-label="Close chat">×</button></header>
        {!minimized && <>
          <div className="hv-chat-messages" ref={messagesRef} role="log" aria-live="polite" aria-relevant="additions text" onScroll={(event) => chat.setScrollTop(event.currentTarget.scrollTop)}>
            {!chat.messages.length && <div className="hv-chat-welcome"><div className="hv-chat-bubble hv-chat-assistant"><p>Habari! I’m Mavuno, an AI assistant for Harvico. Ask me about the marketplace, support, the team or farming in Kenya.</p></div><div className="hv-chat-chips">{starterSuggestions.map((item) => <button type="button" key={item} onClick={() => chat.send(item)}>{item}</button>)}</div></div>}
            {chat.messages.map((message) => <article className={`hv-chat-message hv-chat-${message.role}`} key={message.id}>
              <div className="hv-chat-bubble" onClick={() => chat.streaming?.id === message.id && chat.skip()}>{message.role === 'user' ? <p>{message.text}</p> : streamedBlocks(message, chat.streaming).map((block, index) => <Block block={block} key={`${message.id}-${index}`} />)}</div>
              {message.role === 'assistant' && <>{message.debug && <details className="hv-chat-debug"><summary>NLU debug</summary><pre>{JSON.stringify(message.debug,null,2)}</pre></details>}<div className="hv-chat-feedback"><span>{new Date(message.time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</span><button type="button" aria-label="Helpful" aria-pressed={message.rating === 1} onClick={() => chat.rate(message.id, 1)}>👍</button><button type="button" aria-label="Not helpful" aria-pressed={message.rating === -1} onClick={() => chat.rate(message.id, -1)}>👎</button></div></>}
            </article>)}
            {chat.typing && <div className="hv-chat-bubble hv-chat-assistant hv-chat-typing" role="status" aria-label="Mavuno is typing"><i /><i /><i /></div>}
          </div>
          {latestAssistant?.suggestions?.length > 0 && !chat.typing && !chat.streaming && <div className="hv-chat-chips hv-chat-followups">{latestAssistant.suggestions.map((item) => <button type="button" key={item} onClick={() => chat.send(item)}>{item}</button>)}</div>}
          <form className="hv-chat-compose" onSubmit={submit}><textarea ref={inputRef} aria-label="Your message" placeholder="Ask Mavuno…" maxLength={500} value={draft} rows={1} onChange={(event) => { setDraft(event.target.value); event.target.style.height = 'auto'; event.target.style.height = `${Math.min(110, event.target.scrollHeight)}px` }} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); if (chat.streaming) { chat.skip(); return } submit(event) } }} /><button type="submit" aria-label="Send message" disabled={!draft.trim()}>↑</button>{draft.length > 450 && <small>{draft.length}/500</small>}</form>
          <footer className="hv-chat-footer">Mavuno is an AI assistant and can make mistakes. Messages stay in your browser. For account or payment issues, contact support.</footer>
        </>}
      </section>}
    </>}
  </div>
}
