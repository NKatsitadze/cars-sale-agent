import QRCode from 'react-qr-code';

import { Button } from '@/shared/components/ui/button';
import { Spinner } from '@/shared/components/ui/spinner';

type TelegramLinkPanelProps = { url: string };

/** While waiting: open the bot on this device, or scan the code with a phone. The page continues by itself. */
export const TelegramLinkPanel = ({ url }: TelegramLinkPanelProps) => {
  return (
    <div className="flex flex-col gap-6">
      <Button asChild size="lg" className="h-12 text-base font-semibold">
        <a href={url} target="_blank" rel="noopener noreferrer">Open Telegram</a>
      </Button>

      <div className="hidden flex-col items-center gap-3 sm:flex">
        <p className="text-sm text-muted-foreground">On a computer? Scan this with your phone:</p>
        <div className="rounded-lg border border-border bg-white p-3">
          <QRCode value={url} size={160} />
        </div>
      </div>

      <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground" role="status">
        <Spinner className="size-4" />
        Press Start in the Telegram chat. This page continues by itself.
      </p>
    </div>
  );
};
