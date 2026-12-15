"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import {
  FiGrid, FiCoffee, FiLayers, FiTablet, FiUploadCloud,
  FiClock, FiSettings, FiLogOut, FiMenu,
} from "react-icons/fi";

const navigation = [
  { href: "/", label: "Главная", icon: FiGrid },
  { href: "/dishes", label: "Блюда", icon: FiCoffee },
  { href: "/categories", label: "Категории", icon: FiLayers },
  { href: "/devices", label: "Планшеты", icon: FiTablet },
  { href: "/publications", label: "Публикации", icon: FiUploadCloud },
  { href: "/history", label: "История действий", icon: FiClock },
  { href: "/settings", label: "Настройки", icon: FiSettings },
];

export default function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/backend/auth/me/")
      .then((response) => {
        if (response.status === 401 || response.status === 403) router.replace("/login");
      })
      .catch(() => router.replace("/login"));
  }, [router]);

  async function logout() {
    await fetch("/api/backend/auth/logout/", { method: "POST" });
    router.replace("/login");
  }

  return (
    <div className="shell">
      <aside className={open ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brand-mark">A</div>
          <div><b>AURORA</b><span>ADMIN</span></div>
        </div>
        <nav>
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link key={item.href} href={item.href} className={active ? "nav-link active" : "nav-link"} onClick={() => setOpen(false)}>
                <Icon />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <button className="logout" onClick={logout}><FiLogOut /><span>Выйти</span></button>
      </aside>
      {open && <button className="sidebar-backdrop" aria-label="Закрыть меню" onClick={() => setOpen(false)} />}
      <main>
        <header className="topbar">
          <button className="menu-button" onClick={() => setOpen(true)} aria-label="Открыть меню"><FiMenu /></button>
          <div className="topbar-title">Премиальный ресторан</div>
        </header>
        <div className="content">{children}</div>
      </main>
    </div>
  );
}
