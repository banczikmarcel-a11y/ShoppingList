import nodemailer from "nodemailer";

import type { AppUser } from "@/lib/repositories/app-users-repository";
import type { ShoppingItemWithRelations } from "@/lib/repositories/shopping-items-repository";

type NewShoppingItemNotificationInput = {
  recipients: AppUser[];
  author: AppUser;
  newItem: ShoppingItemWithRelations;
  activeItems: ShoppingItemWithRelations[];
};

export type ShoppingItemNotificationPayload = {
  recipients: AppUser[];
  author: AppUser;
  newItem: ShoppingItemWithRelations;
  activeItems: ShoppingItemWithRelations[];
};

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("sk-SK", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

function formatUserLabel(user: Pick<AppUser, "display_name" | "email">) {
  return user.display_name ?? user.email;
}

function formatQuantity(item: ShoppingItemWithRelations) {
  return `${item.quantity} ${item.unit?.name ?? "ks"}`;
}

function buildShoppingListEmailHtml({
  author,
  newItem,
  activeItems,
}: Omit<NewShoppingItemNotificationInput, "recipients">) {
  const authorLabel = escapeHtml(formatUserLabel(author));
  const categoryLabel = escapeHtml(newItem.category?.name ?? "Bez kategorie");
  const createdAtLabel = escapeHtml(formatDateTime(newItem.created_at));

  const listRows = activeItems
    .map((item) => {
      const itemName = escapeHtml(item.name);
      const itemCategory = escapeHtml(item.category?.name ?? "Bez kategorie");
      const itemQuantity = escapeHtml(formatQuantity(item));
      const itemCreatedAt = escapeHtml(formatDateTime(item.created_at));

      return `
        <tr>
          <td style="padding:14px 16px;border-bottom:1px solid #eef2f7;font-weight:600;color:#0f172a;">${itemName}</td>
          <td style="padding:14px 16px;border-bottom:1px solid #eef2f7;color:#334155;">${itemQuantity}</td>
          <td style="padding:14px 16px;border-bottom:1px solid #eef2f7;color:#334155;">${itemCategory}</td>
          <td style="padding:14px 16px;border-bottom:1px solid #eef2f7;color:#64748b;">${itemCreatedAt}</td>
        </tr>
      `;
    })
    .join("");

  return `
    <div style="margin:0;padding:32px;background:linear-gradient(180deg,#f8fafc,#eef2ff);font-family:Arial,sans-serif;color:#111827;">
      <div style="max-width:760px;margin:0 auto;background:#ffffff;border-radius:28px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 24px 60px rgba(15,23,42,0.08);">
        <div style="padding:28px 28px 20px;background:radial-gradient(circle at top left,#2563eb,#1d4ed8 45%,#0f172a 100%);color:#ffffff;">
          <p style="margin:0 0 10px;font-size:12px;letter-spacing:0.28em;text-transform:uppercase;opacity:0.86;">Shopping List</p>
          <h1 style="margin:0;font-size:30px;line-height:1.15;">Nová položka na nákupnom zozname</h1>
          <p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:rgba(255,255,255,0.86);">
            Rodinný nákupný zoznam sa práve aktualizoval. Nižšie nájdete novú položku aj celý aktuálny prehľad.
          </p>
        </div>
        <div style="padding:28px;">
          <p style="margin:0 0 18px;font-size:16px;line-height:1.7;color:#1e293b;">
            Používateľ <strong>${authorLabel}</strong> pridal novú položku do spoločného zoznamu.
          </p>
          <div style="margin:0 0 28px;padding:20px;border:1px solid #bfdbfe;border-radius:22px;background:linear-gradient(180deg,#eff6ff,#f8fafc);">
            <p style="margin:0 0 12px;font-size:20px;font-weight:700;color:#0f172a;">${escapeHtml(newItem.name)}</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px 14px;">
              <span style="display:inline-block;padding:8px 12px;border-radius:999px;background:#dbeafe;color:#1d4ed8;font-size:13px;font-weight:600;">Množstvo: ${escapeHtml(formatQuantity(newItem))}</span>
              <span style="display:inline-block;padding:8px 12px;border-radius:999px;background:#dcfce7;color:#166534;font-size:13px;font-weight:600;">Kategória: ${categoryLabel}</span>
              <span style="display:inline-block;padding:8px 12px;border-radius:999px;background:#f1f5f9;color:#334155;font-size:13px;font-weight:600;">Vytvorené: ${createdAtLabel}</span>
            </div>
          </div>

          <h2 style="margin:0 0 14px;font-size:22px;color:#0f172a;">Aktuálny nákupný zoznam</h2>
          <table style="width:100%;border-collapse:collapse;border:1px solid #e2e8f0;border-radius:22px;overflow:hidden;background:#ffffff;">
            <thead>
              <tr style="background:#f8fafc;text-align:left;">
                <th style="padding:14px 16px;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#64748b;">Položka</th>
                <th style="padding:14px 16px;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#64748b;">Množstvo</th>
                <th style="padding:14px 16px;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#64748b;">Kategória</th>
                <th style="padding:14px 16px;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#64748b;">Vytvorené</th>
              </tr>
            </thead>
            <tbody>${listRows}</tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function buildShoppingListEmailText({
  author,
  newItem,
  activeItems,
}: Omit<NewShoppingItemNotificationInput, "recipients">) {
  const activeList = activeItems
    .map(
      (item) =>
        `- ${item.name} | ${formatQuantity(item)} | ${item.category?.name ?? "Bez kategorie"} | ${formatDateTime(item.created_at)}`,
    )
    .join("\n");

  return [
    `Pouzivatel ${formatUserLabel(author)} pridal novu polozku.`,
    "",
    `Nova polozka: ${newItem.name}`,
    `Mnozstvo: ${formatQuantity(newItem)}`,
    `Kategoria: ${newItem.category?.name ?? "Bez kategorie"}`,
    `Vytvorene: ${formatDateTime(newItem.created_at)}`,
    "",
    "Aktualny nakupny zoznam:",
    activeList,
  ].join("\n");
}

function getEmailConfig() {
  return {
    host: process.env.SMTP_HOST ?? "",
    port: Number(process.env.SMTP_PORT ?? 0),
    user: process.env.SMTP_USER ?? "",
    password: process.env.SMTP_PASSWORD ?? "",
    from: process.env.SMTP_FROM_EMAIL ?? "",
    rejectUnauthorized:
      (process.env.SMTP_TLS_REJECT_UNAUTHORIZED ?? "true").toLowerCase() !==
      "false",
  };
}

export function isEmailNotificationsConfigured() {
  const { host, port, user, password, from } = getEmailConfig();
  return Boolean(host && port && user && password && from);
}

async function sendNewShoppingItemEmailNotification(
  input: ShoppingItemNotificationPayload,
) {
  if (!input.recipients.length || !isEmailNotificationsConfigured()) {
    return;
  }

  const { host, port, user, password, from, rejectUnauthorized } =
    getEmailConfig();
  const to = input.recipients.map((user) => user.email);
  const html = buildShoppingListEmailHtml(input);
  const text = buildShoppingListEmailText(input);

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass: password,
    },
    tls: {
      rejectUnauthorized,
    },
  });

  await transporter.sendMail({
    from,
    to,
    subject: "ShoppingList - nová položka na nákup",
    html,
    text,
  });
}

async function sendPushShoppingItemNotification(
  _input: ShoppingItemNotificationPayload,
) {
  // Rezervované pre budúcu push notifikáciu.
}

async function createInAppShoppingItemNotification(
  _input: ShoppingItemNotificationPayload,
) {
  // Rezervované pre budúce interné notifikácie v aplikácii.
}

export async function sendShoppingItemNotifications(
  input: ShoppingItemNotificationPayload,
) {
  const recipients = input.recipients.filter(
    (recipient) => recipient.id !== input.author.id,
  );

  if (!recipients.length) {
    return;
  }

  const nextPayload = {
    ...input,
    recipients,
  };

  await sendNewShoppingItemEmailNotification(nextPayload);
  await sendPushShoppingItemNotification(nextPayload);
  await createInAppShoppingItemNotification(nextPayload);
}
