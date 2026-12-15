"use client";

import Shell from "../../components/Shell";
import { useEffect, useState } from "react";
import { FiClock } from "react-icons/fi";

export default function HistoryPage(){
 const [logs,setLogs]=useState<any[]>([]);
 useEffect(()=>{fetch("/api/backend/audit/").then(r=>r.json()).then(d=>setLogs(Array.isArray(d)?d:d.results??[]));},[]);
 return <Shell><div className="page-heading"><div><p className="eyebrow">ЖУРНАЛ</p><h1>История действий</h1></div></div><div className="timeline">{logs.map(log=><article key={log.id}><div className="timeline-icon"><FiClock/></div><div><div className="timeline-head"><b>{log.user||"Система"}</b><span>{new Date(log.created_at).toLocaleString("ru-RU")}</span></div><p>{log.action==="publish"?"Опубликовал меню":log.action==="create"?"Создал запись":log.action==="update"?"Изменил запись":log.action==="delete"?"Удалил запись":log.action==="disable"?"Отключил устройство":"Выполнил действие"} · {log.entity_type} #{log.entity_id}</p></div></article>)}</div>{!logs.length&&<div className="empty-state"><FiClock/><h3>Действий пока нет</h3></div>}</Shell>
}
