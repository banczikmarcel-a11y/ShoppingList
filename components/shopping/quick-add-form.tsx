"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Option = {
  id: string;
  name: string;
  slug: string;
};

type QuickAddFormProps = {
  categories: Option[];
  units: Option[];
};

export function QuickAddForm({ categories, units }: QuickAddFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [unitId, setUnitId] = useState(units[0]?.id ?? "");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isPending, setIsPending] = useState(false);
  const isReady = categories.length > 0 && units.length > 0;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    const parsedQuantity = Number(quantity.replace(",", "."));

    if (!isReady) {
      setError("Najprv pripravte kategorie a jednotky.");
      return;
    }

    if (!trimmedName) {
      setError("Nazov polozky je povinny.");
      return;
    }

    if (trimmedName.length > 120) {
      setError("Nazov polozky moze mat maximalne 120 znakov.");
      return;
    }

    if (!categoryId || !unitId) {
      setError("Vyberte kategoriu aj jednotku.");
      return;
    }

    if (!Number.isFinite(parsedQuantity) || parsedQuantity <= 0) {
      setError("Mnozstvo musi byt vacsie ako 0.");
      return;
    }

    setError("");
    setSuccessMessage("");
    setIsPending(true);

    try {
      const response = await fetch("/api/shopping-items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: trimmedName,
          quantity: parsedQuantity,
          categoryId,
          unitId,
        }),
      });

      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(result.error ?? "Polozku sa nepodarilo pridat.");
        toast.error(result.error ?? "Polozku sa nepodarilo pridat.");
        return;
      }

      setName("");
      setQuantity("1");
      setSuccessMessage("Polozka bola pridana do zoznamu.");
      toast.success("Polozka bola pridana do zoznamu.");
      router.refresh();
    } catch {
      setError("Polozku sa nepodarilo pridat.");
      toast.error("Polozku sa nepodarilo pridat.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div className="flex gap-2">
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nazov polozky"
          className="h-12 rounded-2xl"
          maxLength={120}
          disabled={!isReady || isPending}
        />
        <Input
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          inputMode="decimal"
          placeholder="1"
          className="h-12 w-20 rounded-2xl text-center"
          aria-label="Mnozstvo"
          disabled={!isReady || isPending}
        />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="font-medium">Kategoria</span>
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none"
            disabled={!isReady || isPending}
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-2 text-sm">
          <span className="font-medium">Jednotka</span>
          <select
            value={unitId}
            onChange={(event) => setUnitId(event.target.value)}
            className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none"
            disabled={!isReady || isPending}
          >
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {successMessage ? (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-100 px-4 py-3 text-sm text-emerald-900">
          {successMessage}
        </p>
      ) : null}

      {error ? (
        <p className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <Button
        className="h-12 w-full rounded-2xl"
        disabled={!isReady || isPending}
        size="lg"
      >
        {isPending ? "Pridavam..." : "Pridat polozku"}
      </Button>
    </form>
  );
}
