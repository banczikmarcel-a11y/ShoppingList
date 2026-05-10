"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QuickAddDialog } from "@/components/shopping/quick-add-dialog";

type Option = {
  id: string;
  name: string;
  slug: string;
};

type QuickAddFormProps = {
  categories: Option[];
  units: Option[];
  itemSuggestions: Array<{
    name: string;
    categoryId: string;
    unitId: string;
  }>;
};

export function QuickAddForm({
  categories,
  units,
  itemSuggestions,
}: QuickAddFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [unitId, setUnitId] = useState(units[0]?.id ?? "");
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isPending, setIsPending] = useState(false);
  const isReady = categories.length > 0 && units.length > 0;
  const sortedCategories = [...categories].sort((left, right) =>
    left.name.localeCompare(right.name, "sk"),
  );
  const sortedUnits = [...units].sort((left, right) =>
    left.name.localeCompare(right.name, "sk"),
  );

  function applySuggestion(selectedName: string) {
    setName(selectedName);

    const matchedSuggestion = itemSuggestions.find(
      (item) => item.name.toLowerCase() === selectedName.trim().toLowerCase(),
    );

    if (matchedSuggestion) {
      setCategoryId(matchedSuggestion.categoryId);
      setUnitId(matchedSuggestion.unitId);
    }
  }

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
      <div className="grid gap-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1.1fr)_minmax(0,1fr)_5.5rem_auto]">
        <div className="space-y-1">
          <div className="relative">
            <Input
              value={name}
              onChange={(event) => applySuggestion(event.target.value)}
              list="shopping-item-suggestions"
              placeholder="Vyber položku"
              className="h-12 rounded-2xl border-emerald-200 bg-emerald-50/70 pr-12 font-medium shadow-sm transition focus-visible:border-emerald-400 focus-visible:ring-emerald-200"
              maxLength={120}
              disabled={!isReady || isPending}
            />
            <ChevronsUpDown className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-emerald-700/80" />
          </div>
          <datalist id="shopping-item-suggestions">
            {itemSuggestions.map((item) => (
              <option key={item.name} value={item.name} />
            ))}
          </datalist>
          <QuickAddDialog
            categories={categories}
            units={units}
            onApply={({ name: nextName, categoryId: nextCategoryId, unitId: nextUnitId }) => {
              setName(nextName);
              setCategoryId(nextCategoryId);
              setUnitId(nextUnitId);
            }}
          />
        </div>
        <Input
          value={quantity}
          onChange={(event) => setQuantity(event.target.value)}
          inputMode="decimal"
          placeholder="1"
          className="h-12 rounded-2xl text-center"
          aria-label="Mnozstvo"
          disabled={!isReady || isPending}
        />
        <select
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none"
          disabled={!isReady || isPending}
          aria-label="Kategoria"
        >
          {sortedCategories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <select
          value={unitId}
          onChange={(event) => setUnitId(event.target.value)}
          className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none"
          disabled={!isReady || isPending}
          aria-label="Jednotka"
        >
          {sortedUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {unit.name}
            </option>
          ))}
        </select>
        <Button
          type="submit"
          className="h-12 rounded-2xl px-5"
          disabled={!isReady || isPending}
          size="lg"
        >
          {isPending ? "Pridavam..." : "Pridat"}
        </Button>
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

    </form>
  );
}
