export const SENDER_GE_SEND_URL = 'https://sender.ge/api/send.php';

/** sender.ge's own guidance: wait up to 15 seconds, then treat the send as failed. */
export const SMS_TIMEOUT_MS = 15_000;

/** `2` = informational SMS (no advertising opt-out line), right for one-time codes. */
export const SENDER_GE_INFORMATIONAL = '2';
