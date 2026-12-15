"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FiLock, FiUser } from "react-icons/fi";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/backend/auth/csrf/");
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/backend/auth/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Не удалось войти.");
    else router.replace("/");
    setLoading(false);
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-mark">A</div>
        <p className="eyebrow">AURORA PREMIUM</p>
        <h1>Панель управления</h1>
        {error && <div className="alert error">{error}</div>}
        <label>Имя пользователя
          <div className="input-icon"><FiUser /><input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" /></div>
        </label>
        <label>Пароль
          <div className="input-icon"><FiLock /><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></div>
        </label>
        <button className="primary wide" disabled={loading}>{loading ? "Вход…" : "Войти"}</button>
      </form>
    </main>
  );
}
