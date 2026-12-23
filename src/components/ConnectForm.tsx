"use client";

import { useState } from "react";
import type { ConnectionStatus } from "@/lib/types";

export function ConnectForm({ initial }: { initial: ConnectionStatus }) {
  const [status, setStatus] = useState(initial);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(formData: FormData) {
    setPending(true);
    setMessage(null);
    const response = await fetch("/api/connection", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: String(formData.get("clientId") || ""),
        clientSecret: String(formData.get("clientSecret") || ""),
        refreshToken: String(formData.get("refreshToken") || ""),
        accessToken: String(formData.get("accessToken") || ""),
        region: String(formData.get("region") || "eu"),
        vin: String(formData.get("vin") || ""),
        sync: true,
      }),
    });
    const json = await response.json();
    setPending(false);
    if (json.connection) setStatus(json.connection);
    setMessage(json.error || "Gespeichert. Bei gültigen Tokens wurde das Fahrzeug synchronisiert.");
  }

  return (
    <form action={onSubmit} className="card space-y-4 p-5">
      <div className="flex flex-wrap gap-2">
        <span className="chip bg-[var(--bg)] text-[var(--purple)]">
          {status.mode === "live" ? "Live" : "Demo"}
        </span>
        <span className="chip bg-[var(--bg)] text-[var(--muted)]">Region {status.region}</span>
      </div>
      <Field name="clientId" label="Tesla Client-ID" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />
      <Field name="clientSecret" label="Tesla Client Secret" type="password" />
      <Field name="refreshToken" label="Refresh-Token" type="password" />
      <Field name="accessToken" label="Access-Token (optional)" type="password" />
      <label className="block">
        <span className="text-sm font-extrabold">Region</span>
        <select
          name="region"
          defaultValue={status.region}
          className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 font-bold"
        >
          <option value="eu">Europa</option>
          <option value="na">Nordamerika</option>
          <option value="apac">Asien-Pazifik</option>
        </select>
      </label>
      <Field name="vin" label="VIN (optional)" />
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-2xl bg-[var(--purple)] px-4 py-3 font-extrabold text-white disabled:opacity-60"
      >
        {pending ? "Verbinde…" : "Speichern und synchronisieren"}
      </button>
      {status.lastError ? <p className="text-sm font-bold text-red-500">{status.lastError}</p> : null}
      {message ? <p className="text-sm font-bold text-[var(--muted)]">{message}</p> : null}
    </form>
  );
}

function Field({
  name,
  label,
  type = "text",
  placeholder,
}: {
  name: string;
  label: string;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-extrabold">{label}</span>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 py-3 font-bold outline-none focus:border-[var(--purple)]"
      />
    </label>
  );
}
