"use client";

import Shell from "../../components/Shell";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { FiEdit2, FiPlus, FiSearch, FiTrash2, FiImage, FiUpload, FiX, FiVideo } from "react-icons/fi";

type Category = { id: number; name_ru: string; is_active: boolean };
type Media = { id: number; media_type: "image"|"video"; file: string; file_url: string; is_primary: boolean };
type Dish = {
  id: number; category: number; category_name: string;
  name_ru: string; name_en: string; name_uz: string;
  description_ru: string; description_en: string; description_uz: string;
  price: string; weight: string; sort_order: number;
  is_active: boolean; is_available: boolean; is_spicy: boolean; is_new: boolean; media: Media[];
};

const emptyDish = {
  category: 0, name_ru: "", name_en: "", name_uz: "",
  description_ru: "", description_en: "", description_uz: "",
  price: "", weight: "", sort_order: 0, is_active: true, is_available: true, is_spicy: false, is_new: false,
};

export default function DishesPage() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sort, setSort] = useState("sort");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState<Dish | null>(null);
  const [form, setForm] = useState<any>(emptyDish);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  async function load(includeCategories = false) {
    const [dishResponse, categoryResponse] = await Promise.all([
      fetch("/api/backend/dishes/"),
      includeCategories ? fetch("/api/backend/categories/") : Promise.resolve(null),
    ]);
    const dishData = await dishResponse.json();
    setDishes(Array.isArray(dishData) ? dishData : dishData.results ?? []);
    if (categoryResponse) {
      const categoryData = await categoryResponse.json();
      const items: Category[] = Array.isArray(categoryData) ? categoryData : categoryData.results ?? [];
      setCategories(items.filter((category) => category.is_active));
    }
    if (editing) {
      const refreshed = (Array.isArray(dishData) ? dishData : dishData.results ?? [])
        .find((dish: Dish) => dish.id === editing.id);
      if (refreshed) setEditing(refreshed);
    }
  }
  useEffect(() => { load(true); }, []);

  const filtered = useMemo(() => {
    let result = dishes.filter((dish) =>
      (!categoryFilter || String(dish.category) === categoryFilter) &&
      `${dish.name_ru} ${dish.name_en} ${dish.name_uz}`.toLowerCase().includes(search.toLowerCase())
    );
    if (sort === "name") result = [...result].sort((a, b) => a.name_ru.localeCompare(b.name_ru));
    if (sort === "price") result = [...result].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "sort") result = [...result].sort((a, b) => a.sort_order - b.sort_order);
    return result;
  }, [dishes, search, categoryFilter, sort]);

  function openCreate() {
    setEditing(null);
    setForm({ ...emptyDish, category: categories[0]?.id ?? 0 });
    setError("");
    setModal(true);
  }
  function openEdit(dish: Dish) {
    setEditing(dish);
    setForm({ ...dish, category: dish.category });
    setError("");
    setModal(true);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    setError("");
    if (!form.name_ru.trim()) return setError("Введите название блюда на русском.");
    if (!form.category) return setError("Выберите категорию.");
    if (Number(form.price) < 0) return setError("Цена не может быть отрицательной.");
    const method = editing ? "PATCH" : "POST";
    const url = editing ? `/api/backend/dishes/${editing.id}/` : "/api/backend/dishes/";
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!response.ok) {
      const data = await response.json();
      setError(data.error || "Не удалось сохранить блюдо.");
      return;
    }
    setModal(false);
    await load();
  }

  async function remove(dish: Dish) {
    if (!confirm(`Удалить блюдо «${dish.name_ru}»?`)) return;
    await fetch(`/api/backend/dishes/${dish.id}/`, { method: "DELETE" });
    await load();
  }

  async function uploadMedia(dishId: number, file: File) {
    if (file.size > 100 * 1024 * 1024) return setError("Размер файла не должен превышать 100 МБ.");
    setUploading(true);
    setError("");
    const formData = new FormData();
    formData.append("dish", String(dishId));
    formData.append("media_type", file.type.startsWith("video") ? "video" : "image");
    formData.append("file", file);
    formData.append("sort_order", "0");
    formData.append("is_primary", "false");
    const response = await fetch("/api/backend/dish-media/", { method: "POST", body: formData });
    if (!response.ok) {
      const data = await response.json();
      setError(data.file?.[0] || data.error || "Не удалось загрузить файл.");
    }
    setUploading(false);
    await load();
  }

  async function deleteMedia(mediaId: number) {
    await fetch(`/api/backend/dish-media/${mediaId}/`, { method: "DELETE" });
    await load();
  }

  async function setPrimaryMedia(mediaId: number) {
    if (!editing) return;
    setUploading(true);
    for (const media of editing.media) {
      await fetch(`/api/backend/dish-media/${media.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_primary: media.id === mediaId }),
      });
    }
    setUploading(false);
    await load();
  }

  return (
    <Shell>
      <div className="page-heading">
        <div><p className="eyebrow">МЕНЮ</p><h1>Блюда</h1></div>
        <button className="primary" onClick={openCreate}><FiPlus /> Добавить блюдо</button>
      </div>
      <div className="toolbar">
        <div className="search"><FiSearch /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск блюд" /></div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}><option value="">Все категории</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name_ru}</option>)}</select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="sort">По порядку</option><option value="name">По названию</option><option value="price">По цене</option></select>
      </div>
      {error && <div className="alert error">{error}</div>}
      <div className="dish-grid">
        {filtered.map((dish) => (
          <article className="dish-card" key={dish.id}>
            <div className="dish-media">
              <DishCardMedia dish={dish} />
            </div>
            <div className="dish-card-body">
              {dish.is_new && <div className="new-ribbon">NEW</div>}
              <div className="dish-title"><div><span>{dish.category_name}</span><h3>{dish.name_ru}</h3></div><b>{dish.price} сум</b></div>
              <div className="badges"><span className={dish.is_available ? "badge success" : "badge"}>{dish.is_available ? "В наличии" : "Нет в наличии"}</span>{dish.is_spicy && <span className="badge">Острое</span>} {!dish.is_active && <span className="badge">Скрыто</span>}</div>
              <div className="card-actions">
                <button onClick={() => openEdit(dish)}><FiEdit2 /> Изменить</button>
                <button className="danger-icon" onClick={() => remove(dish)} aria-label="Удалить"><FiTrash2 /></button>
              </div>
            </div>
          </article>
        ))}
      </div>
      {!filtered.length && <div className="empty-state"><FiCoffeeIcon /><h3>Блюда не найдены</h3><p>Измените фильтр или добавьте новое блюдо.</p></div>}

      {modal && (
        <div className="modal-backdrop">
          <div className="modal wide-modal">
            <div className="modal-head"><div><p className="eyebrow">{editing ? "РЕДАКТИРОВАНИЕ" : "НОВОЕ БЛЮДО"}</p><h2>{editing ? editing.name_ru : "Добавить блюдо"}</h2></div><button className="icon-button" onClick={() => setModal(false)}><FiX /></button></div>
            {error && <div className="alert error">{error}</div>}
            <form onSubmit={save} className="form-grid">
              <label className="span-2">Категория<select value={form.category} onChange={(e) => setForm({ ...form, category: Number(e.target.value) })}><option value="0">Выберите категорию</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name_ru}</option>)}</select></label>
              <label>Название RU<input value={form.name_ru} onChange={(e) => setForm({ ...form, name_ru: e.target.value })} /></label>
              <label>Название EN<input value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} /></label>
              <label>Название UZ<input value={form.name_uz} onChange={(e) => setForm({ ...form, name_uz: e.target.value })} /></label>
              <label>Цена, сум<input type="number" min="0" step="100" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></label>
              <label>Вес / объём<input value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} /></label>
              <label>Порядок<input type="number" min="0" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: Number(e.target.value) })} /></label>
              <label className="span-2">Описание RU<textarea value={form.description_ru} onChange={(e) => setForm({ ...form, description_ru: e.target.value })} /></label>
              <label className="span-2">Описание EN<textarea value={form.description_en} onChange={(e) => setForm({ ...form, description_en: e.target.value })} /></label>
              <label className="span-2">Описание UZ<textarea value={form.description_uz} onChange={(e) => setForm({ ...form, description_uz: e.target.value })} /></label>
              <label className="check"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Активно</label>
              <label className="check"><input type="checkbox" checked={form.is_available} onChange={(e) => setForm({ ...form, is_available: e.target.checked })} /> Доступно</label>
              <label className="check"><input type="checkbox" checked={form.is_spicy} onChange={(e) => setForm({ ...form, is_spicy: e.target.checked })} /> Острое блюдо</label>
              <label className="check new-toggle"><input type="checkbox" checked={form.is_new} onChange={(e) => setForm({ ...form, is_new: e.target.checked })} /> NEW</label>
              {editing && (
                <div className="span-2 media-editor">
                  <div className="section-title"><div><b>Медиа</b><span>Фото и видео</span></div><label className="upload-button"><FiUpload /> Загрузить<input type="file" accept="image/jpeg,image/png,image/webp,video/mp4" disabled={uploading} onChange={(e) => e.target.files?.[0] && uploadMedia(editing.id, e.target.files[0])} /></label></div>
                  <div className="media-list">{editing.media.map((media) => <div className="media-item" key={media.id}>{media.media_type === "video" ? <video src={media.file_url} preload="none" controls /> : <img src={media.file_url} loading="lazy" decoding="async" alt="" />}<button type="button" className={media.is_primary ? "primary-media" : ""} onClick={() => setPrimaryMedia(media.id)} aria-label="Сделать главным">{media.is_primary ? "★" : "☆"}</button><button type="button" onClick={() => deleteMedia(media.id)}><FiTrash2 /></button></div>)}</div>
                </div>
              )}
              <div className="modal-actions span-2"><button type="button" className="secondary" onClick={() => setModal(false)}>Отмена</button><button type="submit" className="primary">{editing ? "Сохранить" : "Создать блюдо"}</button></div>
            </form>
          </div>
        </div>
      )}
    </Shell>
  );
}

function DishCardMedia({ dish }: { dish: Dish }) {
  const [showVideo, setShowVideo] = useState(false);
  const primary = dish.media.find((media) => media.is_primary);
  const image = primary?.media_type === "image"
    ? primary
    : dish.media.find((media) => media.media_type === "image");
  const video = primary?.media_type === "video"
    ? primary
    : dish.media.find((media) => media.media_type === "video");

  return (
    <>
      {showVideo && video ? (
        <video className="dish-card-video" src={video.file_url} preload="metadata" controls />
      ) : image ? (
        <img className="dish-card-image" src={image.file_url} alt={dish.name_ru} loading="lazy" decoding="async" onError={(event) => { event.currentTarget.style.display = "none"; }} />
      ) : (
        <div className="media-placeholder"><FiImage /></div>
      )}
      {video && (
        <button type="button" className="video-preview-toggle" onClick={() => setShowVideo((visible) => !visible)}>
          <FiVideo /> {showVideo ? "Фото" : "Видео"}
        </button>
      )}
    </>
  );
}

function FiCoffeeIcon() { return <FiImage />; }
