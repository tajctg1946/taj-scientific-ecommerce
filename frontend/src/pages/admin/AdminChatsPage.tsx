import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  Clock,
  Phone,
  Send,
  Trash2,
  XCircle,
  ExternalLink,
  RefreshCw,
  Loader2,
  User as UserIcon,
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import type { ChatSession } from '../../types';

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function buildCustomerWhatsAppLink(phone: string, customerName: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  const normalized = digits.startsWith('0') ? `88${digits}` : digits;
  const text = encodeURIComponent(
    `Hello ${customerName}, this is Taj Scientific & Surgical Pvt. Ltd. following up on your website chat inquiry.`
  );
  return `https://wa.me/${normalized}?text=${text}`;
}

export const AdminChatsPage: React.FC = () => {
  const { showToast } = useToast();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [filter, setFilter] = useState<'all' | 'active'>('all');
  const [loadingList, setLoadingList] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState<ChatSession | null>(null);
  const [replyText, setReplyText] = useState('');
  const [sending, setSending] = useState(false);
  const [nowTick, setNowTick] = useState(Date.now());

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const fetchSessions = useCallback(
    async (silent = false) => {
      if (!silent) setLoadingList(true);
      try {
        const params = filter === 'active' ? { status: 'active' } : {};
        const { data } = await api.get('/admin/chats', { params });
        setSessions(data.sessions || []);
      } catch {
        if (!silent) showToast('Failed to load live chat sessions.', 'error');
      } finally {
        if (!silent) setLoadingList(false);
      }
    },
    [filter, showToast]
  );

  const fetchSelectedSession = useCallback(async (id: string) => {
    try {
      const { data } = await api.get(`/admin/chats/${id}`);
      setSelectedSession(data.session || null);
      // Clear unread badge locally in list
      setSessions((prev) =>
        prev.map((s) => (s._id === id ? { ...s, unreadByAdmin: 0, status: data.session.status } : s))
      );
    } catch {
      // ignore polling errors
    }
  }, []);

  useEffect(() => {
    fetchSessions(false);
    const interval = window.setInterval(() => fetchSessions(true), 4000);
    return () => window.clearInterval(interval);
  }, [fetchSessions]);

  useEffect(() => {
    if (!selectedId) {
      setSelectedSession(null);
      return;
    }
    fetchSelectedSession(selectedId);
    const interval = window.setInterval(() => fetchSelectedSession(selectedId), 3000);
    return () => window.clearInterval(interval);
  }, [selectedId, fetchSelectedSession]);

  // 1-second local countdown tick
  useEffect(() => {
    const t = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedSession?.messages?.length]);

  const getLiveRemaining = (s: ChatSession) => {
    if (s.status !== 'active') return 0;
    return Math.max(0, Math.floor((new Date(s.expiresAt).getTime() - nowTick) / 1000));
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSession || !replyText.trim()) return;
    setSending(true);
    try {
      const { data } = await api.post(`/admin/chats/${selectedSession._id}/reply`, {
        text: replyText.trim(),
      });
      setSelectedSession(data.session);
      setReplyText('');
      fetchSessions(true);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Unable to send reply.', 'error');
      fetchSelectedSession(selectedSession._id);
    } finally {
      setSending(false);
    }
  };

  const handleCloseSession = async (id: string) => {
    try {
      const { data } = await api.patch(`/admin/chats/${id}/close`);
      setSelectedSession(data.session);
      showToast('Chat session closed.', 'success');
      fetchSessions(true);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Unable to close chat session.', 'error');
    }
  };

  const handleDeleteSession = async (id: string) => {
    if (!window.confirm('Delete this temporary chat transcript permanently?')) return;
    try {
      await api.delete(`/admin/chats/${id}`);
      if (selectedId === id) {
        setSelectedId(null);
        setSelectedSession(null);
      }
      showToast('Chat session deleted.', 'success');
      fetchSessions(true);
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Unable to delete chat session.', 'error');
    }
  };

  const selectedRemaining = selectedSession ? getLiveRemaining(selectedSession) : 0;
  const selectedIsActive = selectedSession?.status === 'active' && selectedRemaining > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-brand-gold">Live Support</p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-brand-charcoal">
            10-Minute Temporary Live Chats
          </h1>
          <p className="mt-1 text-sm text-brand-slate">
            Respond in real time to customers starting 10-minute chat sessions from the storefront floating chat button.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-md border border-brand-slate-light bg-white p-0.5">
            {(['all', 'active'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  filter === tab
                    ? 'bg-brand-primary text-white'
                    : 'text-brand-slate hover:text-brand-charcoal'
                }`}
              >
                {tab === 'all' ? 'All Recent' : 'Active Now'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => fetchSessions(false)}
            className="btn-secondary px-3 py-2 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </div>

      {/* Split-Pane Inbox */}
      <div className="grid min-h-[540px] gap-5 lg:grid-cols-12">
        {/* Session List */}
        <div className="card-surface flex flex-col overflow-hidden lg:col-span-4">
          <div className="border-b border-brand-slate-light bg-brand-surface/70 px-4 py-3 text-xs font-bold uppercase tracking-wider text-brand-slate">
            Chat Sessions ({sessions.length})
          </div>

          <div className="flex-1 divide-y divide-brand-slate-light/70 overflow-y-auto">
            {loadingList ? (
              <div className="flex items-center justify-center py-12 text-brand-slate">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : sessions.length === 0 ? (
              <div className="px-4 py-12 text-center">
                <MessageSquare className="mx-auto h-8 w-8 text-brand-slate/40" />
                <p className="mt-2 text-sm font-semibold text-brand-charcoal">No chat sessions yet</p>
                <p className="mt-1 text-xs text-brand-slate">
                  Incoming 10-minute temporary chats from the website will appear here automatically.
                </p>
              </div>
            ) : (
              sessions.map((s) => {
                const rem = getLiveRemaining(s);
                const active = s.status === 'active' && rem > 0;
                const lastMsg = s.messages?.[s.messages.length - 1];
                const isSelected = selectedId === s._id;

                return (
                  <button
                    key={s._id}
                    type="button"
                    onClick={() => setSelectedId(s._id)}
                    className={`flex w-full flex-col gap-1.5 px-4 py-3 text-left transition-colors ${
                      isSelected ? 'bg-brand-primary-tint/70' : 'bg-white hover:bg-brand-surface/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold text-brand-charcoal">
                        {s.customerName}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {Number(s.unreadByAdmin || 0) > 0 && (
                          <span className="inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-brand-gold px-1.5 text-[10px] font-bold text-white">
                            {s.unreadByAdmin}
                          </span>
                        )}
                        {active ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 tabular-nums">
                            <Clock className="h-3 w-3" /> {formatCountdown(rem)}
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-brand-slate">
                            {s.status === 'closed' ? 'Closed' : 'Expired'}
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs font-medium text-brand-primary tabular-nums">{s.customerPhone}</p>
                    {lastMsg && (
                      <p className="truncate text-xs text-brand-slate">{lastMsg.text}</p>
                    )}
                    <p className="text-[10px] text-brand-slate/80">{formatDateTime(s.lastMessageAt)}</p>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Conversation Panel */}
        <div className="card-surface flex flex-col overflow-hidden lg:col-span-8">
          {!selectedSession ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary-tint text-brand-primary">
                <MessageSquare className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-heading text-base font-bold text-brand-charcoal">
                Select a Temporary Chat Session
              </h2>
              <p className="mt-1 max-w-sm text-xs text-brand-slate">
                Click any session on the left to view the customer&apos;s name, phone number, and reply in real time before the 10-minute timer expires.
              </p>
            </div>
          ) : (
            <>
              {/* Conversation Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-slate-light bg-white px-5 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-primary-tint text-brand-primary">
                    <UserIcon className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-heading text-base font-bold text-brand-charcoal">
                      {selectedSession.customerName}
                    </h2>
                    <div className="flex items-center gap-2 text-xs text-brand-slate">
                      <Phone className="h-3.5 w-3.5 text-brand-primary" />
                      <span className="font-medium tabular-nums">{selectedSession.customerPhone}</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedIsActive ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 tabular-nums">
                      <Clock className="h-3.5 w-3.5" /> {formatCountdown(selectedRemaining)} left
                    </span>
                  ) : (
                    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                      {selectedSession.status === 'closed' ? 'Session Closed' : 'Session Expired'}
                    </span>
                  )}

                  <a
                    href={buildCustomerWhatsAppLink(
                      selectedSession.customerPhone,
                      selectedSession.customerName
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-[#1EB958]"
                  >
                    WhatsApp Follow-up <ExternalLink className="h-3 w-3" />
                  </a>

                  {selectedIsActive && (
                    <button
                      type="button"
                      onClick={() => handleCloseSession(selectedSession._id)}
                      className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> End
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDeleteSession(selectedSession._id)}
                    aria-label="Delete session"
                    className="rounded-md border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-brand-surface/50 p-5 max-h-[420px]">
                {selectedSession.messages.map((msg, idx) => {
                  if (msg.sender === 'system') {
                    return (
                      <div key={msg._id || idx} className="flex justify-center">
                        <span className="rounded-lg border border-brand-slate-light bg-white px-3 py-1.5 text-center text-xs text-brand-slate">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }
                  const isAdmin = msg.sender === 'admin';
                  return (
                    <div
                      key={msg._id || idx}
                      className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                    >
                      <span className="mb-1 px-1 text-[11px] font-semibold text-brand-slate">
                        {isAdmin ? msg.senderName || 'Administrator' : selectedSession.customerName} •{' '}
                        {formatDateTime(msg.createdAt)}
                      </span>
                      <div
                        className={`max-w-[78%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                          isAdmin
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

              {/* Reply Input */}
              {selectedIsActive ? (
                <form
                  onSubmit={handleReply}
                  className="flex items-center gap-2.5 border-t border-brand-slate-light bg-white p-3.5"
                >
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to ${selectedSession.customerName}...`}
                    maxLength={1500}
                    className="input-field flex-1 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={sending || !replyText.trim()}
                    className="btn-primary px-5 py-2.5 text-sm"
                  >
                    {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Send Reply
                  </button>
                </form>
              ) : (
                <div className="border-t border-brand-slate-light bg-brand-surface px-5 py-3 text-center text-xs text-brand-slate">
                  This 10-minute temporary chat is no longer active. Use{' '}
                  <a
                    href={buildCustomerWhatsAppLink(
                      selectedSession.customerPhone,
                      selectedSession.customerName
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-brand-primary hover:underline"
                  >
                    WhatsApp Follow-up
                  </a>{' '}
                  to contact {selectedSession.customerName} at {selectedSession.customerPhone}.
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
