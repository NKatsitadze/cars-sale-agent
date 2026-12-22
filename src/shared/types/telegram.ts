export type TelegramInlineButton = { text: string; callback_data: string };

export type TelegramKeyboardButton = { text: string; request_contact?: boolean };

/** The reply markups the bot uses: inline buttons, a one-time "share contact" keyboard, or removing that keyboard. */
export type TelegramReplyMarkup =
  | { inline_keyboard: TelegramInlineButton[][] }
  | { keyboard: TelegramKeyboardButton[][]; one_time_keyboard: boolean; resize_keyboard: boolean }
  | { remove_keyboard: true };
