/** Claude Haiku 5.5: fast and cheap. Code decides every price, so the model only has to talk well and follow rules. */
export const CHAT_MODEL = 'claude-haiku-5-5';

/** Room for (low-effort) thinking plus a short reply or a tool call. */
export const CHAT_MAX_TOKENS = 2_000;

/** Model calls per buyer message: a tool call or two, then the reply. */
export const MAX_AGENT_ROUNDS = 4;

export const MAX_BUYER_MESSAGE_CHARS = 500;

/** Messages per chat. Enough for a real negotiation, not for burning model calls. */
export const MAX_BUYER_MESSAGES = 40;

/** Rate limits on buyer messages: per device, per network address, and for the whole app per day. */
export const CHAT_DEVICE_LIMIT = 30;
export const CHAT_IP_LIMIT = 60;
export const CHAT_LIMIT_WINDOW_SECONDS = 3_600;
export const CHAT_DAILY_LIMIT = 2_000;

/** One message at a time per chat; a stuck lock frees itself after this long. */
export const CHAT_LOCK_SECONDS = 60;

export const DEVICE_COOKIE = 'buyerDevice';
export const DEVICE_COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
export const DEVICE_ID_PATTERN = /^[a-f0-9]{32}$/;

/** Chats are deleted 30 days after the last message. */
export const CONVERSATION_TTL_SECONDS = 30 * 24 * 60 * 60;

/** Stored as the agent's reply when the model declines or a turn can't finish, so the chat stays usable. */
export const AGENT_FALLBACK_REPLY = "Sorry, I couldn't answer that. Could you put it another way?";

/** What the page sends for the buyer once their phone is verified, so the agent carries on (e.g. with their offer). */
export const VERIFIED_NOTE = "✅ I've verified my phone number.";

/**
 * Added after VERIFIED_NOTE for the model only (the page shows just the note): the note is in English whatever the buyer
 * speaks, and without this the agent sometimes switched to English after a phone check.
 */
export const VERIFIED_NOTE_CONTEXT =
  "(Note from the page, not the buyer's words: the message above was sent automatically when the buyer verified their phone. " +
  "It says nothing about the buyer's language: keep replying in the language the buyer has been writing in.)";

export const CHAT_POLL_MS = 2_000;

/** Buyers and sellers are in Georgia for now: the date note the agent sees is in this time zone. */
export const CHAT_TIME_ZONE = 'Asia/Tbilisi';

/** SMS codes: 6 digits, valid 5 minutes, 3 tries. */
export const SMS_CODE_TTL_SECONDS = 300;
export const SMS_MAX_ATTEMPTS = 3;

/** SMS cost money: codes per number, device and network address per hour, and a hard cap for the whole app per day. */
export const SMS_PHONE_LIMIT = 3;
export const SMS_DEVICE_LIMIT = 5;
export const SMS_IP_LIMIT = 10;
export const SMS_LIMIT_WINDOW_SECONDS = 3_600;
export const SMS_DAILY_CAP = 100;
