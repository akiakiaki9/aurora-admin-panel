"use client";

import Shell from "../../components/Shell";
import { FormEvent, useEffect, useState } from "react";
import { FiPlus, FiEdit2, FiTrash2, FiLayers, FiX } from "react-icons/fi";

type Category = { id:number; name_ru:string; name_en:string; name_uz:string; description_ru:string; description_en:string; description_uz:string; sort_order:number; is_active:boolean };
const empty = { name_ru:"", name_en:"", name_uz:"", description_ru:"", description_en:"", description_uz:"", sort_order:0, is_active:true };

export default function CategoriesPage() {
  const [categories,setCategories]=useState<Category[]>([]);
  const [modal,setModal]=useState(false);
  const [editing,setEditing]=useState<Category|null>(null);
  const [form,setForm]=useState<any>(empty);
  const [error,setError]=useState("");
  async function load(){ const r=await fetch("/api/backend/categories/"); const d=await r.json(); setCategories(Array.isArray(d)?d:d.results??[]); }
  useEffect(()=>{load()},[]);
  function open(item?:Category){ setEditing(item??null); setForm(item?{...item}:empty); setError(""); setModal(true); }
  async function save(e:FormEvent){ e.preventDefault(); if(!form.name_ru.trim())return setError("Введите название категории."); const r=await fetch(editing?`/api/backend/categories/${editing.id}/`:"/api/backend/categories/",{method:editing?"PATCH":"POST",headers:{ "Content-Type":"application/json"},body:JSON.stringify(form)}); if(!r.ok){const d=await r.json();return setError(d.error||"Не удалось сохранить категорию.");} setModal(false); await load(); }
  async function remove(item:Category){ if(!confirm(`Удалить категорию «${item.name_ru}»?`))return; const r=await fetch(`/api/backend/categories/${item.id}/`,{method:"DELETE"}); if(!r.ok){const d=await r.json();setError(d.detail||"Категория содержит блюда и не может быть удалена.");} await load(); }

  return <Shell>
    <div className="page-heading"><div><p className="eyebrow">СТРУКТУРА МЕНЮ</p><h1>Категории</h1></div><button className="primary" onClick={()=>open()}><FiPlus/> Добавить категорию</button></div>
    {error&&<div className="alert error">{error}</div>}
    <div className="category-list">{categories.map((item)=><article className="category-row" key={item.id}><div className="category-icon"><FiLayers/></div><div className="category-name"><b>{item.name_ru}</b><span>{item.name_en||"—"} · {item.name_uz||"—"}</span></div><span className={item.is_active?"badge success":"badge"}>{item.is_active?"Активна":"Скрыта"}</span><b className="sort-number">{item.sort_order}</b><div className="row-actions"><button onClick={()=>open(item)}><FiEdit2/></button><button className="danger-icon" onClick={()=>remove(item)}><FiTrash2/></button></div></article>)}</div>
    {!categories.length&&<div className="empty-state"><FiLayers/><h3>Категорий пока нет</h3></div>}
    {modal&&<div className="modal-backdrop"><div className="modal"><div className="modal-head"><div><p className="eyebrow">{editing?"РЕДАКТИРОВАНИЕ":"НОВАЯ КАТЕГОРИЯ"}</p><h2>{editing?.name_ru||"Категория"}</h2></div><button className="icon-button" onClick={()=>setModal(false)}><FiX/></button></div>{error&&<div className="alert error">{error}</div>}<form className="form-grid" onSubmit={save}><label>Название RU<input value={form.name_ru} onChange={e=>setForm({...form,name_ru:e.target.value})}/></label><label>Название EN<input value={form.name_en} onChange={e=>setForm({...form,name_en:e.target.value})}/></label><label>Название UZ<input value={form.name_uz} onChange={e=>setForm({...form,name_uz:e.target.value})}/></label><label>Порядок<input type="number" min="0" value={form.sort_order} onChange={e=>setForm({...form,sort_order:Number(e.target.value)})}/></label><label className="span-2">Описание RU<textarea value={form.description_ru} onChange={e=>setForm({...form,description_ru:e.target.value})}/></label><label className="span-2">Описание EN<textarea value={form.description_en} onChange={e=>setForm({...form,description_en:e.target.value})}/></label><label className="span-2">Описание UZ<textarea value={form.description_uz} onChange={e=>setForm({...form,description_uz:e.target.value})}/></label><label className="check span-2"><input type="checkbox" checked={form.is_active} onChange={e=>setForm({...form,is_active:e.target.checked})}/> Активна</label><div className="modal-actions span-2"><button type="button" className="secondary" onClick={()=>setModal(false)}>Отмена</button><button className="primary">Сохранить</button></div></form></div></div>}
  </Shell>;
}
