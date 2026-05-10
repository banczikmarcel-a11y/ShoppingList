"use client";

import { useState } from "react";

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
import { Input } from "@/components/ui/input";

type Option = {
  id: string;
  name: string;
};

type QuickAddDialogProps = {
  categories: Option[];
  units: Option[];
  onApply: (payload: { name: string; categoryId: string; unitId: string }) => void;
};

export function QuickAddDialog({
  categories,
  units,
  onApply,
}: QuickAddDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? "");
  const [unitId, setUnitId] = useState(units[0]?.id ?? "");
  const [error, setError] = useState("");

  function handleApply() {
    const trimmedName = name.trim();

    if (!trimmedName || !categoryId || !unitId) {
      setError("Vyplňte názov, kategóriu aj jednotku.");
      return;
    }

    onApply({
      name: trimmedName,
      categoryId,
      unitId,
    });

    setName("");
    setCategoryId(categories[0]?.id ?? "");
    setUnitId(units[0]?.id ?? "");
    setError("");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="link"
            className="h-auto px-0 text-sm text-primary"
          />
        }
      >
        ...pridaj novú položku
      </DialogTrigger>
      <DialogContent className="rounded-[28px] p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle>Pridať novú položku</DialogTitle>
          <DialogDescription>
            Vyplňte názov, kategóriu a jednotku pre novú položku.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 px-6 pb-2">
          <Input
            placeholder="Názov položky"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <select
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={unitId}
            onChange={(event) => setUnitId(event.target.value)}
            className="h-12 w-full rounded-2xl border border-input bg-background px-4 text-sm outline-none"
          >
            {units.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </select>
          {error ? (
            <p className="rounded-2xl border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {error}
            </p>
          ) : null}
        </div>
        <DialogFooter className="rounded-b-[28px]">
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            Zrušiť
          </Button>
          <Button type="button" onClick={handleApply}>
            Použiť
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
