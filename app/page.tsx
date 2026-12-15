"use client";

import Shell from "../components/Shell";
import { useEffect, useState } from "react";
import Link from "next/link";
import { FiCoffee, FiLayers, FiTablet, FiUploadCloud } from "react-icons/fi";

export default function HomePage() {
  const [status, setStatus] = useState<{ has_changes: boolean; latest_version: number; validation_errors: string[] } | null>(null);
  const [counts, setCounts] = useState({ dishes: 0, categories: 0, devices: 0 });

  useEffect(() => {
    Promise.all([
      fetch("/api/backend/publish/status/").then((r) => r.json()),
      fetch("/api/backend/dishes/?page_size=1").then((r) => r.json()),
      fetch("/api/backend/categories/?page_size=1").then((r) => r.json()),
      fetch("/api/backend/devices/?page_size=1").then((r) => r.json()),
    ]).then(([publish, dishes, categories, devices]) => {
      setStatus(publish);
      setCounts({
        dishes: dishes.count ?? (Array.isArray(dishes) ? dishes.length : 0),
        categories: categories.count ?? (Array.isArray(categories) ? categories.length : 0),
        devices: devices.count ?? (Array.isArray(devices) ? devices.length : 0),
      });
    });
  }, []);

  return (
    <Shell>
      <div className="page-heading">
        <div><p className="eyebrow">ОБЗОР</p><h1>Главная</h1></div>
      </div>
      <section className={status?.has_changes ? "publish-banner pending" : "publish-banner"}>
        <div>
          <p className="eyebrow">{status?.has_changes ? "ТРЕБУЕТСЯ ПУБЛИКАЦИЯ" : "МЕНЮ АКТУАЛЬНО"}</p>
          <h2>{status?.has_changes ? "Есть неопубликованные изменения" : "Все планшеты получают актуальное меню"}</h2>
          <span>Текущая опубликованная версия: {status?.latest_version ?? 0}</span>
        </div>
        <Link className="primary" href="/publications"><FiUploadCloud />{status?.has_changes ? "Проверить и опубликовать" : "История публикаций"}</Link>
      </section>
      <section className="stats-grid">
        <Link className="stat-card" href="/dishes"><FiCoffee /><div><b>{counts.dishes}</b><span>Блюд</span></div></Link>
        <Link className="stat-card" href="/categories"><FiLayers /><div><b>{counts.categories}</b><span>Категорий</span></div></Link>
        <Link className="stat-card" href="/devices"><FiTablet /><div><b>{counts.devices}</b><span>Планшетов</span></div></Link>
      </section>
    </Shell>
  );
}
