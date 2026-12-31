import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MessageCircle,
  X,
  Send,
  Clock,
  Phone,
  User as UserIcon,
  ExternalLink,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Headphones,
} from 'lucide-react';
import api from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { useAuth } from '../../context/AuthContext';
import { getPrimaryPhone } from '../../utils/format';
import type { ChatSession } from '../../types';

const STORAGE_KEY = 'taj_temp_chat_session_v1';

interface StoredSessionRef {
  sessionId: string;
  sessionToken: string;
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function buildWhatsAppUrl(phoneRaw: string, socialWhatsapp: string, message: string): string {
  const encoded = encodeURIComponent(message.trim());
  const trimmedSocial = (socialWhatsapp || '').trim();
  if (trimmedSocial && /^https?:\/\//i.test(trimmedSocial)) {
    const sep = trimmedSocial.includes('?') ? '&' : '?';
    return encoded ? `${trimmedSocial}${sep}text=${encoded}` : trimmedSocial;
  }
  const primaryNumber = getPrimaryPhone(phoneRaw);
  const digits = (trimmedSocial || primaryNumber || '+8801737634507').replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `88${digits}` : digits;
  return `https://wa.me/${normalized}${encoded ? `?text=${encoded}` : ''}`;
}

const WHATSAPP_PRESETS = [
  'Hello Taj Scientific, I would like to inquire about medical/surgical equipment pricing.',
  'Hello, I need a bulk quotation for a hospital / laboratory.',
  'Hello, I need assistance with my existing order.',
];

export const FloatingChatWidget: React.FC = () => {
  const { settings } = useSite();
  const { user } = useAuth();

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'whatsapp' | 'live'>('whatsapp');

  // WhatsApp composer state
  const [waMessage, setWaMessage] = useState(WHATSAPP_PRESETS[0]);

  // 10-Min Temporary Live Chat state
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [initialMessageInput, setInitialMessageInput] = useState('');
  const [startingSession, setStartingSession] = useState(false);
  const [formError, setFormError] = useState('');

  const [session, setSession] = useState<ChatSession | null>(null);
  const [sessionToken, setSessionToken] = useState<string>('');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(0);
  const [messageInput, setMessageInput] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [chatError, setChatError] = useState('');
  const [closingSession, setClosingSession] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Pre-fill customer name/phone when signed in
  useEffect(() => {
    if (user?.name && !nameInput) setNameInput(user.name);
    if (user?.phone && !phoneInput) setPhoneInput(user.phone);
  }, [user, nameInput, phoneInput]);

  // Restore any active 10-minute session from sessionStorage on mount
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as StoredSessionRef;
      if (!parsed?.sessionId || !parsed?.sessionToken) return;

      api
        .get(`/chat/sessions/${parsed.sessionId}`, {
          headers: { 'X-Chat-Token': parsed.sessionToken },
        })
        .then(({ data }) => {
          if (data?.session) {
            setSession(data.session);
            setSessionToken(parsed.sessionToken);
            setRemainingSeconds(data.session.remainingSeconds ?? 0);
          }
        })
        .catch(() => {
          sessionStorage.removeItem(STORAGE_KEY);
        });
    } catch {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  // Live 1-second countdown synced against expiresAt
  useEffect(() => {
    if (!session || session.status !== 'active') {
      setRemainingSeconds(0);
      return;
    }

    const updateTimer = () => {
      const secs = Math.max(0, Math.floor((new Date(session.expiresAt).getTime() - Date.now()) / 1000));
      setRemainingSeconds(secs);
      if (secs === 0) {
        setSession((prev) => (prev && prev.status === 'active' ? { ...prev, status: 'expired', remainingSeconds: 0 } : prev));
      }
    };

    updateTimer();
    const interval = window.setInterval(updateTimer, 1000);
    return () => window.clearInterval(interval);
  }, [session?.expiresAt, session?.status]);

  // Poll server every 3s while session is active to receive live admin replies
  const refreshSession = useCallback(async () => {
    if (!session?._id || !sessionToken || session.status !== 'active') return;
    try {
      const { data } = await api.get(`/chat/sessions/${session._id}`, {
        headers: { 'X-Chat-Token': sessionToken },
      });
      if (data?.session) {
        setSession(data.session);
        setRemainingSeconds(data.session.remainingSeconds ?? 0);
      }
    } catch {
      // ignore transient network glitches during background polling
    }
  }, [session?._id, session?.status, sessionToken]);

  useEffect(() => {
    if (!session || session.status !== 'active' || !sessionToken) return;
    const interval = window.setInterval(refreshSession, 3000);
    return () => window.clearInterval(interval);
  }, [session?.status, session?._id, sessionToken, refreshSession]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (open && activeTab === 'live') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [session?.messages?.length, open, activeTab]);

  const handleStartTempSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = nameInput.trim();
    const trimmedPhone = phoneInput.trim();
    if (trimmedName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[+0-9\s()-]{6,25}$/.test(trimmedPhone)) {
      setFormError('Please enter a valid phone number (e.g. +88017...).');
      return;
    }

    setStartingSession(true);
    try {
      const { data } = await api.post('/chat/sessions', {
        name: trimmedName,
        phone: trimmedPhone,
        initialMessage: initialMessageInput.trim(),
      });
      setSession(data.session);
      setSessionToken(data.sessionToken);
      setRemainingSeconds(data.session.remainingSeconds ?? 600);
      setInitialMessageInput('');
      setChatError('');
      try {
        sessionStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ sessionId: data.session._id, sessionToken: data.sessionToken })
        );
      } catch {
        // ignore storage restrictions
      }
    } catch (err: any) {
      setFormError(err?.response?.data?.message || 'Unable to start temporary chat session. Please try again.');
    } finally {
      setStartingSession(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || session.status !== 'active' || !sessionToken) return;
    const text = messageInput.trim();
    if (!text) return;

    setSendingMsg(true);
    setChatError('');
    try {
      const { data } = await api.post(
        `/chat/sessions/${session._id}/messages`,
        { text },
        { headers: { 'X-Chat-Token': sessionToken } }
      );
      setSession(data.session);
      setRemainingSeconds(data.session.remainingSeconds ?? remainingSeconds);
      setMessageInput('');
    } catch (err: any) {
      const status = err?.response?.status;
      const msg = err?.response?.data?.message || 'Failed to send message.';
      setChatError(msg);
      if (status === 410) {
        refreshSession();
      }
    } finally {
      setSendingMsg(false);
    }
  };

  const handleCloseSession = async () => {
    if (!session?._id || !sessionToken) return;
    setClosingSession(true);
    try {
      const { data } = await api.post(
        `/chat/sessions/${session._id}/close`,
        {},
        { headers: { 'X-Chat-Token': sessionToken } }
      );
      setSession(data.session);
      setRemainingSeconds(0);
    } catch {
      // ignore
    } finally {
      setClosingSession(false);
    }
  };

  const handleResetToNewSession = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setSessionToken('');
    setRemainingSeconds(0);
    setChatError('');
  };

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(settings.company.phone, settings.socialLinks.whatsapp, waMessage),
    [settings.company.phone, settings.socialLinks.whatsapp, waMessage]
  );

  const isSessionActive = session?.status === 'active' && remainingSeconds > 0;
  const isTimerLow = isSessionActive && remainingSeconds <= 120;

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Chat Popup Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="mb-3 flex w-[calc(100vw-2.25rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-brand-slate-light bg-white shadow-2xl"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-brand-primary-deep via-brand-primary to-[#155262] px-4 py-3.5 text-white">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-brand-gold/60 bg-white/10">
                    <Headphones className="h-4.5 w-4.5 text-brand-gold" />
                  </div>
                  <div>
                    <h3 className="font-heading text-sm font-bold leading-tight text-white">
                      Taj Scientific Support
                    </h3>
                    <p className="mt-0.5 text-[11px] text-white/80">
                      Chat with Admin via WhatsApp or 10-Min Live Session
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close support chat"
                  className="rounded-md p-1 text-white/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Mode Switch Tabs */}
              <div className="mt-3 grid grid-cols-2 gap-1.5 rounded-lg bg-black/15 p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab('whatsapp')}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 'whatsapp'
                      ? 'bg-white text-brand-primary-deep shadow-sm'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('live')}
                  className={`flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 'live'
                      ? 'bg-white text-brand-primary-deep shadow-sm'
                      : 'text-white/85 hover:text-white'
                  }`}
                >
                  <Clock className="h-3.5 w-3.5 text-brand-gold" />
                  <span>10-Min Live Chat</span>
                  {isSessionActive && (
                    <span className="ml-0.5 inline-block h-2 w-2 rounded-full bg-emerald-500" />
                  )}
                </button>
              </div>
            </div>

            {/* Body */}
            {activeTab === 'whatsapp' ? (
              <div className="space-y-4 bg-brand-surface/50 p-4">
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Direct Admin WhatsApp
                    </span>
                    <span className="text-xs font-semibold text-emerald-900 tabular-nums">
                      {getPrimaryPhone(settings.company.phone)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-900/85">
                    Message our sales &amp; technical team directly on WhatsApp for instant product pricing, specifications, or bulk orders.
                  </p>
                </div>

                {/* Quick message chips */}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-brand-slate">
                    Quick Topics
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {[
                      { label: 'Product Pricing', text: WHATSAPP_PRESETS[0] },
                      { label: 'Bulk / Hospital Quote', text: WHATSAPP_PRESETS[1] },
                      { label: 'Order Support', text: WHATSAPP_PRESETS[2] },
                    ].map((chip) => (
                      <button
                        key={chip.label}
                        type="button"
                        onClick={() => setWaMessage(chip.text)}
                        className="rounded-full border border-brand-slate-light bg-white px-2.5 py-1 text-[11px] font-medium text-brand-charcoal transition-colors hover:border-brand-primary hover:bg-brand-primary-tint hover:text-brand-primary"
                      >
                        {chip.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message composer */}
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-brand-slate">
                    Your Message
                  </label>
                  <textarea
                    rows={3}
                    value={waMessage}
                    onChange={(e) => setWaMessage(e.target.value)}
                    placeholder="Type your inquiry to send via WhatsApp..."
                    className="input-field mt-1.5 resize-none bg-white text-xs leading-relaxed"
                  />
                </div>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#25D366] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1EB958]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat on WhatsApp
                  <ExternalLink className="h-3.5 w-3.5 opacity-85" />
                </a>

                <p className="text-center text-[11px] text-brand-slate">
                  Prefer chatting right here?{' '}
                  <button
                    type="button"
                    onClick={() => setActiveTab('live')}
                    className="font-semibold text-brand-primary hover:underline"
                  >
                    Start a 10-Min Live Session
                  </button>
                </p>
              </div>
            ) : !session ? (
              /* Start 10-Min Temporary Live Chat Form */
              <form onSubmit={handleStartTempSession} className="space-y-3.5 bg-brand-surface/50 p-4">
                <div className="rounded-xl border border-brand-gold/40 bg-brand-gold-tint/60 p-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-brand-gold-dark">
                    <Clock className="h-4 w-4 shrink-0" />
                    <span>10-Minute Temporary Admin Chat</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-brand-body">
                    Enter your name and phone number to open a live 10-minute chat session directly with our administrator.
                  </p>
                </div>

                {formError && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-brand-charcoal">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative mt-1">
                    <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
                    <input
                      type="text"
                      required
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="e.g. Dr. Mahmud Hasan"
                      className="input-field bg-white pl-9 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-charcoal">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative mt-1">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-slate" />
                    <input
                      type="tel"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+8801XXXXXXXXX"
                      className="input-field bg-white pl-9 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-charcoal">
                    Initial Message <span className="font-normal text-brand-slate">(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={initialMessageInput}
                    onChange={(e) => setInitialMessageInput(e.target.value)}
                    placeholder="What product or enquiry can we help with?"
                    className="input-field mt-1 resize-none bg-white text-xs"
                  />
                </div>

                <button
                  type="submit"
                  disabled={startingSession}
                  className="btn-primary w-full justify-center py-2.5 text-sm"
                >
                  {startingSession ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Starting Session...
                    </>
                  ) : (
                    <>
                      <Clock className="h-4 w-4" /> Start 10-Min Chat Session
                    </>
                  )}
                </button>
              </form>
            ) : (
              /* Active / Expired / Closed Live Chat Room */
              <div className="flex h-[390px] flex-col bg-brand-surface/50">
                {/* Countdown & Session Info Strip */}
                <div className="flex items-center justify-between gap-2 border-b border-brand-slate-light/80 bg-white px-3.5 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-brand-charcoal">
                      {session.customerName}
                    </p>
                    <p className="truncate text-[11px] text-brand-slate tabular-nums">
                      {session.customerPhone}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {isSessionActive ? (
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
                          isTimerLow
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        <Clock className="h-3 w-3" />
                        {formatCountdown(remainingSeconds)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-[11px] font-bold text-red-700">
                        {session.status === 'closed' ? 'Ended' : 'Expired'}
                      </span>
                    )}

                    {isSessionActive && (
                      <button
                        type="button"
                        onClick={handleCloseSession}
                        disabled={closingSession}
                        className="rounded border border-brand-slate-light px-2 py-1 text-[11px] font-medium text-brand-slate transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600"
                      >
                        End
                      </button>
                    )}
                  </div>
                </div>

                {/* Messages Thread */}
                <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5">
                  {session.messages.map((msg, idx) => {
                    if (msg.sender === 'system') {
                      return (
                        <div key={msg._id || idx} className="flex justify-center">
                          <span className="max-w-[92%] rounded-lg border border-brand-slate-light/70 bg-white px-3 py-1.5 text-center text-[11px] leading-relaxed text-brand-slate">
                            {msg.text}
                          </span>
                        </div>
                      );
                    }
                    const isCustomer = msg.sender === 'customer';
                    return (
                      <div
                        key={msg._id || idx}
                        className={`flex flex-col ${isCustomer ? 'items-end' : 'items-start'}`}
                      >
                        <span className="mb-0.5 px-1 text-[10px] font-semibold text-brand-slate">
                          {isCustomer ? 'You' : msg.senderName || 'Admin'} • {formatTime(msg.createdAt)}
                        </span>
                        <div
                          className={`max-w-[82%] rounded-xl px-3 py-2 text-xs leading-relaxed shadow-sm ${
                            isCustomer
                              ? 'rounded-br-sm bg-brand-primary text-white'
                              : 'rounded-bl-sm border border-brand-slate-light bg-white text-brand-charcoal'
                          }`}
                        >
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {chatError && (
                  <div className="border-t border-red-200 bg-red-50 px-3.5 py-1.5 text-[11px] text-red-700">
                    {chatError}
                  </div>
                )}

                {/* Composer or Expiry Actions */}
                {isSessionActive ? (
                  <form
                    onSubmit={handleSendMessage}
                    className="flex items-center gap-2 border-t border-brand-slate-light bg-white p-2.5"
                  >
                    <input
                      type="text"
                      value={messageInput}
                      onChange={(e) => setMessageInput(e.target.value)}
                      placeholder="Type a message to admin..."
                      maxLength={1500}
                      className="input-field flex-1 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      disabled={sendingMsg || !messageInput.trim()}
                      aria-label="Send message"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-primary text-white transition-colors hover:bg-brand-primary-dark disabled:opacity-50"
                    >
                      {sendingMsg ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-2 border-t border-brand-slate-light bg-white p-3">
                    <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-brand-charcoal">
                      <CheckCircle2 className="h-3.5 w-3.5 text-brand-gold" />
                      {session.status === 'closed'
                        ? 'Temporary chat session ended.'
                        : '10-minute session time has ended.'}
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={handleResetToNewSession}
                        className="btn-secondary justify-center py-2 text-xs"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> New 10-Min Chat
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('whatsapp')}
                        className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#25D366] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#1EB958]"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Chat Ball + Optional Live Countdown Pill */}
      <div className="flex items-center gap-2.5">
        {!open && isSessionActive && (
          <button
            type="button"
            onClick={() => {
              setActiveTab('live');
              setOpen(true);
            }}
            className="flex items-center gap-1.5 rounded-full border border-brand-gold/50 bg-white px-3 py-1.5 text-xs font-bold text-brand-primary shadow-lg transition-transform hover:scale-105"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <span className="tabular-nums">Live Chat {formatCountdown(remainingSeconds)}</span>
          </button>
        )}

        <motion.button
          type="button"
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setOpen((prev) => !prev)}
          aria-label={open ? 'Close support chat' : 'Open WhatsApp and Live Admin Chat'}
          className="relative flex h-14 w-14 items-center justify-center rounded-full border-2 border-brand-gold/80 bg-brand-primary text-white shadow-xl transition-colors hover:bg-brand-primary-dark focus:outline-none focus:ring-4 focus:ring-brand-primary/25"
        >
          {open ? (
            <X className="h-6 w-6" />
          ) : (
            <>
              <MessageCircle className="h-6 w-6" />
              <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#25D366] opacity-75" />
                <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-[#25D366]" />
              </span>
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
};
