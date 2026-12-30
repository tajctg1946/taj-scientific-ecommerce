import crypto from 'crypto';
import mongoose from 'mongoose';
import ChatSession from '../models/ChatSession.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const CHAT_SESSION_DURATION_MS = 10 * 60 * 1000; // 10 minutes

function safeTokenMatch(expected, provided) {
  if (!expected || !provided) return false;
  const a = Buffer.from(String(expected));
  const b = Buffer.from(String(provided));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function syncSessionExpiry(session) {
  if (!session) return session;
  if (session.status === 'active' && Date.now() >= new Date(session.expiresAt).getTime()) {
    session.status = 'expired';
    session.messages.push({
      sender: 'system',
      senderName: 'System',
      text: 'This 10-minute temporary chat session has expired. Start a new session or continue on WhatsApp.',
      createdAt: new Date(),
    });
    await session.save();
  }
  return session;
}

function serializeSession(session) {
  const obj = typeof session.toObject === 'function' ? session.toObject() : { ...session };
  delete obj.sessionToken;
  const nowMs = Date.now();
  const expiresMs = new Date(obj.expiresAt).getTime();
  const isExpiredByTime = nowMs >= expiresMs;
  const effectiveStatus = obj.status === 'active' && isExpiredByTime ? 'expired' : obj.status;
  return {
    ...obj,
    status: effectiveStatus,
    remainingSeconds: effectiveStatus === 'active' ? Math.max(0, Math.floor((expiresMs - nowMs) / 1000)) : 0,
  };
}

function extractChatToken(req) {
  return String(req.headers['x-chat-token'] || req.query.token || '').trim();
}

// ---------- Public Customer Temporary Chat Endpoints ----------

export const createChatSession = asyncHandler(async (req, res) => {
  const { name, phone, initialMessage } = req.body;
  const now = new Date();
  const expiresAt = new Date(now.getTime() + CHAT_SESSION_DURATION_MS);
  const sessionToken = crypto.randomBytes(24).toString('hex');

  const messages = [
    {
      sender: 'system',
      senderName: 'Taj Scientific Support',
      text: `Welcome ${name}! Your 10-minute live chat session with our administrator has started. Please leave your message below.`,
      createdAt: now,
    },
  ];

  if (initialMessage && initialMessage.trim()) {
    messages.push({
      sender: 'customer',
      senderName: name,
      text: initialMessage.trim(),
      createdAt: now,
    });
  }

  const session = await ChatSession.create({
    customerName: name,
    customerPhone: phone,
    sessionToken,
    status: 'active',
    expiresAt,
    messages,
    unreadByAdmin: 1,
    lastMessageAt: now,
  });

  res.status(201).json({
    success: true,
    session: serializeSession(session),
    sessionToken,
    serverNow: now.toISOString(),
  });
});

export const getChatSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid chat session ID.', 400);
  }

  const token = extractChatToken(req);
  const session = await ChatSession.findById(id).select('+sessionToken');
  if (!session || !safeTokenMatch(session.sessionToken, token)) {
    throw new AppError('Chat session not found or unauthorized.', 404);
  }

  await syncSessionExpiry(session);

  res.json({
    success: true,
    session: serializeSession(session),
    serverNow: new Date().toISOString(),
  });
});

export const postCustomerChatMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid chat session ID.', 400);
  }

  const token = extractChatToken(req);
  const session = await ChatSession.findById(id).select('+sessionToken');
  if (!session || !safeTokenMatch(session.sessionToken, token)) {
    throw new AppError('Chat session not found or unauthorized.', 404);
  }

  await syncSessionExpiry(session);

  if (session.status !== 'active') {
    throw new AppError(
      session.status === 'expired'
        ? 'This 10-minute chat session has expired. Please start a new session or continue on WhatsApp.'
        : 'This chat session has been closed.',
      410
    );
  }

  const now = new Date();
  session.messages.push({
    sender: 'customer',
    senderName: session.customerName,
    text: req.body.text,
    createdAt: now,
  });
  session.unreadByAdmin = (session.unreadByAdmin || 0) + 1;
  session.lastMessageAt = now;
  await session.save();

  res.status(201).json({
    success: true,
    session: serializeSession(session),
    serverNow: now.toISOString(),
  });
});

