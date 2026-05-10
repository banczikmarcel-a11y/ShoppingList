"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type EmailNotificationsToggleProps = {
  initialValue: boolean;
};

export function EmailNotificationsToggle({
  initialValue,
}: EmailNotificationsToggleProps) {
  const router = useRouter();
  const [enabled, setEnabled] = useState(initialValue);
  const [isPending, setIsPending] = useState(false);

  async function handleChange(nextValue: boolean) {
    const previousValue = enabled;

    setEnabled(nextValue);
    setIsPending(true);

    try {
      const response = await fetch("/api/settings/notifications", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          notifyByEmail: nextValue,
        }),
      });

      const result = (await response.json()) as {
        error?: string;
        notifyByEmail?: boolean;
      };

      if (!response.ok || typeof result.notifyByEmail !== "boolean") {
        setEnabled(previousValue);
        toast.error(result.error ?? "Nastavenie notifikacii sa nepodarilo ulozit.");
        return;
      }

      setEnabled(result.notifyByEmail);
      toast.success("Nastavenie e-mailovych notifikacii bolo ulozene.");
      router.refresh();
    } catch {
      setEnabled(previousValue);
      toast.error("Nastavenie notifikacii sa nepodarilo ulozit.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <label className="flex items-start justify-between gap-4 rounded-2xl border border-border/70 bg-background/80 p-4">
      <div className="space-y-1">
        <p className="text-sm font-medium">Posielat e-mailove notifikacie</p>
        <p className="text-sm text-muted-foreground">
          Pri novej polozke dostanete e-mail s aktualnym nakupnym zoznamom.
        </p>
      </div>
      <input
        type="checkbox"
        checked={enabled}
        onChange={(event) => void handleChange(event.target.checked)}
        disabled={isPending}
        className="mt-1 size-5 rounded border border-input accent-primary"
        aria-label="Posielat e-mailove notifikacie"
      />
    </label>
  );
}
