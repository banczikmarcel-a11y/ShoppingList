"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AUTH_LOCALSTORAGE_KEY } from "@/lib/auth/session.shared";

type LogoutButtonProps = {
  className?: string;
};

export function LogoutButton({ className }: LogoutButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    setIsPending(true);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });
      toast.success("Odhlasenie prebehlo uspesne.");
    } finally {
      localStorage.removeItem(AUTH_LOCALSTORAGE_KEY);
      setOpen(false);
      router.replace("/login");
      router.refresh();
      setIsPending(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className={className ?? "rounded-full"}
            disabled={isPending}
          />
        }
      >
        Odhlasit sa
      </DialogTrigger>
      <DialogContent className="rounded-[28px] p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle>Odhlasit sa z aplikacie?</DialogTitle>
          <DialogDescription>
            Aktualna session sa ukonci a vratite sa na prihlasovaciu obrazovku.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="rounded-b-[28px]">
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Zostat prihlaseny
          </Button>
          <Button type="button" disabled={isPending} onClick={handleLogout}>
            {isPending ? "Odhlasujem..." : "Potvrdit odhlasenie"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
