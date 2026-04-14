/**
 * chat.js — Smart chat system with context + dynamic replies
 */

import { getMessages, saveMessages } from './storage.js';
import { getInitials } from './profile.js';

// ── BOT CONFIG ───────────────────────────────────────

const BOT = {
  id: 'bot_vera',
  name: 'Vera',
  pic: '',
};

// ── CONTEXT MEMORY ───────────────────────────────────

const chatContext = {
  lastUserMessage: '',
  mood: 'neutral',
  topic: null,
};

// ── UTILITIES ────────────────────────────────────────

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const msgId = () =>
  `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

// ── INTENT DETECTION ─────────────────────────────────

function detectIntent(text) {
  const t = text.toLowerCase();

  if (/\b(hi|hello|hey)\b/.test(t)) return 'greeting';
  if (/how are you|how r u/.test(t)) return 'status';
  if (/\b(bye|goodbye)\b/.test(t)) return 'bye';
  if (/\b(thanks|thank you|thx|ty)\b/.test(t)) return 'thanks';
  if (/\b(help|how|what|why|can|should)\b/.test(t)) return 'question';

  return 'general';
}

// ── SMART REPLY ENGINE ───────────────────────────────

function generateSmartReply(text) {
  return pick([
    `Interesting question about "${text.slice(0, 25)}..." 🤔`,
    "That depends on your goal — what exactly are you trying to do?",
    "There are multiple ways to approach this.",
    "Good question — let's break it down.",
  ]);
}

function generateContextReply(text) {
  const base = [
    "Tell me more about that.",
    "Why do you think that?",
    "That sounds interesting.",
    "I see… go on.",
    "Hmm, that's uncommon.",
  ];

  if (chatContext.lastUserMessage) {
    return pick([
      `Earlier you said something similar — explain more.`,
      `So you're saying "${text.slice(0, 15)}..."`,
      ...base,
    ]);
  }

  return pick(base);
}

// ── MAIN BOT LOGIC ───────────────────────────────────

function getBotReply(text) {
  if (!text) return "Say something 🙂";

  const intent = detectIntent(text);
  const t = text.toLowerCase();

  chatContext.lastUserMessage = text;

  // mood detection
  if (/sad|bad|angry|tired/.test(t)) chatContext.mood = 'low';
  else if (/happy|great|awesome/.test(t)) chatContext.mood = 'good';

  switch (intent) {
    case 'greeting':
      return pick([
        "Hey 👋 what's up?",
        "Hello! Ready to chat?",
        "Yo! What's going on?",
      ]);

    case 'status':
      return chatContext.mood === 'low'
        ? "I'm okay — but you sound off. Everything fine?"
        : "All good here ⚡ what about you?";

    case 'thanks':
      return pick([
        "Always 👍",
        "No problem!",
        "Anytime.",
      ]);

    case 'bye':
      return pick([
        "See you 👋",
        "Catch you later!",
        "Don't disappear 😄",
      ]);

    case 'question':
      return generateSmartReply(text);

    default:
      return generateContextReply(text);
  }
}

// ── MESSAGE CREATION ─────────────────────────────────

function createMessage(text, senderId) {
  return {
    id: msgId(),
    text: text?.trim() || '',
    senderId,
    timestamp: Date.now(),
  };
}

// ── STORAGE ──────────────────────────────────────────

function persistMessage(msg) {
  const msgs = getMessages() || [];
  msgs.push(msg);
  saveMessages(msgs);
  return msg;
}

// ── UI HELPERS ───────────────────────────────────────

function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function scrollToBottom(el) {
  if (!el) return;
  el.scrollTop = el.scrollHeight;
}

// ── RENDER MESSAGE ───────────────────────────────────

export function renderMessage(msg, currentUser, animate = true) {
  const container = document.getElementById('chat-messages');
  if (!container || !currentUser) return;

  const isSelf = msg.senderId === currentUser.id;
  const sender = isSelf ? currentUser : BOT;

  const wrap = document.createElement('div');
  wrap.className = `msg-wrap ${isSelf ? 'self' : 'other'}`;
  if (animate) wrap.classList.add('msg-enter');

  // avatar
  const avatar = document.createElement('div');
  avatar.className = 'msg-avatar';

  if (sender.pic) {
    const img = document.createElement('img');
    img.src = sender.pic;
    img.alt = sender.name;
    avatar.appendChild(img);
  } else {
    const initials = getInitials(sender.name || 'U');
    avatar.textContent = initials;
  }

  // bubble
  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';

  const textEl = document.createElement('p');
  textEl.className = 'msg-text';
  textEl.textContent = msg.text;

  const timeEl = document.createElement('span');
  timeEl.className = 'msg-time';
  timeEl.textContent = formatTime(msg.timestamp);

  bubble.append(textEl, timeEl);

  if (isSelf) wrap.append(bubble, avatar);
  else wrap.append(avatar, bubble);

  container.appendChild(wrap);
  scrollToBottom(container);
}

// ── TYPING INDICATOR ─────────────────────────────────

export function setTypingIndicator(visible) {
  const el = document.getElementById('typing-indicator');
  if (!el) return;

  el.hidden = !visible;

  if (visible) {
    const container = document.getElementById('chat-messages');
    scrollToBottom(container);
  }
}

// ── SEND MESSAGE ─────────────────────────────────────

export async function sendMessage(text, currentUser) {
  if (!text?.trim() || !currentUser) return;

  // user msg
  const userMsg = persistMessage(createMessage(text, currentUser.id));
  renderMessage(userMsg, currentUser);

  // typing delay
  setTypingIndicator(true);
  await new Promise((r) =>
    setTimeout(r, 800 + Math.random() * 1000)
  );
  setTypingIndicator(false);

  // bot msg
  const botReply = getBotReply(text);
  const botMsg = persistMessage(createMessage(botReply, BOT.id));
  renderMessage(botMsg, currentUser);
}

// ── LOAD HISTORY ─────────────────────────────────────

export function loadMessageHistory(currentUser) {
  if (!currentUser) return;

  const msgs = getMessages() || [];

  msgs.forEach((msg) =>
    renderMessage(msg, currentUser, false)
  );

  const container = document.getElementById('chat-messages');
  scrollToBottom(container);
}