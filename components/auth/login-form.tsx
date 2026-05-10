"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { AUTH_LOCALSTORAGE_KEY } from "@/lib/auth/session.shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type LoginResponse = {
  user: {
    id: string;
    email: string;
    displayName: string | null;
  };
};

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("E-mail je povinny.");
      return;
    }

    if (!isValidEmail(normalizedEmail)) {
      setError("Zadajte platny e-mail.");
      return;
    }

    setIsPending(true);
    setError("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: normalizedEmail }),
      });

      const result = (await response.json()) as LoginResponse | { error: string };

      if (!response.ok || !("user" in result)) {
        setError(
          "error" in result
            ? result.error
            : "Prihlasovanie sa nepodarilo. Skuste to znova.",
        );
        return;
      }

      localStorage.setItem(
        AUTH_LOCALSTORAGE_KEY,
        JSON.stringify({
          user: result.user,
          loggedInAt: new Date().toISOString(),
        }),
      );

      router.replace("/");
      router.refresh();
    } catch {
      setError("Prihlasovanie sa nepodarilo. Skontrolujte pripojenie.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label className="text-sm font-medium" htmlFor="email">
          E-mail
        </label>
        <Input
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="meno@firma.sk"
          className="h-12 rounded-2xl"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(error)}
        />
      </div>

      {error ? (
        <p className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Button
        type="submit"
        className="h-12 w-full rounded-2xl"
        disabled={isPending}
        size="lg"
      >
        {isPending ? "Prihlasujem..." : "Prihlasit sa"}
      </Button>
    </form>
  );
}
