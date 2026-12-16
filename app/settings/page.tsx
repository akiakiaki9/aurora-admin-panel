"use client";

import Shell from "../../components/Shell";
import { FormEvent, useEffect, useState } from "react";

export default function SettingsPage() {
  const [form, setForm] = useState<any>({
    name: "Aurora Premium",
    logo: null,
    description: "",
    phone: "",
    address: "",
  });
  const [restaurant, setRestaurant] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [autoSyncMessage, setAutoSyncMessage] = useState("");
  const [autoSyncSaving, setAutoSyncSaving] = useState(false);
  const [autoSync, setAutoSync] = useState(true);
  const [syncInterval, setSyncInterval] = useState(30);

  useEffect(() => {
    fetch("/api/backend/restaurants/")
      .then((r) => r.json())
      .then((d) => {
        const list = Array.isArray(d) ? d : d.results ?? [];
        if (list[0]) {
          setRestaurant(list[0]);
          setForm(list[0]);
        }
      });
    fetch("/api/backend/settings/auto-sync/")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setAutoSync(!!d.auto_sync_enabled);
          setSyncInterval(d.sync_interval_minutes || 30);
        }
      });
  }, []);

  async function save(e: FormEvent) {
    e.preventDefault();
    const method = restaurant ? "PATCH" : "POST";
    const url = restaurant
      ? `/api/backend/restaurants/${restaurant.id}/`
      : "/api/backend/restaurants/";
    const r = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setMessage(r.ok ? "Настройки сохранены." : "Не удалось сохранить настройки.");
    if (r.ok) {
      const d = await r.json();
      setRestaurant(d);
    }
  }

  async function saveAutoSync(enabled: boolean) {
    if (autoSyncSaving) return;
    setAutoSyncSaving(true);
    setAutoSyncMessage("");
    try {
      const r = await fetch("/api/backend/settings/auto-sync/", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          auto_sync_enabled: enabled,
          sync_interval_minutes: syncInterval,
        }),
      });
      const data = await r.json().catch(() => null);
      if (!r.ok) {
        setAutoSyncMessage(data?.error || data?.detail || "Не удалось сохранить автосинхронизацию.");
        return;
      }
      setAutoSync(!!data.auto_sync_enabled);
      setSyncInterval(data.sync_interval_minutes);
      setAutoSyncMessage("Глобальная автосинхронизация сохранена.");
    } catch {
      setAutoSyncMessage("Не удалось связаться с сервером. Проверьте подключение и повторите попытку.");
    } finally {
      setAutoSyncSaving(false);
    }
  }

  return (
    <Shell>
      <div className="page-heading">
        <div>
          <p className="eyebrow">РЕСТОРАН</p>
          <h1>Настройки</h1>
        </div>
      </div>
      <form className="panel settings-form" onSubmit={save}>
        {message && <div className="alert success">{message}</div>}
        <label>
          Название ресторана
          <input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label>
          Описание
          <textarea value={form.description || ""} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </label>
        <label>
          Телефон
          <input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </label>
        <label>
          Адрес
          <textarea value={form.address || ""} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        </label>
        <label>
          Автосинхронизация всех планшетов
          <select value={autoSync ? "on" : "off"} disabled={autoSyncSaving} onChange={(e) => setAutoSync(e.target.value === "on")}>
            <option value="on">ON</option>
            <option value="off">OFF</option>
          </select>
        </label>
        <label>
          Интервал проверки, минуты
          <input
            type="number"
            min={15}
            max={1440}
            value={syncInterval}
            disabled={autoSyncSaving}
            onChange={(e) => setSyncInterval(Math.max(15, Number(e.target.value) || 30))}
          />
        </label>
        {autoSyncMessage && (
          <div className={`alert ${autoSyncMessage.includes("сохранена") ? "success" : "error"}`} role="status">
            {autoSyncMessage}
          </div>
        )}
        <button
          type="button"
          className="primary"
          disabled={autoSyncSaving}
          onClick={() => saveAutoSync(autoSync)}
        >
          {autoSyncSaving ? "Сохранение…" : "Сохранить автосинхронизацию"}
        </button>
        <button className="primary">Сохранить настройки ресторана</button>
      </form>
    </Shell>
  );
}
