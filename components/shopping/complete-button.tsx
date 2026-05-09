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
      onClick={handleComplete}
      disabled={isPending}
      className="h-12 min-w-28 rounded-2xl px-4"
      size="lg"
    >
      <Check className="size-4" />
      {isPending ? "Ukladam..." : "Kupene"}
    </Button>
  );
}
