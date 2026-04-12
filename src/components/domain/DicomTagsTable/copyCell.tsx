import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function CopyCell({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // Clipboard access denied (permissions, insecure context, browser policy)
      // No silent swallow — failure leaves the button in its default state
    }
  };
  return (
    <>
      <Button
        size="icon"
        variant="ghost"
        onClick={onCopy}
        aria-label={copied ? 'Copied' : 'Copy value'}
        className={cn(
          'relative h-6 w-6 cursor-pointer',
          'opacity-0 group-hover:opacity-100 focus-visible:opacity-100',
          'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1',
          "before:absolute before:inset-[-10px] before:content-['']",
          'transition-opacity motion-reduce:transition-none',
        )}
      >
        {copied ? (
          <Check className="h-3 w-3" aria-hidden="true" />
        ) : (
          <Copy className="h-3 w-3" aria-hidden="true" />
        )}
      </Button>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </>
  );
}
