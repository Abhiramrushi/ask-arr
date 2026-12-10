'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { ChatMessage, Mode, streamChat } from '@/lib/chat';

const suggestions: Record<Mode, string[]> = {
  recruiter: ['What is currently verified?', 'Tell me about Ruvi AI', 'What information is missing?'],
  explore: ['What makes a great portfolio?', 'Help me brainstorm an idea', 'Explain AI agents simply'],
};

export default function Home() {
  const [mode, setMode] = useState<Mode>('recruiter');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [provider, setProvider] = useState<'mock' | 'openai'>('mock');
  const [error, setError] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/config`).then(r => r.json()).then(d => setProvider(d.provider)).catch(() => {}); }, []);
  useEffect(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  async function send(text: string) {
    const trimmed = text.trim(); if (!trimmed || busy) return;
    setError(''); setInput(''); setBusy(true);
    const prior = messages;
    setMessages([...prior, { role: 'user', content: trimmed }, { role: 'assistant', content: '' }]);
    try {
      await streamChat(trimmed, mode, prior, token => setMessages(current => {
        const next = [...current]; const last = next[next.length - 1]; next[next.length - 1] = { ...last, content: last.content + token }; return next;
      }));
    } catch (e) { setError(e instanceof Error ? e.message : 'Something went wrong.'); setMessages(current => current.slice(0, -1)); }
    finally { setBusy(false); }
  }

  function submit(e: FormEvent) { e.preventDefault(); void send(input); }

  return <main className="relative min-h-screen overflow-hidden">
    <div className="grid-noise pointer-events-none absolute inset-0"/><div className="orb pointer-events-none absolute -top-52 left-1/2 h-[620px] w-[900px] -translate-x-1/2"/>
    <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-10">
      <a href="#" className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-xl border border-cyan/30 bg-cyan/[.08] text-cyan shadow-glow"><span className="font-mono text-sm">A</span></div><span className="font-semibold tracking-wide">ASK <span className="text-cyan">ARR</span></span></a>
      <div className="flex items-center gap-2 rounded-full border border-white/[.08] bg-white/[.03] px-3 py-1.5"><span className={`h-1.5 w-1.5 rounded-full ${provider === 'openai' ? 'bg-mint' : 'bg-amber-300'}`}/><span className="font-mono text-[10px] uppercase tracking-[.14em] text-slate-400">{provider === 'openai' ? 'AI online' : 'Preview mode'}</span></div>
    </header>

    <section className="relative z-10 mx-auto grid min-h-[calc(100vh-85px)] max-w-7xl grid-cols-1 gap-10 px-6 pb-8 pt-6 md:px-10 lg:grid-cols-[.85fr_1.15fr] lg:gap-16 lg:pt-10">
      <aside className="flex flex-col justify-center lg:pb-14">
        <div className="mb-7 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.22em] text-cyan/80"><span className="h-px w-8 bg-cyan/50"/>Personal intelligence interface</div>
        <h1 className="max-w-xl text-5xl font-medium leading-[1.08] tracking-[-.055em] text-white sm:text-6xl xl:text-[4.5rem]">A clearer view.<br/><span className="bg-gradient-to-r from-cyan to-mint bg-clip-text text-transparent">One question away.</span></h1>
        <p className="mt-6 max-w-md text-base leading-7 text-slate-400">A conversational window into the work, ideas, and verified details behind this portfolio.</p>
        <div className="mt-10 flex items-center gap-5">
          <div className="relative grid h-[76px] w-[76px] place-items-center rounded-full border border-cyan/20 bg-cyan/[.035]"><div className="pulse-ring absolute inset-1 rounded-full border border-cyan/20"/><div className="grid h-11 w-11 place-items-center rounded-full border border-cyan/30 bg-[#0b1923] shadow-glow"><span className="font-mono text-xs tracking-widest text-cyan">ARR</span></div><span className="absolute right-1 top-2 h-1.5 w-1.5 rounded-full bg-cyan shadow-[0_0_9px_#5de4ff]"/></div>
          <div><div className="text-sm font-medium text-slate-200">Ask anything</div><div className="mt-1 font-mono text-[10px] uppercase tracking-[.14em] text-slate-500">Two ways to explore</div></div>
        </div>
        <div className="mt-9 grid max-w-md grid-cols-2 gap-3">
          {[['01','Recruiter Mode','Portfolio facts only'],['02','Explore Mode','Open conversation']].map(([n,t,d])=><button key={t} onClick={()=>setMode(t.startsWith('Recruiter')?'recruiter':'explore')} className={`rounded-xl border p-4 text-left transition ${mode===(n==='01'?'recruiter':'explore')?'border-cyan/30 bg-cyan/[.06]':'border-white/[.07] bg-white/[.02] hover:border-white/15'}`}><div className="font-mono text-[10px] text-cyan/70">{n}</div><div className="mt-2 text-sm font-medium text-slate-200">{t}</div><div className="mt-1 text-xs text-slate-500">{d}</div></button>)}
        </div>
        <div className="mt-5 flex items-center gap-2 text-[11px] text-slate-500"><svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M8 1.5 13 3.4v4.1c0 3-2.1 5.5-5 7-2.9-1.5-5-4-5-7V3.4l5-1.9Z" stroke="currentColor" strokeWidth="1.2"/><path d="m5.8 7.8 1.5 1.5 3-3.2" stroke="currentColor" strokeWidth="1.2"/></svg>{mode==='recruiter'?'Grounded strictly in verified portfolio facts':'General conversation, with portfolio facts kept accurate'}</div>
      </aside>

      <section className="flex min-h-[610px] flex-col overflow-hidden rounded-2xl border border-white/[.09] bg-[#0b111a]/90 shadow-2xl shadow-black/40 backdrop-blur-xl lg:min-h-[670px]">
        <div className="flex items-center justify-between border-b border-white/[.07] px-5 py-4 md:px-6"><div className="flex items-center gap-3"><div className="grid h-8 w-8 place-items-center rounded-lg bg-cyan/[.08] text-xs text-cyan">✳</div><div><div className="text-sm font-medium">Portfolio assistant</div><div className="mt-0.5 font-mono text-[9px] uppercase tracking-[.15em] text-slate-500">{mode==='recruiter'?'Recruiter mode':'Explore mode'}</div></div></div><div className="font-mono text-[9px] uppercase tracking-widest text-slate-600">Secure session</div></div>
        <div className="scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-6 md:px-7">
          {messages.length===0?<div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center"><div className="relative mb-6 grid h-16 w-16 place-items-center rounded-full border border-cyan/20 bg-cyan/[.04]"><div className="pulse-ring absolute inset-1 rounded-full border border-cyan/20"/><span className="text-xl text-cyan">✳</span></div><div className="text-lg font-medium text-slate-200">Your conversation starts here.</div><p className="mt-2 max-w-xs text-sm leading-6 text-slate-500">{mode==='recruiter'?'Ask about verified portfolio information. I’ll be clear when a detail is not available.':'Explore an idea, ask a question, or just say hello.'}</p><div className="mt-8 flex max-w-lg flex-wrap justify-center gap-2">{suggestions[mode].map(s=><button onClick={()=>void send(s)} key={s} className="rounded-full border border-white/[.09] bg-white/[.025] px-3.5 py-2 text-xs text-slate-400 transition hover:border-cyan/30 hover:text-cyan">{s}<span className="ml-2 text-cyan/60">↗</span></button>)}</div></div>:messages.map((m,i)=><div key={i} className={`flex gap-3 ${m.role==='user'?'justify-end':''}`}><div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${m.role==='user'?'rounded-br-md bg-cyan/[.12] text-slate-100':'rounded-bl-md border border-white/[.07] bg-white/[.035] text-slate-300'}`}>{m.content||<span className="inline-flex gap-1"><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan"/><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan [animation-delay:150ms]"/><i className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan [animation-delay:300ms]"/></span>}</div></div>)}<div ref={endRef}/>
          {error&&<div role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/[.06] px-4 py-3 text-xs text-rose-200">{error}</div>}
        </div>
        <div className="border-t border-white/[.07] p-4 md:px-6 md:py-5"><form onSubmit={submit} className="flex items-end gap-3 rounded-xl border border-white/[.1] bg-black/20 p-2 transition focus-within:border-cyan/30"><textarea aria-label="Your message" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();void send(input)}}} placeholder="Ask a question…" rows={1} maxLength={4000} className="max-h-32 min-h-[42px] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-600"/><button aria-label="Send message" disabled={!input.trim()||busy} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-cyan text-[#071017] transition hover:bg-mint disabled:cursor-not-allowed disabled:opacity-30"><svg width="17" height="17" viewBox="0 0 20 20" fill="none"><path d="M3 10h13m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></svg></button></form><div className="mt-3 flex items-center justify-between px-1 font-mono text-[9px] uppercase tracking-[.12em] text-slate-600"><span>{mode==='recruiter'?'Verified portfolio context':'Open-ended conversation'}</span><span>Enter to send · Shift + Enter for new line</span></div></div>
      </section>
    </section>
    <footer className="relative z-10 mx-auto flex max-w-7xl items-center justify-between border-t border-white/[.06] px-6 py-4 font-mono text-[9px] uppercase tracking-[.15em] text-slate-600 md:px-10"><span>Ask ARR <span className="text-slate-700">/</span> Portfolio intelligence</span><span>Built for clarity</span></footer>
  </main>;
}
