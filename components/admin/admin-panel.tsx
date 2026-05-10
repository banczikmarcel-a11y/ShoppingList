"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getCategoryColorClasses } from "@/lib/shopping/category-colors";
import { cn } from "@/lib/utils";

type Category = {
  id: string;
  name: string;
  slug: string;
  color_token: string;
  is_active: boolean;
};

type Unit = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
};

type AppUser = {
  id: string;
  email: string;
  display_name: string | null;
  is_active: boolean;
  is_admin: boolean;
  notify_by_email?: boolean;
};

type AdminPanelProps = {
  categories: Category[];
  units: Unit[];
  users: AppUser[];
};

const colorOptions = ["emerald", "sky", "amber", "rose", "violet", "stone"];

export function AdminPanel({ categories, units, users }: AdminPanelProps) {
  const router = useRouter();
  const [categoryName, setCategoryName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [categoryColor, setCategoryColor] = useState("stone");
  const [unitName, setUnitName] = useState("");
  const [unitSlug, setUnitSlug] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function runRequest(input: RequestInfo, init: RequestInit, success: string) {
    setIsPending(true);
    setFeedback("");

    try {
      const response = await fetch(input, init);
      const result = (await response.json()) as { error?: string };

      if (!response.ok) {
        setFeedback(result.error ?? "Operacia sa nepodarila.");
        toast.error(result.error ?? "Operacia sa nepodarila.");
        return;
      }

      setFeedback(success);
      toast.success(success);
      router.refresh();
    } catch {
      setFeedback("Operacia sa nepodarila.");
      toast.error("Operacia sa nepodarila.");
    } finally {
      setIsPending(false);
    }
  }

  async function handleCreateCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runRequest(
      "/api/admin/categories",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: categoryName.trim(),
          slug: categorySlug.trim().toLowerCase(),
          colorToken: categoryColor,
        }),
      },
      "Kategoria bola vytvorena.",
    );
    setCategoryName("");
    setCategorySlug("");
    setCategoryColor("stone");
  }

  async function handleCreateUnit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runRequest(
      "/api/admin/units",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: unitName.trim(),
          slug: unitSlug.trim().toLowerCase(),
        }),
      },
      "Jednotka bola vytvorena.",
    );
    setUnitName("");
    setUnitSlug("");
  }

  async function handleCreateUser(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await runRequest(
      "/api/admin/users",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: userEmail.trim().toLowerCase(),
        }),
      },
      "Používateľ bol vytvorený.",
    );
    setFirstName("");
    setLastName("");
    setUserEmail("");
  }

  return (
    <div className="grid gap-4">
      {feedback ? (
        <p className="rounded-2xl border border-border/70 bg-background/80 px-4 py-3 text-sm">
          {feedback}
        </p>
      ) : null}

      <section id="categories" className="grid gap-4 scroll-mt-28">
        <Card className="border-0 bg-card/92">
          <CardHeader>
            <CardTitle>Kategorie</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="mb-4 space-y-3" onSubmit={handleCreateCategory}>
              <Input
                placeholder="Nazov kategorie"
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
              />
              <Input
                placeholder="slug-kategorie"
                value={categorySlug}
                onChange={(event) => setCategorySlug(event.target.value)}
              />
              <select
                value={categoryColor}
                onChange={(event) => setCategoryColor(event.target.value)}
                className="h-10 w-full rounded-xl border border-input bg-background px-3 text-sm"
              >
                {colorOptions.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>
              <Button type="submit" disabled={isPending} className="w-full">
                Pridat kategoriu
              </Button>
            </form>

            <div className="grid gap-3">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="rounded-2xl border border-border/70 bg-background/80 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={cn(
                            "rounded-full border px-3 py-1",
                            getCategoryColorClasses(category.color_token),
                          )}
                        >
                          {category.name}
                        </Badge>
                        <Badge variant="secondary">{category.slug}</Badge>
                        <Badge variant={category.is_active ? "secondary" : "outline"}>
                          {category.is_active ? "Aktivna" : "Neaktivna"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <select
                        defaultValue={category.color_token}
                        className="h-10 rounded-xl border border-input bg-background px-3 text-sm"
                        onChange={(event) =>
                          void runRequest(
                            "/api/admin/categories",
                            {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: category.id,
                                colorToken: event.target.value,
                                isActive: category.is_active,
                              }),
                            },
                            "Farba kategorie bola upravena.",
                          )
                        }
                      >
                        {colorOptions.map((color) => (
                          <option key={color} value={color}>
                            {color}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          void runRequest(
                            "/api/admin/categories",
                            {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                id: category.id,
                                colorToken: category.color_token,
                                isActive: !category.is_active,
                              }),
                            },
                            "Stav kategorie bol upraveny.",
                          )
                        }
                      >
                        {category.is_active ? "Deaktivovat" : "Aktivovat"}
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      <section id="units" className="grid gap-4 scroll-mt-28 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-0 bg-card/92">
          <CardHeader>
            <CardTitle>Jednotky</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {units.map((unit) => (
              <div
                key={unit.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/80 p-4"
              >
                <div>
                  <p className="font-medium">{unit.name}</p>
                  <p className="text-sm text-muted-foreground">{unit.slug}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    void runRequest(
                      "/api/admin/units",
                      {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          id: unit.id,
                          isActive: !unit.is_active,
                        }),
                      },
                      "Stav jednotky bol upraveny.",
                    )
                  }
                >
                  {unit.is_active ? "Deaktivovat" : "Aktivovat"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-0 bg-card/92">
          <CardHeader>
            <CardTitle>Pridat jednotku</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-3" onSubmit={handleCreateUnit}>
              <Input
                placeholder="Nazov jednotky"
                value={unitName}
                onChange={(event) => setUnitName(event.target.value)}
              />
              <Input
                placeholder="slug-jednotky"
                value={unitSlug}
                onChange={(event) => setUnitSlug(event.target.value)}
              />
              <Button type="submit" disabled={isPending} className="w-full">
                Pridat jednotku
              </Button>
            </form>
          </CardContent>
        </Card>
      </section>

      <section id="users" className="grid gap-4 scroll-mt-28 xl:grid-cols-[1.2fr_0.8fr]">
      <Card className="border-0 bg-card/92">
        <CardHeader>
          <CardTitle>Používatelia</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {users.map((user) => (
            <div
              key={user.id}
              className="rounded-2xl border border-border/70 bg-background/80 p-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium">{user.display_name ?? user.email}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <p className="text-sm text-muted-foreground">
                    E-mailové notifikácie: {user.notify_by_email ? "Zapnuté" : "Vypnuté"}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      void runRequest(
                        `/api/admin/users/${user.id}`,
                        {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            isActive: !user.is_active,
                            isAdmin: user.is_admin,
                          }),
                        },
                        "Stav pouzivatela bol upraveny.",
                      )
                    }
                  >
                    {user.is_active ? "Deaktivovat" : "Aktivovat"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      void runRequest(
                        `/api/admin/users/${user.id}`,
                        {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            isActive: user.is_active,
                            isAdmin: !user.is_admin,
                          }),
                        },
                        "Admin rola bola upravena.",
                      )
                    }
                  >
                    {user.is_admin ? "Odobrat admina" : "Spravit admina"}
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-0 bg-card/92">
        <CardHeader>
          <CardTitle>Pridať používateľa</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={handleCreateUser}>
            <Input
              placeholder="Meno"
              value={firstName}
              onChange={(event) => setFirstName(event.target.value)}
            />
            <Input
              placeholder="Priezvisko"
              value={lastName}
              onChange={(event) => setLastName(event.target.value)}
            />
            <Input
              placeholder="E-mail pre prihlasenie"
              type="email"
              value={userEmail}
              onChange={(event) => setUserEmail(event.target.value)}
            />
            <Button type="submit" disabled={isPending} className="w-full">
              Pridať používateľa
            </Button>
          </form>
        </CardContent>
      </Card>
      </section>
    </div>
  );
}
