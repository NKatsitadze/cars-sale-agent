import { Send } from 'lucide-react';
import QRCode from 'react-qr-code';

import { Button } from '@/shared/components/ui/button';
import { Spinner } from '@/shared/components/ui/spinner';

type TelegramLinkPanelProps = { url: string };

/** While waiting: open the bot on this device, or scan the code with a phone. The page continues by itself. */
export const TelegramLinkPanel = ({ url }: TelegramLinkPanelProps) => (
  <div className="flex flex-col gap-5">
    <Button asChild size="lg">
      <a href={url} target="_blank" rel="noopener noreferrer">
        <Send className="size-5" /> Open Telegram
      </a>
    </Button>

    <div className="hidden items-center gap-4 rounded-2xl border border-border bg-muted/50 p-4 sm:flex">
      <div className="shrink-0 rounded-xl bg-white p-2">
        <QRCode value={url} size={112} />
      </div>
      <p className="text-sm text-muted-foreground">On a computer? Scan this with your phone’s camera to open the chat there.</p>
    </div>

    <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
      <Spinner className="size-4 shrink-0" />
      Press Start in the Telegram chat. This page continues by itself.
    </p>
  </div>
);