export const closeCustomerChatSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid chat session ID.', 400);
  }

  const token = extractChatToken(req);
  const session = await ChatSession.findById(id).select('+sessionToken');
  if (!session || !safeTokenMatch(session.sessionToken, token)) {
    throw new AppError('Chat session not found or unauthorized.', 404);
  }

  if (session.status === 'active') {
    session.status = 'closed';
    session.messages.push({
      sender: 'system',
      senderName: 'System',
      text: 'You ended this temporary chat session.',
      createdAt: new Date(),
    });
    await session.save();
  }

  res.json({
    success: true,
    session: serializeSession(session),
    serverNow: new Date().toISOString(),
  });
});

// ---------- Administrator Live Chat Inbox Endpoints ----------

export const adminListChatSessions = asyncHandler(async (req, res) => {
  const now = new Date();
  // Expire any active sessions whose 10-minute window has elapsed
  await ChatSession.updateMany(
    { status: 'active', expiresAt: { $lte: now } },
    { $set: { status: 'expired' } }
  );

  const statusFilter = String(req.query.status || '').trim();
  const query = {};
  if (['active', 'expired', 'closed'].includes(statusFilter)) {
    query.status = statusFilter;
  }

  const sessions = await ChatSession.find(query)
    .sort({ lastMessageAt: -1 })
    .limit(80)
    .lean();

  const serialized = sessions.map((s) => serializeSession(s));
  const activeCount = serialized.filter((s) => s.status === 'active').length;
  const totalUnread = serialized.reduce((sum, s) => sum + Number(s.unreadByAdmin || 0), 0);

  res.json({
    success: true,
    sessions: serialized,
    activeCount,
    totalUnread,
    serverNow: now.toISOString(),
  });
});

export const adminGetChatSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid chat session ID.', 400);
  }

  const session = await ChatSession.findById(id);
  if (!session) {
    throw new AppError('Chat session not found.', 404);
  }

  await syncSessionExpiry(session);
  if (session.unreadByAdmin > 0) {
    session.unreadByAdmin = 0;
    await session.save();
  }

  res.json({
    success: true,
    session: serializeSession(session),
    serverNow: new Date().toISOString(),
  });
});

export const adminReplyChatSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid chat session ID.', 400);
  }

  const session = await ChatSession.findById(id);
  if (!session) {
    throw new AppError('Chat session not found.', 404);
  }

  await syncSessionExpiry(session);
  if (session.status !== 'active') {
    throw new AppError(
      session.status === 'expired'
        ? 'This 10-minute session has already expired. You can follow up with the customer on WhatsApp.'
        : 'This chat session is closed.',
      410
    );
  }

  const now = new Date();
  session.messages.push({
    sender: 'admin',
    senderName: req.user?.name || 'Administrator',
    text: req.body.text,
    createdAt: now,
  });
  session.unreadByAdmin = 0;
  session.lastMessageAt = now;
  await session.save();

  res.status(201).json({
    success: true,
    session: serializeSession(session),
    serverNow: now.toISOString(),
  });
});

export const adminCloseChatSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid chat session ID.', 400);
  }

  const session = await ChatSession.findById(id);
  if (!session) {
    throw new AppError('Chat session not found.', 404);
  }

  if (session.status === 'active') {
    session.status = 'closed';
    session.unreadByAdmin = 0;
    session.messages.push({
      sender: 'system',
      senderName: 'System',
      text: 'Administrator ended this chat session.',
      createdAt: new Date(),
    });
    await session.save();
  }

  res.json({
    success: true,
    session: serializeSession(session),
    serverNow: new Date().toISOString(),
  });
});

export const adminDeleteChatSession = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid chat session ID.', 400);
  }

  const deleted = await ChatSession.findByIdAndDelete(id);
  if (!deleted) {
    throw new AppError('Chat session not found.', 404);
  }

  res.json({ success: true, message: 'Chat session deleted.' });
});
