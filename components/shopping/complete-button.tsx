"use client";

import { Check } from "lucide-react";

import { Button } from "@/components/ui/button";

type CompleteButtonProps = {
  itemId: string;
  isPending?: boolean;
  onComplete?: (itemId: string) => void | Promise<void>;
};

export function CompleteButton({
  itemId,
  isPending = false,
  onComplete,
}: CompleteButtonProps) {
  async function handleComplete() {
    if (onComplete) {
      await onComplete(itemId);
    }
  }

  return (
    <Button
      type="button"
      onClick={handleComplete}
      disabled={isPending}
      className="h-9 min-w-24 rounded-2xl px-3 text-sm"
    >
      <Check className="size-4" />
      {isPending ? "Ukladám..." : "Kúpené"}
    </Button>
  );
}
