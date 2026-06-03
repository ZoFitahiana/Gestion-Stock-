import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { CONFIG } from "@/constants/config";

interface Props {
  quantity: number;
  stockMin?: number;
  className?: string;
}

export function AlertBadge({ quantity, stockMin = 0, className }: Props) {
  const threshold = Math.max(stockMin, CONFIG.STOCK_ALERT_THRESHOLD);
  if (quantity === 0) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive",
          className,
        )}
      >
        <AlertTriangle className="h-3 w-3" /> Rupture
      </span>
    );
  }
  if (quantity <= threshold) {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-warning/15 px-2 py-0.5 text-xs font-medium text-warning",
          className,
        )}
      >
        <AlertTriangle className="h-3 w-3" /> Stock bas ({quantity})
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-accent/15 px-2 py-0.5 text-xs font-medium text-accent",
        className,
      )}
    >
      {quantity} en stock
    </span>
  );
}
