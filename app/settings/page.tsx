"use client";

import Shell from "../../components/Shell";
import { FormEvent, useEffect, useState } from "react";

export default function SettingsPage(){
 const [form,setForm]=useState<any>({name:"Aurora Premium",logo:null,description:"",phone:"",address:""}); const [restaurant,setRestaurant]=useState<any>(null); const [message,setMessage]=useState("");
 useEffect(()=>{fetch("/api/backend/restaurants/").then(r=>r.json()).then(d=>{const list=Array.isArray(d)?d:d.results??[];if(list[0]){setRestaurant(list[0]);setForm(list[0]);}})},[]);
 async function save(e:FormEvent){e.preventDefault();const method=restaurant?"PATCH":"POST";const url=restaurant?`/api/backend/restaurants/${restaurant.id}/`:"/api/backend/restaurants/";const r=await fetch(url,{method,headers:{ "Content-Type":"application/json"},body:JSON.stringify(form)});setMessage(r.ok?"Настройки сохранены.":"Не удалось сохранить настройки.");if(r.ok){const d=await r.json();setRestaurant(d);}}
 return <Shell><div className="page-heading"><div><p className="eyebrow">РЕСТОРАН</p><h1>Настройки</h1></div></div><form className="panel settings-form" onSubmit={save}>{message&&<div className="alert success">{message}</div>}<label>Название ресторана<input value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Описание<textarea value={form.description||""} onChange={e=>setForm({...form,description:e.target.value})}/></label><label>Телефон<input value={form.phone||""} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Адрес<textarea value={form.address||""} onChange={e=>setForm({...form,address:e.target.value})}/></label><button className="primary">Сохранить настройки</button></form></Shell>
}
