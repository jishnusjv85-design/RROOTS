import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CommandsBlock({ commands }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(commands);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable — the text is still selectable.
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-foreground text-background">
      <div className="flex items-center justify-between border-b border-background/10 px-4 py-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-background/60">
          commands used
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={copy}
          className="h-7 px-2 font-mono text-[11px] text-background hover:bg-background/10 hover:text-background"
        >
          {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-background/90">
        {commands}
      </pre>
    </div>
  );
}