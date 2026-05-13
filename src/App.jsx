import React, { useState, useEffect, useCallback, useMemo } from "react";
import { listenData, writeData } from "./firebase";
import { PAPER_LEVELS, MACHINE_STATUS, PRIORITIES, TASK_TYPES, TASK_STATUS, ROLES, INSTALL_STATUS, AVATAR_COLORS, DEFAULT_USERS, DEFAULT_TASKS, DEFAULT_MACHINES, DEFAULT_CLIENTS, DEFAULT_INSTALLATIONS, DEFAULT_STOCK, DEFAULT_CONSUMABLES, DEFAULT_ZONES } from "./data";

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const td = () => new Date().toISOString().slice(0, 10);
const rcol = r => { if (r == null) return null; if (r <= 60) return "#EF4444"; if (r <= 80) return "#F59E0B"; return "#22C55E"; };
const SUPER_ADMIN = "u0";
const THEMES = {
  dark: { bg: "#0B1222", bg2: "#0F1729", bg3: "#1A2337", border: "#1E293B", text: "#E2E8F0", text2: "#94A3B8", text3: "#475569", card: "#131D30", input: "#0F1729", inputBorder: "#1E293B", accent: "#3B82F6" },
  light: { bg: "#F8FAFC", bg2: "#FFFFFF", bg3: "#F1F5F9", border: "#E2E8F0", text: "#0F172A", text2: "#64748B", text3: "#94A3B8", card: "#FFFFFF", input: "#F8FAFC", inputBorder: "#CBD5E1", accent: "#3B82F6" },
};

/* ── UI ── */
function Modal({ children, onClose, T }) {
  return (<div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 999, padding: 12 }}>
    <div onClick={e => e.stopPropagation()} style={{ background: T.card, borderRadius: 12, padding: 24, width: "100%", maxWidth: 520, maxHeight: "90vh", overflow: "auto", border: `1px solid ${T.border}`, boxShadow: "0 25px 60px rgba(0,0,0,0.3)" }}>{children}</div>
  </div>);
}
function Av({ user, size = 24 }) { if (!user) return null; return <span title={user.firstName} style={{ width: size, height: size, borderRadius: "50%", background: user.color || "#3B82F6", color: "#fff", display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.42, fontWeight: 700, flexShrink: 0, letterSpacing: "-0.5px" }}>{(user.firstName || "?")[0]}</span>; }
function Tag({ children, color, bg }) { return <span style={{ display: "inline-flex", alignItems: "center", gap: 3, padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 600, background: bg || `${color}12`, color: color || "#64748B", letterSpacing: "0.01em" }}>{children}</span>; }
function Dot({ color, size = 6 }) { return <span style={{ width: size, height: size, borderRadius: "50%", background: color, display: "inline-block", flexShrink: 0 }} />; }
function MC({ options, selected, onChange, T }) {
  const tog = id => onChange(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);
  return (<div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
    <button onClick={() => onChange([])} style={{ padding: "3px 10px", borderRadius: 5, border: !selected.length ? `1.5px solid ${T.accent}` : `1px solid ${T.border}`, background: !selected.length ? `${T.accent}10` : "transparent", color: !selected.length ? T.accent : T.text3, cursor: "pointer", fontSize: 10, fontWeight: 600 }}>Tous</button>
    {options.map(o => { const on = selected.includes(o.id); return <button key={o.id} onClick={() => tog(o.id)} style={{ padding: "3px 10px", borderRadius: 5, border: on ? `1.5px solid ${o.color || T.accent}` : `1px solid ${T.border}`, background: on ? `${o.color || T.accent}12` : "transparent", color: on ? (o.color || T.accent) : T.text3, cursor: "pointer", fontSize: 10, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>{o.icon}{o.label}</button>; })}
  </div>);
}

/* ── Calendar ── */
const DAYS = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
const DAYS_S = ["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"];
const MONTHS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
const SCOLS = [{ id: "urgence", title: "Urgence", color: "#DC2626" }, { id: "pending", title: "En attente", color: "#6C567B" }, { id: "watch", title: "Surveillance", color: "#64748B" }];
const OLD_D = { lundi:0, mardi:1, mercredi:2, jeudi:3, vendredi:4, samedi:5, dimanche:6 };
function gMon(d) { const dt=new Date(d); const dy=dt.getDay(); dt.setDate(dt.getDate()-(dy===0?6:dy-1)); dt.setHours(0,0,0,0); return dt; }
function aD(d,n) { const r=new Date(d); r.setDate(r.getDate()+n); return r; }
function fD(d) { return d.toISOString().slice(0,10); }
function fS(d) { return String(d.getDate()).padStart(2,"0")+"/"+String(d.getMonth()+1).padStart(2,"0"); }
function isT(d) { return fD(d)===fD(new Date()); }
function gWD(m) { return Array.from({length:7},(_,i)=>aD(m,i)); }

function MiniCal({ selected, onSelect, onClose, T }) {
  const [vM,setVM]=useState(new Date(selected).getMonth()); const [vY,setVY]=useState(new Date(selected).getFullYear());
  const sd=new Date(vY,vM,1).getDay(); const st=sd===0?6:sd-1; const dim=new Date(vY,vM+1,0).getDate();
  const cells=[]; for(let i=0;i<st;i++) cells.push(null); for(let i=1;i<=dim;i++) cells.push(i);
  const pM=()=>{if(vM===0){setVM(11);setVY(vY-1);}else setVM(vM-1);}; const nM=()=>{if(vM===11){setVM(0);setVY(vY+1);}else setVM(vM+1);};
  return (
    <div style={{ position:"absolute",top:"100%",left:0,zIndex:100,background:T.card,border:`1px solid ${T.border}`,borderRadius:10,padding:14,boxShadow:"0 12px 40px rgba(0,0,0,0.25)",width:270 }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10 }}>
        <button onClick={()=>setVY(vY-1)} style={{ background:"none",border:"none",cursor:"pointer",color:T.text3,fontSize:12,padding:"4px" }}>‹‹</button>
        <button onClick={pM} style={{ background:"none",border:"none",cursor:"pointer",color:T.text2,fontSize:14,padding:"4px" }}>‹</button>
        <span style={{ fontSize:13,fontWeight:700,color:T.text }}>{MONTHS[vM]} {vY}</span>
        <button onClick={nM} style={{ background:"none",border:"none",cursor:"pointer",color:T.text2,fontSize:14,padding:"4px" }}>›</button>
        <button onClick={()=>setVY(vY+1)} style={{ background:"none",border:"none",cursor:"pointer",color:T.text3,fontSize:12,padding:"4px" }}>››</button>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1,marginBottom:4 }}>{DAYS_S.map(d=><div key={d} style={{ textAlign:"center",fontSize:9,color:T.text3,fontWeight:600,padding:3 }}>{d}</div>)}</div>
      <div style={{ display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:1 }}>{cells.map((day,i)=>{
        if(!day) return <div key={i}/>;
        const dt=new Date(vY,vM,day); const isSel=fD(gMon(dt))===fD(gMon(new Date(selected))); const isNow=isT(dt);
        return <button key={i} onClick={()=>{onSelect(gMon(dt));onClose();}} style={{ padding:"6px 2px",borderRadius:5,border:"none",background:isNow?T.accent:isSel?`${T.accent}15`:"transparent",color:isNow?"#fff":isSel?T.accent:T.text,cursor:"pointer",fontSize:11,fontWeight:isNow||isSel?700:400 }}>{day}</button>;
      })}</div>
      <button onClick={()=>{onSelect(gMon(new Date()));onClose();}} style={{ width:"100%",marginTop:8,padding:"6px",borderRadius:6,border:`1px solid ${T.border}`,background:"transparent",color:T.accent,cursor:"pointer",fontSize:11,fontWeight:600 }}>Semaine actuelle</button>
    </div>
  );
}

/* ── Automation ── */
function useAlerts({ tasks, machines, users, stock, consumables }) {
  return useMemo(() => {
    const a = [];
    machines.forEach(m => {
      if (m.rouleaux != null && m.rouleaux <= 40) a.push({ lvl: "red", msg: `${m.site} — ${m.rouleaux} rouleaux restants` });
      else if (m.rouleaux != null && m.rouleaux <= 70) a.push({ lvl: "orange", msg: `${m.site} — ${m.rouleaux} rouleaux, à surveiller` });
      if (m.rouleaux && m.avgWeekly > 0 && m.rouleaux / m.avgWeekly <= 1) a.push({ lvl: "red", msg: `${m.site} — papier épuisé d'ici ~${Math.ceil(m.rouleaux / m.avgWeekly * 7)}j` });
      if (m.lastCheck) { const d = Math.floor((Date.now()-new Date(m.lastCheck).getTime())/864e5); if (d > 7) a.push({ lvl: "orange", msg: `${m.site} — dernier check il y a ${d}j` }); }
      if (m.status === "hs") a.push({ lvl: "red", msg: `${m.site} — hors service` });
    });
    const urg = tasks.filter(t => t.col === "urgence" && t.status !== "done" && t.status !== "cancelled").length;
    if (urg) a.push({ lvl: "red", msg: `${urg} intervention${urg > 1 ? "s" : ""} urgente${urg > 1 ? "s" : ""}` });
    tasks.filter(t => t.status === "todo" && !t.techId && t.col !== "watch" && t.col !== "pending").forEach(t => a.push({ lvl: "orange", msg: `${t.site} — non assignée` }));
    return a;
  }, [tasks, machines, users, stock, consumables]);
}
function autoComplete(task, machines, stock, consumables, setMachines, setStock, wM, wS) {
  const uM = machines.map(m => m.site === task.site ? { ...m, lastCheck: td(), checkedBy: task.techId } : m);
  setMachines(uM); wM(uM);
  if (task.type?.toLowerCase().includes("papier") && task.techId) {
    const pc = consumables.find(c => c.name.toLowerCase().includes("papier") || c.id === "paper");
    if (pc) { const e = { id: "s" + uid(), techId: task.techId, consoId: pc.id, type: "out", quantity: 1, notes: `Auto: ${task.site}`, date: td() }; const uS = [...stock, e]; setStock(uS); wS(uS); }
  }
}

/* ── Login ── */
function LoginScreen({ users, onLogin, T }) {
  const [email, setEmail] = useState(""); const [pass, setPass] = useState(""); const [err, setErr] = useState("");
  const go = () => { const u = users.find(u => u.email === email && u.password === pass); if (u) onLogin(u); else setErr("Identifiants incorrects"); };
  const I = { width: "100%", padding: "12px 14px", borderRadius: 8, border: `1px solid ${T.inputBorder}`, background: T.input, color: T.text, fontSize: 14, outline: "none", boxSizing: "border-box" };
  return (
    <div style={{ background: T.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui" }}>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: 32, width: "100%", maxWidth: 380, boxShadow: "0 20px 60px rgba(0,0,0,0.15)" }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ width: 48, height: 48, borderRadius: 10, background: T.accent, display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}><span style={{ color: "#fff", fontSize: 22, fontWeight: 800 }}>E</span></div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: T.text }}>Extranet Parc</h1>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: T.text2 }}>Connectez-vous à votre espace</p>
        </div>
        <div style={{ display: "grid", gap: 12 }}>
          <div><label style={{ display: "block", fontSize: 11, color: T.text2, marginBottom: 4, fontWeight: 600 }}>Email</label><input style={I} value={email} onChange={e => { setEmail(e.target.value); setErr(""); }} onKeyDown={e => e.key === "Enter" && go()} /></div>
          <div><label style={{ display: "block", fontSize: 11, color: T.text2, marginBottom: 4, fontWeight: 600 }}>Mot de passe</label><input style={I} type="password" value={pass} onChange={e => { setPass(e.target.value); setErr(""); }} onKeyDown={e => e.key === "Enter" && go()} /></div>
          {err && <div style={{ color: "#EF4444", fontSize: 12, textAlign: "center" }}>{err}</div>}
          <button onClick={go} style={{ padding: "12px", borderRadius: 8, border: "none", background: T.accent, color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>Se connecter</button>
        </div>
      </div>
    </div>
  );
}

/* ── Shared form styles ── */
const mkI = T => ({ width: "100%", padding: "8px 10px", borderRadius: 7, border: `1px solid ${T.inputBorder}`, background: T.input, color: T.text, fontSize: 12.5, outline: "none", boxSizing: "border-box" });
const mkL = () => ({ display: "block", fontSize: 10, color: "#64748B", marginBottom: 3, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" });

/* ── Intervention Form (reusable) ── */
function InterventionForm({ task, machines, clients, users, taskTypes, weekDates, onSave, onCancel, T }) {
  const I = mkI(T); const L = mkL();
  const defCol = fD(new Date());
  const [f, setF] = useState(task || { id: "", col: defCol, site: "", type: "", details: "", rouleaux: null, techId: "", machineId: "", clientId: "", time: "", createdAt: td(), status: "todo", photos: [], notes: "" });
  const u = (k, v) => setF(p => ({ ...p, [k]: v }));
  const selM = mid => { const m = machines.find(x => x.id === mid); if (!m) return u("machineId", ""); const cl = clients.find(c => c.establishment === m.site || c.name === m.site); setF(p => ({ ...p, machineId: mid, site: m.site, clientId: cl?.id || p.clientId, techId: m.checkedBy || p.techId })); };
  const selC = cid => { const cl = clients.find(c => c.id === cid); setF(p => ({ ...p, clientId: cid, site: cl?.establishment || cl?.name || p.site })); };
  const addPh = () => { const url = prompt("URL ou description de la photo :"); if (url?.trim()) setF(p => ({ ...p, photos: [...(p.photos || []), { url: url.trim(), date: td() }] })); };
  const colOpts = weekDates ? [...weekDates.map((d, i) => ({ id: fD(d), l: `${DAYS[i]} ${fS(d)}` })), ...SCOLS.map(s => ({ id: s.id, l: s.title }))] : SCOLS.map(s => ({ id: s.id, l: s.title }));

  return (
    <div style={{ display: "grid", gap: 10 }}>
      <div style={{ padding: "8px 10px", background: `${T.accent}08`, borderRadius: 6, border: `1px solid ${T.accent}15`, fontSize: 11, color: T.accent }}>Sélectionnez une machine pour préremplir automatiquement les champs.</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div><label style={L}>Machine</label><select style={{ ...I, cursor: "pointer" }} value={f.machineId || ""} onChange={e => selM(e.target.value)}><option value="">— Sélectionner</option>{machines.map(m => <option key={m.id} value={m.id}>{m.site}</option>)}</select></div>
        <div><label style={L}>Client</label><select style={{ ...I, cursor: "pointer" }} value={f.clientId || ""} onChange={e => selC(e.target.value)}><option value="">— Sélectionner</option>{clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      </div>
      <div><label style={L}>Site</label><input style={I} value={f.site} onChange={e => u("site", e.target.value)} /></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div><label style={L}>Jour</label><select style={{ ...I, cursor: "pointer" }} value={f.col} onChange={e => u("col", e.target.value)}>{colOpts.map(c => <option key={c.id} value={c.id}>{c.l}</option>)}</select></div>
        <div><label style={L}>Technicien</label><select style={{ ...I, cursor: "pointer" }} value={f.techId} onChange={e => u("techId", e.target.value)}><option value="">Non assigné</option>{users.filter(x => x.role !== "admin").map(x => <option key={x.id} value={x.id}>{x.firstName} {x.lastName || ""}</option>)}</select></div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <div><label style={L}>Type d'intervention</label><select style={{ ...I, cursor: "pointer" }} value={f.type} onChange={e => u("type", e.target.value)}><option value="">— Sélectionner</option>{taskTypes.map(t => <option key={t}>{t}</option>)}</select></div>
        <div><label style={L}>Horaire</label><input style={I} value={f.time} onChange={e => u("time", e.target.value)} placeholder="14h00" /></div>
      </div>
      <div><label style={L}>Description</label><textarea style={{ ...I, minHeight: 48, resize: "vertical", fontFamily: "inherit" }} value={f.details} onChange={e => u("details", e.target.value)} /></div>
      <div><label style={L}>Notes techniques</label><textarea style={{ ...I, minHeight: 36, resize: "vertical", fontFamily: "inherit" }} value={f.notes || ""} onChange={e => u("notes", e.target.value)} /></div>
      <div>
        <label style={L}>Photos ({(f.photos || []).length}) {!(f.photos || []).length && <span style={{ color: "#EF4444" }}>— requis pour validation</span>}</label>
        <button onClick={addPh} style={{ padding: "6px 12px", borderRadius: 6, border: `1px dashed ${T.border}`, background: "transparent", color: T.accent, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>+ Ajouter une photo</button>
        {(f.photos || []).length > 0 && <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 6 }}>{f.photos.map((p, i) => <span key={i} style={{ fontSize: 10, padding: "3px 8px", background: T.bg3, borderRadius: 4, color: T.text2, display: "flex", alignItems: "center", gap: 4 }}>Photo {i + 1} <button onClick={() => setF(prev => ({ ...prev, photos: prev.photos.filter((_, j) => j !== i) }))} style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: 10, padding: 0 }}>×</button></span>)}</div>}
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", paddingTop: 4 }}>
        <button onClick={onCancel} style={{ padding: "8px 18px", borderRadius: 7, border: `1px solid ${T.border}`, background: "transparent", color: T.text2, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>Annuler</button>
        <button onClick={() => { if (!f.site.trim()) return; onSave({ ...f, id: f.id || "t" + uid() }); }} style={{ padding: "8px 22px", borderRadius: 7, border: "none", background: T.accent, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Enregistrer</button>
      </div>
    </div>
  );
}

/* ── Settings ── */
function SettingsPanel({ users, currentUser, onUpdateUsers, taskTypes, onUpdateTypes, consumables, onUpdateConsumables, zones, onUpdateZones, onImpersonate, onClose, theme, setTheme, T }) {
  const [tab, setTab] = useState("users"); const [edit, setEdit] = useState(null); const [showNew, setShowNew] = useState(false);
  const isAdmin = currentUser.role === "admin";
  const I = mkI(T); const L = mkL();
  function UF({ user, onSave, onCancel }) {
    const [f, setF] = useState(user || { id: "", firstName: "", lastName: "", email: "", phone: "", password: "", role: "tech", zone: "", color: AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)] });
    const u = (k, v) => setF(p => ({ ...p, [k]: v }));
    return (<div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><div><label style={L}>Prénom</label><input style={I} value={f.firstName} onChange={e => u("firstName", e.target.value)} /></div><div><label style={L}>Nom</label><input style={I} value={f.lastName} onChange={e => u("lastName", e.target.value)} /></div></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><div><label style={L}>Email</label><input style={I} value={f.email} onChange={e => u("email", e.target.value)} /></div><div><label style={L}>Mot de passe</label><input style={I} value={f.password} onChange={e => u("password", e.target.value)} /></div></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><div><label style={L}>Téléphone</label><input style={I} value={f.phone} onChange={e => u("phone", e.target.value)} /></div><div><label style={L}>Zone</label><select style={{ ...I, cursor: "pointer" }} value={f.zone} onChange={e => u("zone", e.target.value)}><option value="">—</option>{[...new Set(zones.map(z => z.country))].map(c => <optgroup key={c} label={c}>{zones.filter(z => z.country === c).map(z => <option key={z.id} value={z.city + ", " + z.country}>{z.city}</option>)}</optgroup>)}</select></div></div>
      <div><label style={L}>Rôle</label><div style={{ display: "flex", gap: 4 }}>{ROLES.map(r => <button key={r.id} onClick={() => u("role", r.id)} style={{ flex: 1, padding: "8px", borderRadius: 6, border: f.role === r.id ? `2px solid ${r.color}` : `1px solid ${T.border}`, background: f.role === r.id ? `${r.color}10` : "transparent", color: f.role === r.id ? r.color : T.text3, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>{r.label}</button>)}</div></div>
      <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>{AVATAR_COLORS.map(c => <button key={c} onClick={() => u("color", c)} style={{ width: 22, height: 22, borderRadius: "50%", background: c, border: f.color === c ? "3px solid " + T.text : "2px solid transparent", cursor: "pointer" }} />)}</div>
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}><button onClick={onCancel} style={{ padding: "7px 16px", borderRadius: 6, border: `1px solid ${T.border}`, background: "transparent", color: T.text2, cursor: "pointer", fontSize: 12 }}>Annuler</button><button onClick={() => { if (!f.firstName.trim() || !f.email.trim()) return; onSave({ ...f, id: f.id || "u" + uid() }); }} style={{ padding: "7px 18px", borderRadius: 6, border: "none", background: T.accent, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Enregistrer</button></div>
    </div>);
  }
  const saveU = u => { const ex = users.find(x => x.id === u.id); onUpdateUsers(ex ? users.map(x => x.id === u.id ? u : x) : [...users, u]); setEdit(null); setShowNew(false); };
  const tabs = [{ id: "users", l: "Utilisateurs" }];
  if (isAdmin || currentUser.role === "manager") tabs.push({ id: "types", l: "Types" });
  if (isAdmin) { tabs.push({ id: "conso", l: "Consommables" }); tabs.push({ id: "zones", l: "Zones" }); }
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 998, display: "flex", justifyContent: "flex-end" }}>
      <div onClick={e => e.stopPropagation()} style={{ width: "100%", maxWidth: 460, background: T.card, height: "100%", overflow: "auto", borderLeft: `1px solid ${T.border}`, padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}><h2 style={{ margin: 0, fontSize: 17, fontWeight: 800, color: T.text }}>Paramètres</h2><button onClick={onClose} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", color: T.text3 }}>×</button></div>
        <div style={{ marginBottom: 16, padding: 12, background: T.bg3, borderRadius: 8 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: T.text3, marginBottom: 6, textTransform: "uppercase" }}>Apparence</div>
          <div style={{ display: "flex", gap: 6 }}>{[{ id: "dark", l: "Sombre" }, { id: "light", l: "Clair" }].map(t => <button key={t.id} onClick={() => setTheme(t.id)} style={{ flex: 1, padding: "9px", borderRadius: 6, border: theme === t.id ? `2px solid ${T.accent}` : `1px solid ${T.border}`, background: theme === t.id ? `${T.accent}10` : "transparent", color: theme === t.id ? T.accent : T.text3, cursor: "pointer", fontSize: 12, fontWeight: 600 }}>{t.l}</button>)}</div>
        </div>
        {(isAdmin || currentUser.role === "manager") && <div style={{ display: "flex", gap: 3, marginBottom: 12, borderBottom: `1px solid ${T.border}`, paddingBottom: 8 }}>{tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "6px 12px", borderRadius: 6, border: "none", background: tab === t.id ? `${T.accent}10` : "transparent", color: tab === t.id ? T.accent : T.text3, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>{t.l}</button>)}</div>}

        {(isAdmin || currentUser.role === "manager") && tab === "types" && <div>
          <button onClick={() => { const n = prompt("Nom du type :"); if (n?.trim() && !taskTypes.includes(n.trim())) onUpdateTypes([...taskTypes, n.trim()]); }} style={{ width: "100%", padding: "8px", borderRadius: 6, border: `1px dashed ${T.border}`, background: "transparent", color: T.accent, cursor: "pointer", fontSize: 12, fontWeight: 600, marginBottom: 10 }}>+ Ajouter un type</button>
          <div style={{ display: "grid", gap: 4 }}>{taskTypes.map((type, i) => <div key={i} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", background: T.bg3, borderRadius: 6 }}><span style={{ flex: 1, fontSize: 12, fontWeight: 600, color: T.text }}>{type}</span><button onClick={() => { const n = prompt("Renommer :", type); if (n?.trim()) onUpdateTypes(taskTypes.map((t, j) => j === i ? n.trim() : t)); }} style={{ background: `${T.accent}10`, border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", color: T.accent }}>✎</button>{isAdmin && <button onClick={() => { if (confirm("Supprimer ?")) onUpdateTypes(taskTypes.filter((_, j) => j !== i)); }} style={{ background: "rgba(239,68,68,0.08)", border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", color: "#EF4444" }}>×</button>}</div>)}</div>
        </div>}
        {isAdmin && tab === "conso" && <div>
          <button onClick={() => { const n = prompt("Consommable :"); if (!n?.trim()) return; const u2 = prompt("Unité :") || "unités"; onUpdateConsumables([...consumables, { id: "cs" + uid(), name: n.trim(), unit: u2, icon: "•" }]); }} style={{ width: "100%", padding: "8px", borderRadius: 6, border: `1px dashed ${T.border}`, background: "transparent", color: T.accent, cursor: "pointer", fontSize: 12, fontWeight: 600, marginBottom: 10 }}>+ Consommable</button>
          <div style={{ display: "grid", gap: 4 }}>{consumables.map(c => <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", background: T.bg3, borderRadius: 6 }}><div style={{ flex: 1 }}><div style={{ fontSize: 12, fontWeight: 600, color: T.text }}>{c.name}</div><div style={{ fontSize: 10, color: T.text3 }}>{c.unit}</div></div><button onClick={() => { const n = prompt("Renommer :", c.name); if (n?.trim()) onUpdateConsumables(consumables.map(x => x.id === c.id ? { ...x, name: n.trim() } : x)); }} style={{ background: `${T.accent}10`, border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", color: T.accent, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>✎</button><button onClick={() => onUpdateConsumables(consumables.filter(x => x.id !== c.id))} style={{ background: "rgba(239,68,68,0.08)", border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", color: "#EF4444", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button></div>)}</div>
        </div>}
        {isAdmin && tab === "zones" && <div>
          <button onClick={() => { const co = prompt("Pays :"); if (!co?.trim()) return; const ci = prompt("Ville :"); if (!ci?.trim()) return; onUpdateZones([...zones, { id: "z" + uid(), country: co.trim(), city: ci.trim() }]); }} style={{ width: "100%", padding: "8px", borderRadius: 6, border: `1px dashed ${T.border}`, background: "transparent", color: T.accent, cursor: "pointer", fontSize: 12, fontWeight: 600, marginBottom: 10 }}>+ Zone</button>
          {[...new Set(zones.map(z => z.country))].map(co => <div key={co} style={{ marginBottom: 10 }}><div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginBottom: 4 }}>{co}</div><div style={{ display: "grid", gap: 3, paddingLeft: 12 }}>{zones.filter(z => z.country === co).map(z => <div key={z.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", background: T.bg3, borderRadius: 6 }}><span style={{ flex: 1, fontSize: 12, color: T.text }}>{z.city}</span><button onClick={() => { const c = prompt("Renommer :", z.city); if (c?.trim()) onUpdateZones(zones.map(x => x.id === z.id ? { ...x, city: c.trim() } : x)); }} style={{ background: `${T.accent}10`, border: "none", borderRadius: 4, width: 24, height: 24, cursor: "pointer", color: T.accent, fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>✎</button><button onClick={() => onUpdateZones(zones.filter(x => x.id !== z.id))} style={{ background: "rgba(239,68,68,0.08)", border: "none", borderRadius: 4, width: 24, height: 24, cursor: "pointer", color: "#EF4444", fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button></div>)}</div></div>)}
        </div>}
        {tab === "users" && <div>
          {(isAdmin || currentUser.role === "manager") && <button onClick={() => setShowNew(true)} style={{ width: "100%", padding: "8px", borderRadius: 6, border: `1px dashed ${T.border}`, background: "transparent", color: T.accent, cursor: "pointer", fontSize: 12, fontWeight: 600, marginBottom: 10 }}>+ Utilisateur</button>}
          {showNew && <div style={{ marginBottom: 12, padding: 12, background: T.bg3, borderRadius: 8 }}><UF onSave={saveU} onCancel={() => setShowNew(false)} /></div>}
          <div style={{ display: "grid", gap: 6 }}>{users.map(u => { const role = ROLES.find(r => r.id === u.role); return <div key={u.id} style={{ padding: 10, background: T.bg3, borderRadius: 8, borderLeft: `3px solid ${role?.color || T.border}` }}>
            {edit?.id === u.id ? <UF user={u} onSave={saveU} onCancel={() => setEdit(null)} /> : <div style={{ display: "flex", alignItems: "center", gap: 10 }}><Av user={u} size={32} /><div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 13, color: T.text }}>{u.firstName} {u.lastName}</div><div style={{ fontSize: 10, color: T.text2 }}>{isAdmin ? u.email : "••••"} · {role?.label}{u.zone ? ` · ${u.zone}` : ""}</div>{isAdmin && <div style={{ fontSize: 10, color: T.text3, marginTop: 2 }}>Mot de passe : {u.password}</div>}</div>
              <div style={{ display: "flex", gap: 3 }}>
                {isAdmin && u.id !== currentUser.id && <button onClick={() => onImpersonate(u)} title="Vue en tant que" style={{ background: `${T.accent}10`, border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", color: T.accent }}>⊙</button>}
                {(isAdmin || currentUser.role === "manager") && (u.id !== SUPER_ADMIN || currentUser.id === SUPER_ADMIN) && <button onClick={() => setEdit(u)} style={{ background: `${T.accent}10`, border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", color: T.accent }}>✎</button>}
                {isAdmin && u.id !== currentUser.id && u.id !== SUPER_ADMIN && <button onClick={() => { if (confirm(`Supprimer ${u.firstName} ?`)) onUpdateUsers(users.filter(x => x.id !== u.id)); }} style={{ background: "rgba(239,68,68,0.08)", border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center", color: "#EF4444" }}>×</button>}
              </div></div>}
          </div>; })}</div>
        </div>}
      </div>
    </div>
  );
}

/* ── Kanban ── */
function KanbanTab({ tasks, users, clients, machines, taskTypes, currentUser, onUpdate, onComplete, weekDates, T }) {
  const [editTask, setEditTask] = useState(null); const [showNew, setShowNew] = useState(false);
  const [cancelTask, setCancelTask] = useState(null); const [cancelReason, setCancelReason] = useState("");
  const [dragId, setDragId] = useState(null); const [overCol, setOverCol] = useState(null);
  const [fTechs, setFTechs] = useState([]); const [fType, setFType] = useState(""); const [fStatus, setFStatus] = useState("");
  const [search, setSearch] = useState("");
  const uMap = useMemo(() => Object.fromEntries(users.map(u => [u.id, u])), [users]);
  const isTech = currentUser.role === "tech"; const isAdmin = currentUser.role === "admin"; const canEdit = !isTech;
  const weekStrs = useMemo(() => weekDates.map(fD), [weekDates]);
  const rCol = useCallback(c => OLD_D[c] !== undefined ? fD(aD(gMon(new Date()), OLD_D[c])) : c, []);
  const allCols = useMemo(() => [...weekDates.map((d, i) => ({ id: fD(d), title: DAYS[i], sub: fS(d), color: isT(d) ? "#3B82F6" : ["#8B5CF6","#6366F1","#3B82F6","#0EA5E9","#14B8A6","#F59E0B","#F97316"][i], isToday: isT(d) })), ...SCOLS], [weekDates]);
  const I = mkI(T);

  const visible = useMemo(() => tasks.filter(t => {
    const rc2 = rCol(t.col); const inW = weekStrs.includes(rc2) || SCOLS.some(s => s.id === t.col);
    if (!inW) return false; if (isTech && t.techId !== currentUser.id) return false;
    if (fTechs.length && !fTechs.includes(t.techId || "none")) return false;
    if (fType && t.type !== fType) return false; if (fStatus && t.status !== fStatus) return false;
    if (search && !t.site.toLowerCase().includes(search.toLowerCase())) return false; return true;
  }), [tasks, fTechs, fType, fStatus, search, isTech, currentUser.id, weekStrs, rCol]);

  const forCol = useCallback(cid => visible.filter(t => rCol(t.col) === cid || t.col === cid), [visible, rCol]);
  const drop = (e, cid) => { e.preventDefault(); const tid = e.dataTransfer.getData("text/plain"); if (tid) onUpdate(tasks.map(t => t.id === tid ? { ...t, col: cid } : t)); setDragId(null); setOverCol(null); };
  const saveT = t => { const ex = tasks.find(x => x.id === t.id); onUpdate(ex ? tasks.map(x => x.id === t.id ? t : x) : [...tasks, t]); setEditTask(null); setShowNew(false); };
  const delT = id => { if (isAdmin && confirm("Supprimer cette intervention ?")) onUpdate(tasks.filter(t => t.id !== id)); };
  const doCancel = () => { if (!cancelReason.trim()) return; onUpdate(tasks.map(t => t.id === cancelTask.id ? { ...t, status: "cancelled", cancelReason: cancelReason.trim(), cancelledAt: td() } : t)); setCancelTask(null); setCancelReason(""); };
  const togSt = (id, ns) => { const t = tasks.find(x => x.id === id); if (ns === "done" && (!t.photos || !t.photos.length)) { alert("Photo obligatoire pour valider l'intervention."); return; } onUpdate(tasks.map(x => x.id === id ? { ...x, status: ns, ...(ns === "done" ? { completedAt: td() } : {}) } : x)); if (ns === "done" && t) onComplete(t); };
  const techOpts = [...users.filter(u => u.role === "tech").map(u => ({ id: u.id, label: u.firstName, color: u.color, icon: <Av user={u} size={14} /> })), { id: "none", label: "Non assigné", color: "#64748B" }];

  return (
    <div>
      <div style={{ padding: "6px 12px", display: "flex", flexDirection: "column", gap: 5 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
          <input style={{ ...I, maxWidth: 200 }} placeholder="Rechercher un site…" value={search} onChange={e => setSearch(e.target.value)} />
          <select style={{ ...I, maxWidth: 180, fontSize: 11 }} value={fType} onChange={e => setFType(e.target.value)}><option value="">Tous les types</option>{taskTypes.map(t => <option key={t}>{t}</option>)}</select>
          <select style={{ ...I, maxWidth: 140, fontSize: 11 }} value={fStatus} onChange={e => setFStatus(e.target.value)}><option value="">Tous statuts</option>{TASK_STATUS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select>
          <div style={{ flex: 1 }} /><span style={{ fontSize: 10, color: T.text3 }}>{visible.length} intervention{visible.length > 1 ? "s" : ""}</span>
          {canEdit && <button onClick={() => setShowNew(true)} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "7px 16px", color: "#fff", fontWeight: 700, fontSize: 11, cursor: "pointer" }}>+ Intervention</button>}
        </div>
        {!isTech && <MC options={techOpts} selected={fTechs} onChange={setFTechs} T={T} />}
      </div>
      <div style={{ display: "flex", gap: 6, padding: "4px 8px 14px", overflowX: "auto", minHeight: "calc(100vh - 290px)" }}>
        {allCols.map(col => {
          const ct = forCol(col.id); const isO = overCol === col.id; const isU = col.id === "urgence";
          return (<div key={col.id} onDragOver={e => { e.preventDefault(); setOverCol(col.id); }} onDragLeave={() => setOverCol(null)} onDrop={e => drop(e, col.id)}
            style={{ flex: "0 0 210px", minWidth: 210, background: isO ? T.bg3 : isU ? "rgba(220,38,38,0.02)" : col.isToday ? `${T.accent}06` : T.bg2, borderRadius: 8, padding: "6px 6px 10px", display: "flex", flexDirection: "column", border: isO ? `2px dashed ${col.color}33` : col.isToday ? `1px solid ${T.accent}25` : `1px solid ${T.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6, padding: "2px 2px" }}>
              <Dot color={col.color} size={7} />
              <span style={{ fontSize: 11, fontWeight: 700, color: col.isToday ? T.accent : T.text }}>{col.title}</span>
              {col.sub && <span style={{ fontSize: 10, color: col.isToday ? T.accent : T.text3 }}>{col.sub}</span>}
              <div style={{ flex: 1 }} />
              <span style={{ fontSize: 9, color: T.text3, fontWeight: 600, background: T.bg3, borderRadius: 4, padding: "1px 5px" }}>{ct.length}</span>
            </div>
            <div style={{ flex: 1, overflow: "auto" }}>{ct.map(t => {
              const tech = uMap[t.techId]; const st = TASK_STATUS.find(s => s.id === t.status); const isCx = t.status === "cancelled";
              return (<div key={t.id} draggable={canEdit} onDragStart={e => { e.dataTransfer.setData("text/plain", t.id); setDragId(t.id); }} onDragEnd={() => { setDragId(null); setOverCol(null); }}
                style={{ background: isCx ? T.bg3 : t.status === "done" ? "rgba(34,197,94,0.04)" : T.card, border: `1px solid ${T.border}`, borderRadius: 7, padding: "8px 9px", marginBottom: 5, cursor: canEdit ? "grab" : "default", opacity: dragId === t.id ? 0.3 : isCx ? 0.45 : 1, borderLeft: `3px solid ${st?.color || "#94A3B8"}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 3, marginBottom: 4 }}>
                  <div style={{ fontWeight: 700, fontSize: 12, color: T.text, flex: 1, textDecoration: isCx ? "line-through" : "none", lineHeight: 1.3 }}>{t.site}</div>
                  <div style={{ display: "flex", gap: 2 }}>
                    {canEdit && !isCx && <button onClick={() => setEditTask(t)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: T.text3, padding: 0 }}>✎</button>}
                    {canEdit && !isCx && <button onClick={() => { setCancelTask(t); setCancelReason(""); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: T.text3, padding: 0 }}>⊘</button>}
                    {isAdmin && <button onClick={() => delT(t.id)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "#EF4444", padding: 0 }}>×</button>}
                  </div>
                </div>
                <div style={{ fontSize: 10, color: T.accent, fontWeight: 600, marginBottom: 4 }}>{t.type}</div>
                {t.details && <div style={{ fontSize: 10, color: T.text2, lineHeight: 1.4, marginBottom: 4 }}>{t.details}</div>}
                {isCx && t.cancelReason && <div style={{ fontSize: 10, color: "#EF4444", background: "rgba(239,68,68,0.06)", padding: "3px 6px", borderRadius: 4, marginBottom: 4 }}>Annulée : {t.cancelReason}</div>}
                <div style={{ display: "flex", flexWrap: "wrap", gap: 3, marginBottom: 5 }}>
                  {tech && <Tag color={tech.color}><Av user={tech} size={12} /> {tech.firstName}</Tag>}
                  {t.time && <Tag color={T.text3}>{t.time}</Tag>}
                  {(t.photos || []).length > 0 && <Tag color="#22C55E">{t.photos.length} photo{t.photos.length > 1 ? "s" : ""}</Tag>}
                </div>
                {!isCx && <div style={{ display: "flex", gap: 3 }}>{TASK_STATUS.filter(s => s.id !== "cancelled").map(s => <button key={s.id} onClick={() => togSt(t.id, s.id)} style={{ flex: 1, padding: "4px 2px", borderRadius: 5, border: t.status === s.id ? `1.5px solid ${s.color}` : `1px solid ${T.border}`, background: t.status === s.id ? `${s.color}12` : "transparent", color: t.status === s.id ? s.color : T.text3, cursor: "pointer", fontSize: 9.5, fontWeight: 600 }}>{s.label}</button>)}</div>}
              </div>);
            })}{!ct.length && <div style={{ textAlign: "center", padding: 14, color: T.text3, fontSize: 10 }}>—</div>}</div>
          </div>);
        })}
      </div>
      {editTask && <Modal onClose={() => setEditTask(null)} T={T}><h3 style={{ margin: "0 0 14px", fontWeight: 800, color: T.text, fontSize: 15 }}>Modifier l'intervention</h3><InterventionForm task={editTask} machines={machines} clients={clients} users={users} taskTypes={taskTypes} weekDates={weekDates} onSave={saveT} onCancel={() => setEditTask(null)} T={T} /></Modal>}
      {showNew && <Modal onClose={() => setShowNew(false)} T={T}><h3 style={{ margin: "0 0 14px", fontWeight: 800, color: T.text, fontSize: 15 }}>Nouvelle intervention</h3><InterventionForm task={null} machines={machines} clients={clients} users={users} taskTypes={taskTypes} weekDates={weekDates} onSave={saveT} onCancel={() => setShowNew(false)} T={T} /></Modal>}
      {cancelTask && <Modal onClose={() => setCancelTask(null)} T={T}>
        <h3 style={{ margin: "0 0 12px", color: T.text, fontSize: 15, fontWeight: 800 }}>Annuler l'intervention</h3>
        <div style={{ fontSize: 13, color: T.text, marginBottom: 10 }}>{cancelTask.site} — {cancelTask.type}</div>
        <div><label style={{ display: "block", fontSize: 10, color: "#EF4444", marginBottom: 4, fontWeight: 600, textTransform: "uppercase" }}>Motif d'annulation (obligatoire)</label><textarea value={cancelReason} onChange={e => setCancelReason(e.target.value)} placeholder="Machine mal branchée, problème résolu, déplacement inutile…" style={{ ...I, minHeight: 60, resize: "vertical", fontFamily: "inherit" }} autoFocus /></div>
        <div style={{ display: "flex", gap: 8, marginTop: 14, justifyContent: "flex-end" }}><button onClick={() => setCancelTask(null)} style={{ padding: "8px 18px", borderRadius: 6, border: `1px solid ${T.border}`, background: "transparent", color: T.text2, cursor: "pointer", fontSize: 12 }}>Retour</button><button onClick={doCancel} disabled={!cancelReason.trim()} style={{ padding: "8px 22px", borderRadius: 6, border: "none", background: cancelReason.trim() ? "#EF4444" : T.bg3, color: cancelReason.trim() ? "#fff" : T.text3, cursor: cancelReason.trim() ? "pointer" : "not-allowed", fontSize: 12, fontWeight: 700 }}>Confirmer l'annulation</button></div>
      </Modal>}
    </div>
  );
}

/* ── Machines ── */
function MachinesTab({ machines, users, tasks, currentUser, onUpdate, T }) {
  const [edit, setEdit] = useState(null); const [showNew, setShowNew] = useState(false); const [detail, setDetail] = useState(null);
  const [filter, setFilter] = useState("all"); const [search, setSearch] = useState("");
  const canEdit = currentUser.role !== "tech"; const I = mkI(T); const L = mkL();
  const filtered = useMemo(() => machines.filter(m => { if (filter === "faible" && m.paper !== "faible") return false; if (filter === "interv" && m.status !== "intervention") return false; if (filter === "hs" && m.status !== "hs") return false; if (filter === "ok" && (m.status !== "ok" || m.paper !== "ok")) return false; if (search && !m.site.toLowerCase().includes(search.toLowerCase())) return false; return true; }), [machines, filter, search]);
  const saveM = m => { const ex = machines.find(x => x.id === m.id); onUpdate(ex ? machines.map(x => x.id === m.id ? m : x) : [...machines, m]); setEdit(null); setShowNew(false); };
  function MF({ machine: mc, onSave, onCancel }) {
    const [f, setF] = useState(mc || { id: "", site: "", zone: "", paper: "ok", status: "ok", rouleaux: null, notes: "", lastCheck: td(), checkedBy: "", priority: 2, avgWeekly: 10, contact: "", phone: "", hours: "", photos: [] });
    const u = (k, v) => setF(p => ({ ...p, [k]: v }));
    return (<div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 8 }}><div><label style={L}>Site</label><input style={I} value={f.site} onChange={e => u("site", e.target.value)} autoFocus /></div><div><label style={L}>Zone</label><input style={I} value={f.zone} onChange={e => u("zone", e.target.value)} /></div></div>
      <div><label style={L}>Catégorie business</label><div style={{ display: "flex", gap: 4 }}>{PRIORITIES.map(p => <button key={p.id} onClick={() => u("priority", p.id)} style={{ flex: 1, padding: "8px", borderRadius: 6, border: f.priority === p.id ? `2px solid ${p.color}` : `1px solid ${T.border}`, background: f.priority === p.id ? `${p.color}10` : "transparent", color: f.priority === p.id ? p.color : T.text3, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>Cat. {p.id}</button>)}</div></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}><div><label style={L}>Rouleaux</label><input style={I} type="number" value={f.rouleaux ?? ""} onChange={e => u("rouleaux", e.target.value === "" ? null : Number(e.target.value))} /></div><div><label style={L}>Conso/sem.</label><input style={I} type="number" value={f.avgWeekly} onChange={e => u("avgWeekly", Number(e.target.value))} /></div><div><label style={L}>Contact</label><input style={I} value={f.contact} onChange={e => u("contact", e.target.value)} /></div></div>
      <div><label style={L}>Notes</label><textarea style={{ ...I, minHeight: 36, resize: "vertical", fontFamily: "inherit" }} value={f.notes} onChange={e => u("notes", e.target.value)} /></div>
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}><button onClick={onCancel} style={{ padding: "7px 16px", borderRadius: 6, border: `1px solid ${T.border}`, background: "transparent", color: T.text2, cursor: "pointer", fontSize: 12 }}>Annuler</button><button onClick={() => { if (!f.site.trim()) return; onSave({ ...f, id: f.id || "m" + uid() }); }} style={{ padding: "7px 18px", borderRadius: 6, border: "none", background: T.accent, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Enregistrer</button></div>
    </div>);
  }
  return (
    <div>
      <div style={{ padding: "8px 12px", display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
        <input style={{ ...I, maxWidth: 200 }} placeholder="Rechercher…" value={search} onChange={e => setSearch(e.target.value)} />
        {[{ id: "all", l: "Toutes" }, { id: "faible", l: "Critique" }, { id: "interv", l: "Intervention" }, { id: "hs", l: "Hors service" }, { id: "ok", l: "OK" }].map(f2 => <button key={f2.id} onClick={() => setFilter(f2.id)} style={{ padding: "4px 10px", borderRadius: 5, border: filter === f2.id ? `1.5px solid ${T.accent}` : `1px solid ${T.border}`, background: filter === f2.id ? `${T.accent}10` : "transparent", color: filter === f2.id ? T.accent : T.text3, cursor: "pointer", fontSize: 10, fontWeight: 600 }}>{f2.l}</button>)}
        <div style={{ flex: 1 }} />{canEdit && <button onClick={() => setShowNew(true)} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "7px 16px", color: "#fff", fontWeight: 700, fontSize: 11, cursor: "pointer" }}>+ Machine</button>}
      </div>
      <div style={{ padding: "4px 12px 20px", display: "grid", gap: 6 }}>{filtered.map(m => {
        const pL = PAPER_LEVELS.find(p => p.id === m.paper); const prio = PRIORITIES.find(p => p.id === m.priority);
        const wk = m.rouleaux && m.avgWeekly ? Math.floor(m.rouleaux / m.avgWeekly) : null;
        const mTasks = tasks.filter(t => t.site === m.site);
        return (<div key={m.id} onClick={() => setDetail(m)} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "12px 14px", borderLeft: `4px solid ${prio?.color || "#64748B"}`, cursor: "pointer", transition: "background 0.15s" }} onMouseEnter={e => e.currentTarget.style.background = T.bg3} onMouseLeave={e => e.currentTarget.style.background = T.card}>
          <div style={{ display: "flex", justifyContent: "space-between", gap: 8, marginBottom: 6 }}>
            <div><div style={{ fontWeight: 700, fontSize: 13, color: T.text }}>{m.site} <Tag color={prio?.color}>Cat. {m.priority}</Tag></div>{m.zone && <div style={{ fontSize: 10, color: T.text2, marginTop: 2 }}>{m.zone}{m.contact ? ` · ${m.contact}` : ""}</div>}</div>
            {canEdit && <div style={{ display: "flex", gap: 3 }} onClick={e => e.stopPropagation()}><button onClick={() => setEdit(m)} style={{ background: `${T.accent}10`, border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", fontSize: 11, color: T.accent, display: "flex", alignItems: "center", justifyContent: "center" }}>✎</button></div>}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            <Tag color={pL?.color}><Dot color={pL?.color} /> {pL?.label}{m.rouleaux != null ? ` (${m.rouleaux})` : ""}</Tag>
            {wk !== null && <Tag color={wk <= 2 ? "#EF4444" : "#22C55E"}>~{wk} sem.</Tag>}
            <Tag color={T.accent}>{mTasks.length} interv.</Tag>
          </div>
        </div>);
      })}</div>
      {detail && <Modal onClose={() => setDetail(null)} T={T}>
        <h3 style={{ margin: "0 0 4px", color: T.text, fontSize: 17, fontWeight: 800 }}>{detail.site}</h3>
        <div style={{ fontSize: 11, color: T.text2, marginBottom: 12 }}>{detail.zone}{detail.contact ? ` · ${detail.contact}` : ""}{detail.phone ? ` · ${detail.phone}` : ""}</div>
        <div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginBottom: 6 }}>Historique des interventions</div>
        <div style={{ display: "grid", gap: 4, marginBottom: 12 }}>{tasks.filter(t => t.site === detail.site).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).map(t => { const st = TASK_STATUS.find(s => s.id === t.status); const tech = users.find(u => u.id === t.techId); return <div key={t.id} style={{ padding: "6px 8px", background: T.bg3, borderRadius: 5, borderLeft: `3px solid ${st?.color}` }}><div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontSize: 11, fontWeight: 600, color: T.text }}>{t.type}</span><Tag color={st?.color}>{st?.label}</Tag></div><div style={{ fontSize: 10, color: T.text2 }}>{t.createdAt}{tech ? ` · ${tech.firstName}` : ""}</div>{t.cancelReason && <div style={{ fontSize: 10, color: "#EF4444" }}>Annulée : {t.cancelReason}</div>}</div>; })}{!tasks.filter(t => t.site === detail.site).length && <div style={{ fontSize: 11, color: T.text3 }}>Aucune intervention</div>}</div>
        <button onClick={() => setDetail(null)} style={{ padding: "8px 20px", borderRadius: 6, border: "none", background: T.accent, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Fermer</button>
      </Modal>}
      {edit && <Modal onClose={() => setEdit(null)} T={T}><h3 style={{ margin: "0 0 14px", fontWeight: 800, color: T.text, fontSize: 15 }}>Modifier la machine</h3><MF machine={edit} onSave={saveM} onCancel={() => setEdit(null)} /></Modal>}
      {showNew && <Modal onClose={() => setShowNew(false)} T={T}><h3 style={{ margin: "0 0 14px", fontWeight: 800, color: T.text, fontSize: 15 }}>Ajouter une machine</h3><MF machine={null} onSave={saveM} onCancel={() => setShowNew(false)} /></Modal>}
    </div>
  );
}

/* ── Clients (with direct intervention creation modal) ── */
function ClientsTab({ clients, machines, tasks, users, taskTypes, onUpdateClients, onSaveTask, T }) {
  const [edit, setEdit] = useState(null); const [showNew, setShowNew] = useState(false); const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(null); const [newIntervForClient, setNewIntervForClient] = useState(null);
  const I = mkI(T); const L = mkL();
  const filtered = clients.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || (c.establishment || "").toLowerCase().includes(search.toLowerCase()));
  const saveC = c => { const ex = clients.find(x => x.id === c.id); onUpdateClients(ex ? clients.map(x => x.id === c.id ? c : x) : [...clients, c]); setEdit(null); setShowNew(false); };
  function CF({ client: cl, onSave, onCancel }) {
    const [f, setF] = useState(cl || { id: "", name: "", establishment: "", email: "", phone: "", address: "", hours: "", techNotes: "", internalNotes: "" });
    const u = (k, v) => setF(p => ({ ...p, [k]: v }));
    return (<div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><div><label style={L}>Nom</label><input style={I} value={f.name} onChange={e => u("name", e.target.value)} autoFocus /></div><div><label style={L}>Établissement</label><input style={I} value={f.establishment} onChange={e => u("establishment", e.target.value)} /></div></div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><div><label style={L}>Email</label><input style={I} value={f.email} onChange={e => u("email", e.target.value)} /></div><div><label style={L}>Téléphone</label><input style={I} value={f.phone} onChange={e => u("phone", e.target.value)} /></div></div>
      <div><label style={L}>Adresse</label><input style={I} value={f.address} onChange={e => u("address", e.target.value)} /></div>
      <div><label style={L}>Horaires</label><input style={I} value={f.hours} onChange={e => u("hours", e.target.value)} /></div>
      <div><label style={L}>Infos techniques</label><textarea style={{ ...I, minHeight: 36, resize: "vertical", fontFamily: "inherit" }} value={f.techNotes} onChange={e => u("techNotes", e.target.value)} /></div>
      <div><label style={L}>Notes internes</label><textarea style={{ ...I, minHeight: 36, resize: "vertical", fontFamily: "inherit" }} value={f.internalNotes} onChange={e => u("internalNotes", e.target.value)} /></div>
      <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}><button onClick={onCancel} style={{ padding: "7px 16px", borderRadius: 6, border: `1px solid ${T.border}`, background: "transparent", color: T.text2, cursor: "pointer", fontSize: 12 }}>Annuler</button><button onClick={() => { if (!f.name.trim()) return; onSave({ ...f, id: f.id || "c" + uid() }); }} style={{ padding: "7px 18px", borderRadius: 6, border: "none", background: T.accent, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Enregistrer</button></div>
    </div>);
  }
  return (
    <div style={{ padding: "10px 12px 20px" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12, alignItems: "center" }}><input style={{ ...I, maxWidth: 250 }} placeholder="Rechercher un client…" value={search} onChange={e => setSearch(e.target.value)} /><div style={{ flex: 1 }} /><button onClick={() => setShowNew(true)} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "7px 16px", color: "#fff", fontWeight: 700, fontSize: 11, cursor: "pointer" }}>+ Client</button></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 8 }}>{filtered.map(c => {
        const cMachines = machines.filter(m => m.site === c.establishment || m.site === c.name);
        const cTasks = tasks.filter(t => t.clientId === c.id || t.site === c.establishment || t.site === c.name);
        return (<div key={c.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <div><div style={{ fontWeight: 700, fontSize: 14, color: T.text }}>{c.name}</div>{c.establishment && c.establishment !== c.name && <div style={{ fontSize: 11, color: T.text2 }}>{c.establishment}</div>}</div>
            <div style={{ display: "flex", gap: 3 }}><button onClick={() => setDetail(c)} style={{ background: `${T.accent}10`, border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", color: T.accent, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>⊙</button><button onClick={() => setEdit(c)} style={{ background: `${T.accent}10`, border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", color: T.accent, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>✎</button><button onClick={() => { if (confirm("Supprimer ?")) onUpdateClients(clients.filter(x => x.id !== c.id)); }} style={{ background: "rgba(239,68,68,0.08)", border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", color: "#EF4444", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button></div>
          </div>
          <div style={{ display: "grid", gap: 2, fontSize: 11, color: T.text2, marginBottom: 8 }}>
            {c.email && <div>{c.email}</div>}{c.phone && <div>{c.phone}</div>}{c.address && <div>{c.address}</div>}{c.hours && <div>{c.hours}</div>}
          </div>
          <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
            {cMachines.length > 0 && <Tag color={T.accent}>{cMachines.length} machine{cMachines.length > 1 ? "s" : ""}</Tag>}
            <Tag color={T.text3}>{cTasks.length} interv.</Tag>
            <Tag color="#22C55E">{cTasks.filter(t => t.status === "done").length} terminée{cTasks.filter(t => t.status === "done").length > 1 ? "s" : ""}</Tag>
          </div>
          <button onClick={() => setNewIntervForClient(c)} style={{ width: "100%", padding: "7px", borderRadius: 6, border: `1px solid ${T.accent}`, background: `${T.accent}08`, color: T.accent, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>+ Nouvelle intervention</button>
        </div>);
      })}</div>

      {/* Direct intervention modal from client */}
      {newIntervForClient && <Modal onClose={() => setNewIntervForClient(null)} T={T}>
        <h3 style={{ margin: "0 0 4px", fontWeight: 800, color: T.text, fontSize: 15 }}>Nouvelle intervention</h3>
        <div style={{ fontSize: 12, color: T.text2, marginBottom: 14 }}>Client : {newIntervForClient.name}{newIntervForClient.establishment ? ` — ${newIntervForClient.establishment}` : ""}</div>
        <InterventionForm
          task={{ id: "", col: fD(new Date()), site: newIntervForClient.establishment || newIntervForClient.name, clientId: newIntervForClient.id, type: "", details: "", rouleaux: null, techId: "", machineId: "", time: "", createdAt: td(), status: "todo", photos: [], notes: "" }}
          machines={machines} clients={clients} users={users} taskTypes={taskTypes} weekDates={null}
          onSave={t => { onSaveTask(t); setNewIntervForClient(null); }}
          onCancel={() => setNewIntervForClient(null)} T={T} />
      </Modal>}

      {detail && <Modal onClose={() => setDetail(null)} T={T}>
        <h3 style={{ margin: "0 0 4px", color: T.text, fontSize: 17, fontWeight: 800 }}>{detail.name}</h3>
        <div style={{ fontSize: 11, color: T.text2, marginBottom: 12 }}>{detail.establishment}{detail.address ? ` · ${detail.address}` : ""}{detail.phone ? ` · ${detail.phone}` : ""}</div>
        {machines.filter(m => m.site === detail.establishment || m.site === detail.name).length > 0 && <><div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginBottom: 6 }}>Machines liées</div><div style={{ display: "grid", gap: 3, marginBottom: 12 }}>{machines.filter(m => m.site === detail.establishment || m.site === detail.name).map(m => { const pL = PAPER_LEVELS.find(p => p.id === m.paper); return <div key={m.id} style={{ padding: "6px 8px", background: T.bg3, borderRadius: 5 }}><span style={{ fontSize: 11, color: T.text }}><Dot color={pL?.color} /> {m.site} — {m.zone || ""}{m.rouleaux != null ? ` (${m.rouleaux} rl.)` : ""}</span></div>; })}</div></>}
        <div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginBottom: 6 }}>Historique interventions</div>
        <div style={{ display: "grid", gap: 3 }}>{tasks.filter(t => t.clientId === detail.id || t.site === detail.establishment || t.site === detail.name).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).map(t => { const st = TASK_STATUS.find(s => s.id === t.status); const tech = users.find(u => u.id === t.techId); return <div key={t.id} style={{ padding: "6px 8px", background: T.bg3, borderRadius: 5, borderLeft: `3px solid ${st?.color}` }}><div style={{ display: "flex", justifyContent: "space-between" }}><span style={{ fontSize: 11, fontWeight: 600, color: T.text }}>{t.type}</span><Tag color={st?.color}>{st?.label}</Tag></div><div style={{ fontSize: 10, color: T.text2 }}>{t.createdAt}{tech ? ` · ${tech.firstName}` : ""}</div></div>; })}</div>
        <button onClick={() => setDetail(null)} style={{ marginTop: 12, padding: "8px 20px", borderRadius: 6, border: "none", background: T.accent, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Fermer</button>
      </Modal>}
      {edit && <Modal onClose={() => setEdit(null)} T={T}><h3 style={{ margin: "0 0 14px", fontWeight: 800, color: T.text, fontSize: 15 }}>Modifier le client</h3><CF client={edit} onSave={saveC} onCancel={() => setEdit(null)} /></Modal>}
      {showNew && <Modal onClose={() => setShowNew(false)} T={T}><h3 style={{ margin: "0 0 14px", fontWeight: 800, color: T.text, fontSize: 15 }}>Nouveau client</h3><CF client={null} onSave={saveC} onCancel={() => setShowNew(false)} /></Modal>}
    </div>
  );
}

/* ── Installations ── */
function InstallTab({ installs, onUpdate, T }) {
  const [showNew, setShowNew] = useState(false); const [edit, setEdit] = useState(null);
  const I = mkI(T); const L = mkL();
  const saveI = i => { const ex = installs.find(x => x.id === i.id); onUpdate(ex ? installs.map(x => x.id === i.id ? i : x) : [...installs, i]); setEdit(null); setShowNew(false); };
  function IF({ install: inst, onSave, onCancel }) {
    const [f, setF] = useState(inst || { id: "", site: "", address: "", date: "", status: "planned", notes: "" });
    const u = (k, v) => setF(p => ({ ...p, [k]: v }));
    return (<div style={{ display: "grid", gap: 8 }}><div><label style={L}>Site</label><input style={I} value={f.site} onChange={e => u("site", e.target.value)} autoFocus /></div><div><label style={L}>Adresse</label><input style={I} value={f.address} onChange={e => u("address", e.target.value)} /></div><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><div><label style={L}>Date</label><input style={I} type="date" value={f.date} onChange={e => u("date", e.target.value)} /></div><div><label style={L}>Statut</label><select style={{ ...I, cursor: "pointer" }} value={f.status} onChange={e => u("status", e.target.value)}>{INSTALL_STATUS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select></div></div><div><label style={L}>Notes</label><textarea style={{ ...I, minHeight: 40, resize: "vertical", fontFamily: "inherit" }} value={f.notes} onChange={e => u("notes", e.target.value)} /></div><div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}><button onClick={onCancel} style={{ padding: "7px 16px", borderRadius: 6, border: `1px solid ${T.border}`, background: "transparent", color: T.text2, cursor: "pointer", fontSize: 12 }}>Annuler</button><button onClick={() => { if (!f.site.trim()) return; onSave({ ...f, id: f.id || "i" + uid() }); }} style={{ padding: "7px 18px", borderRadius: 6, border: "none", background: T.accent, color: "#fff", cursor: "pointer", fontSize: 12, fontWeight: 700 }}>Enregistrer</button></div></div>);
  }
  return (
    <div style={{ padding: "10px 12px 20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}><span style={{ fontSize: 12, color: T.text2 }}>{installs.length} installation{installs.length > 1 ? "s" : ""}</span><button onClick={() => setShowNew(true)} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "7px 16px", color: "#fff", fontWeight: 700, fontSize: 11, cursor: "pointer" }}>+ Installation</button></div>
      <div style={{ display: "grid", gap: 6 }}>{[...installs].sort((a, b) => (a.date || "").localeCompare(b.date || "")).map(i => { const st = INSTALL_STATUS.find(s => s.id === i.status); return <div key={i.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", borderLeft: `3px solid ${st?.color}` }}><div style={{ display: "flex", justifyContent: "space-between" }}><div><span style={{ fontWeight: 700, fontSize: 13, color: T.text }}>{i.site}</span> <Tag color={st?.color}>{st?.label}</Tag></div><div style={{ display: "flex", gap: 3 }}><button onClick={() => setEdit(i)} style={{ background: `${T.accent}10`, border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", color: T.accent, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>✎</button><button onClick={() => { if (confirm("Supprimer ?")) onUpdate(installs.filter(x => x.id !== i.id)); }} style={{ background: "rgba(239,68,68,0.08)", border: "none", borderRadius: 4, width: 26, height: 26, cursor: "pointer", color: "#EF4444", fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>×</button></div></div>{i.address && <div style={{ fontSize: 11, color: T.text2, marginTop: 2 }}>{i.address}</div>}{i.date && <div style={{ fontSize: 11, color: T.text2 }}>{new Date(i.date).toLocaleDateString("fr-FR")}</div>}</div>; })}</div>
      {edit && <Modal onClose={() => setEdit(null)} T={T}><h3 style={{ margin: "0 0 14px", fontWeight: 800, color: T.text, fontSize: 15 }}>Modifier</h3><IF install={edit} onSave={saveI} onCancel={() => setEdit(null)} /></Modal>}
      {showNew && <Modal onClose={() => setShowNew(false)} T={T}><h3 style={{ margin: "0 0 14px", fontWeight: 800, color: T.text, fontSize: 15 }}>Nouvelle installation</h3><IF install={null} onSave={saveI} onCancel={() => setShowNew(false)} /></Modal>}
    </div>
  );
}

/* ── History ── */
function HistoryTab({ tasks, users, taskTypes, T }) {
  const [fTech, setFTech] = useState(""); const [fType, setFType] = useState(""); const [fStatus, setFStatus] = useState(""); const [fDate, setFDate] = useState(""); const [search, setSearch] = useState("");
  const I = { padding: "6px 8px", borderRadius: 5, border: `1px solid ${T.inputBorder}`, background: T.input, color: T.text, fontSize: 11, outline: "none" };
  const sorted = useMemo(() => [...tasks].filter(t => { if (fTech && t.techId !== fTech) return false; if (fType && t.type !== fType) return false; if (fStatus && t.status !== fStatus) return false; if (fDate && t.createdAt !== fDate) return false; if (search && !t.site.toLowerCase().includes(search.toLowerCase())) return false; return true; }).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")), [tasks, fTech, fType, fStatus, fDate, search]);
  return (
    <div style={{ padding: "10px 12px 20px" }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}><input style={{ ...I, width: 180 }} placeholder="Rechercher…" value={search} onChange={e => setSearch(e.target.value)} /><select style={I} value={fTech} onChange={e => setFTech(e.target.value)}><option value="">Tous techniciens</option>{users.map(u => <option key={u.id} value={u.id}>{u.firstName}</option>)}</select><select style={I} value={fType} onChange={e => setFType(e.target.value)}><option value="">Tous types</option>{taskTypes.map(t => <option key={t}>{t}</option>)}</select><select style={I} value={fStatus} onChange={e => setFStatus(e.target.value)}><option value="">Tous statuts</option>{TASK_STATUS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</select><input style={I} type="date" value={fDate} onChange={e => setFDate(e.target.value)} /><span style={{ fontSize: 10, color: T.text3 }}>{sorted.length} résultat{sorted.length > 1 ? "s" : ""}</span></div>
      <div style={{ display: "grid", gap: 4 }}>{sorted.map(t => { const tech = users.find(u => u.id === t.techId); const st = TASK_STATUS.find(s => s.id === t.status); return <div key={t.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 6, padding: "8px 10px", borderLeft: `3px solid ${st?.color}`, display: "flex", gap: 10, alignItems: "center" }}><div style={{ flex: 1 }}><div style={{ display: "flex", alignItems: "center", gap: 6 }}><span style={{ fontWeight: 700, fontSize: 12, color: T.text, textDecoration: t.status === "cancelled" ? "line-through" : "none" }}>{t.site}</span><Tag color={st?.color}>{st?.label}</Tag></div><div style={{ fontSize: 10, color: T.text2 }}>{t.type}{t.time ? ` · ${t.time}` : ""}</div>{t.cancelReason && <div style={{ fontSize: 10, color: "#EF4444" }}>Annulée : {t.cancelReason}</div>}{(t.photos || []).length > 0 && <div style={{ fontSize: 10, color: "#22C55E" }}>{t.photos.length} photo{t.photos.length > 1 ? "s" : ""}</div>}</div>{tech && <Av user={tech} size={22} />}<div style={{ fontSize: 10, color: T.text3, whiteSpace: "nowrap" }}>{t.createdAt}</div></div>; })}</div>
    </div>
  );
}

/* ── Stock ── */
function StockTab({ stock, users, consumables, zones, onUpdate, T }) {
  const [showNew, setShowNew] = useState(false); const [fZone, setFZone] = useState(""); const [fConso, setFConso] = useState(""); const [search, setSearch] = useState("");
  const I = mkI(T); const L = mkL();
  const techs = users.filter(u => u.role === "tech" || u.role === "manager");
  const flt = useMemo(() => techs.filter(t => { if (search && !t.firstName.toLowerCase().includes(search.toLowerCase()) && !(t.zone || "").toLowerCase().includes(search.toLowerCase())) return false; if (fZone && !(t.zone || "").includes(fZone)) return false; return true; }), [techs, search, fZone]);
  const sm = useMemo(() => { const m = {}; techs.forEach(t => { m[t.id] = {}; consumables.forEach(c => { m[t.id][c.id] = { g: 0, u: 0 }; }); }); stock.forEach(s => { if (m[s.techId]?.[s.consoId]) { if (s.type === "in") m[s.techId][s.consoId].g += s.quantity; else m[s.techId][s.consoId].u += s.quantity; } }); return m; }, [stock, techs, consumables]);
  const add = e => { onUpdate([...stock, { ...e, id: "s" + uid(), date: td() }]); setShowNew(false); };
  function SF({ onSave, onCancel }) {
    const [f, setF] = useState({ techId: techs[0]?.id || "", consoId: consumables[0]?.id || "", type: "in", quantity: 0, notes: "" });
    const u = (k, v) => setF(p => ({ ...p, [k]: v }));
    return (<div style={{ display: "grid", gap: 8, padding: 12, background: T.bg3, borderRadius: 8, marginBottom: 12 }}><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}><div><label style={L}>Technicien</label><select style={{ ...I, cursor: "pointer" }} value={f.techId} onChange={e => u("techId", e.target.value)}>{techs.map(t => <option key={t.id} value={t.id}>{t.firstName}{t.zone ? ` (${t.zone})` : ""}</option>)}</select></div><div><label style={L}>Consommable</label><select style={{ ...I, cursor: "pointer" }} value={f.consoId} onChange={e => u("consoId", e.target.value)}>{consumables.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div></div><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 2fr", gap: 8 }}><div><label style={L}>Mouvement</label><select style={{ ...I, cursor: "pointer" }} value={f.type} onChange={e => u("type", e.target.value)}><option value="in">Entrée</option><option value="out">Sortie</option></select></div><div><label style={L}>Quantité</label><input style={I} type="number" value={f.quantity} onChange={e => u("quantity", Number(e.target.value))} /></div><div><label style={L}>Notes</label><input style={I} value={f.notes} onChange={e => u("notes", e.target.value)} /></div></div><div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}><button onClick={onCancel} style={{ padding: "6px 14px", borderRadius: 5, border: `1px solid ${T.border}`, background: "transparent", color: T.text2, cursor: "pointer", fontSize: 11 }}>Annuler</button><button onClick={() => { if (f.quantity > 0) onSave(f); }} style={{ padding: "6px 16px", borderRadius: 5, border: "none", background: T.accent, color: "#fff", cursor: "pointer", fontSize: 11, fontWeight: 700 }}>Ajouter</button></div></div>);
  }
  return (
    <div style={{ padding: "10px 12px 20px" }}>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12, alignItems: "center" }}><input style={{ ...I, maxWidth: 180 }} placeholder="Technicien…" value={search} onChange={e => setSearch(e.target.value)} /><select style={{ ...I, maxWidth: 150, fontSize: 11 }} value={fZone} onChange={e => setFZone(e.target.value)}><option value="">Toutes zones</option>{zones.map(z => <option key={z.id} value={z.city}>{z.city}, {z.country}</option>)}</select><select style={{ ...I, maxWidth: 160, fontSize: 11 }} value={fConso} onChange={e => setFConso(e.target.value)}><option value="">Tout</option>{consumables.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><div style={{ flex: 1 }} /><button onClick={() => setShowNew(true)} style={{ background: T.accent, border: "none", borderRadius: 6, padding: "7px 16px", color: "#fff", fontWeight: 700, fontSize: 11, cursor: "pointer" }}>+ Mouvement</button></div>
      {showNew && <SF onSave={add} onCancel={() => setShowNew(false)} />}
      <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>{flt.map(t => { const ts = sm[t.id] || {}; const vc = consumables.filter(c => !fConso || c.id === fConso); return <div key={t.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: 14, borderTop: `3px solid ${t.color}` }}><div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}><Av user={t} size={32} /><div><div style={{ fontWeight: 700, fontSize: 14, color: T.text }}>{t.firstName}</div>{t.zone && <div style={{ fontSize: 10, color: T.text2 }}>{t.zone}</div>}</div></div><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 6 }}>{vc.map(c => { const s = ts[c.id] || { g: 0, u: 0 }; const r = s.g - s.u; return <div key={c.id} style={{ padding: "8px", background: T.bg3, borderRadius: 6, borderLeft: `3px solid ${r <= 2 ? "#EF4444" : r <= 5 ? "#F59E0B" : "#22C55E"}` }}><div style={{ fontSize: 11, fontWeight: 700, color: T.text, marginBottom: 6 }}>{c.name}</div><div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 3, textAlign: "center" }}><div><div style={{ fontSize: 16, fontWeight: 800, color: T.accent }}>{s.g}</div><div style={{ fontSize: 8, color: T.text3 }}>Reçus</div></div><div><div style={{ fontSize: 16, fontWeight: 800, color: "#F59E0B" }}>{s.u}</div><div style={{ fontSize: 8, color: T.text3 }}>Utilisés</div></div><div><div style={{ fontSize: 16, fontWeight: 800, color: r <= 2 ? "#EF4444" : "#22C55E" }}>{r}</div><div style={{ fontSize: 8, color: T.text3 }}>Rest.</div></div></div></div>; })}</div></div>; })}</div>
      <div style={{ fontSize: 12, fontWeight: 700, color: T.text, marginBottom: 8 }}>Historique des mouvements</div>
      <div style={{ display: "grid", gap: 3 }}>{[...stock].filter(s => !fConso || s.consoId === fConso).reverse().slice(0, 50).map(s => { const tech = users.find(u => u.id === s.techId); const conso = consumables.find(c => c.id === s.consoId); return <div key={s.id} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 5, padding: "6px 10px", display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}><Dot color={s.type === "in" ? "#22C55E" : "#EF4444"} />{tech && <Av user={tech} size={16} />}<span style={{ color: T.text, fontWeight: 600 }}>{tech?.firstName}</span><span style={{ color: T.text2 }}>{conso?.name}</span><span style={{ color: s.type === "in" ? "#22C55E" : "#EF4444", fontWeight: 700 }}>{s.type === "in" ? "+" : "−"}{s.quantity}</span>{s.notes && <span style={{ color: T.text3, flex: 1 }}>{s.notes}</span>}<span style={{ color: T.text3 }}>{s.date}</span></div>; })}</div>
    </div>
  );
}

/* ── MAIN ── */
export default function App() {
  const [theme, setTheme] = useState(() => { try { return window.localStorage?.getItem("ep_theme") || "dark"; } catch { return "dark"; } });
  const [currentUser, setCurrentUser] = useState(null); const [realAdmin, setRealAdmin] = useState(null);
  const [showSettings, setShowSettings] = useState(false); const [showNotifs, setShowNotifs] = useState(false);
  const [tab, setTab] = useState("kanban");
  const [weekStart, setWeekStart] = useState(() => gMon(new Date()));
  const [users, setUsers] = useState(DEFAULT_USERS); const [tasks, setTasks] = useState(DEFAULT_TASKS);
  const [machines, setMachines] = useState(DEFAULT_MACHINES); const [clients, setClients] = useState(DEFAULT_CLIENTS);
  const [installs, setInstalls] = useState(DEFAULT_INSTALLATIONS); const [stock, setStock] = useState(DEFAULT_STOCK);
  const [taskTypes, setTaskTypes] = useState(TASK_TYPES); const [consumables, setConsumables] = useState(DEFAULT_CONSUMABLES);
  const [zones, setZones] = useState(DEFAULT_ZONES); const [loaded, setLoaded] = useState(false);
  const T = THEMES[theme];
  const weekDates = useMemo(() => gWD(weekStart), [weekStart]);

  useEffect(() => { try { window.localStorage?.setItem("ep_theme", theme); } catch {} }, [theme]);
  useEffect(() => { try { const id = window.localStorage?.getItem("ep_user"); if (id) { const u = users.find(x => x.id === id); if (u && !currentUser) setCurrentUser(u); } } catch {} }, [users]);
  const handleLogin = useCallback(u => { setCurrentUser(u); try { window.localStorage?.setItem("ep_user", u.id); } catch {} }, []);
  const handleLogout = useCallback(() => { setCurrentUser(null); setRealAdmin(null); try { window.localStorage?.removeItem("ep_user"); } catch {} }, []);
  const handleImpersonate = useCallback(u => { setRealAdmin(currentUser); setCurrentUser(u); setShowSettings(false); }, [currentUser]);
  const handleExitImpersonate = useCallback(() => { setCurrentUser(realAdmin); setRealAdmin(null); }, [realAdmin]);

  useEffect(() => { let uns = []; try { uns.push(listenData("v2/users", v => { if (v) setUsers(v); setLoaded(true); })); uns.push(listenData("v2/tasks", v => { if (v) setTasks(v); })); uns.push(listenData("v2/machines", v => { if (v) setMachines(v); })); uns.push(listenData("v2/clients", v => { if (v) setClients(v); })); uns.push(listenData("v2/installs", v => { if (v) setInstalls(v); })); uns.push(listenData("v2/stock", v => { if (v) setStock(v); })); uns.push(listenData("v2/taskTypes", v => { if (v) setTaskTypes(v); })); uns.push(listenData("v2/consumables", v => { if (v) setConsumables(v); })); uns.push(listenData("v2/zones", v => { if (v) setZones(v); })); } catch { setLoaded(true); } return () => uns.forEach(u => u && u()); }, []);
  useEffect(() => { if (!loaded) return; const d = { users: DEFAULT_USERS, tasks: DEFAULT_TASKS, machines: DEFAULT_MACHINES, clients: DEFAULT_CLIENTS, installs: DEFAULT_INSTALLATIONS, stock: DEFAULT_STOCK, taskTypes: TASK_TYPES, consumables: DEFAULT_CONSUMABLES, zones: DEFAULT_ZONES }; Object.keys(d).forEach(k => { listenData("v2/" + k, v => { if (!v) writeData("v2/" + k, d[k]); }); }); }, [loaded]);
  const w = useCallback((k, v, setter) => { setter(v); writeData("v2/" + k, v).catch(() => {}); }, []);

  const handleComplete = useCallback(task => { autoComplete(task, machines, stock, consumables, m => { setMachines(m); writeData("v2/machines", m).catch(() => {}); }, s => { setStock(s); writeData("v2/stock", s).catch(() => {}); }); }, [machines, stock, consumables]);
  const handleSaveTaskFromClient = useCallback(t => { const n = [...tasks, { ...t, id: t.id || "t" + uid() }]; setTasks(n); writeData("v2/tasks", n).catch(() => {}); }, [tasks]);

  const alerts = useAlerts({ tasks, machines, users, stock, consumables });
  const redAlerts = alerts.filter(a => a.lvl === "red").length;
  const isTech = currentUser?.role === "tech";

  const TABS = [
    { id: "kanban", l: "Interventions" }, { id: "machines", l: "Machines", hide: isTech },
    { id: "clients", l: "Clients", hide: isTech }, { id: "installs", l: "Installations", hide: isTech },
    { id: "history", l: "Historique", hide: isTech }, { id: "stock", l: "Stock", hide: isTech },
  ].filter(t => !t.hide);

  if (!loaded) return <div style={{ background: T.bg, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "system-ui", color: T.text3 }}><div>Chargement…</div></div>;
  if (!currentUser) return <LoginScreen users={users} onLogin={handleLogin} T={T} />;
  const role = ROLES.find(r => r.id === currentUser.role);

  return (
    <div style={{ fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif", background: T.bg, minHeight: "100vh", color: T.text }}>
      {realAdmin && <div style={{ background: "#DC2626", padding: "6px 14px", display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}><span style={{ color: "#fff", fontSize: 11, fontWeight: 600 }}>Vue en tant que {currentUser.firstName} ({role?.label})</span><button onClick={handleExitImpersonate} style={{ background: "#fff", border: "none", borderRadius: 5, padding: "4px 12px", color: "#DC2626", cursor: "pointer", fontSize: 11, fontWeight: 700 }}>Revenir à mon compte</button></div>}

      {/* Header */}
      <div style={{ background: T.bg2, borderBottom: `1px solid ${T.border}`, padding: "8px 16px", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {!isTech && <button onClick={() => setShowSettings(true)} style={{ background: T.bg3, border: `1px solid ${T.border}`, borderRadius: 6, width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.text2, fontSize: 14 }}>⚙</button>}
          <div style={{ width: 28, height: 28, borderRadius: 6, background: T.accent, display: "flex", alignItems: "center", justifyContent: "center" }}><span style={{ color: "#fff", fontSize: 14, fontWeight: 800 }}>E</span></div>
          <span style={{ fontSize: 15, fontWeight: 800, color: T.text }}>Extranet Parc</span>
          {!isTech && <button onClick={() => setShowNotifs(true)} style={{ background: redAlerts ? "rgba(239,68,68,0.08)" : T.bg3, border: `1px solid ${redAlerts ? "rgba(239,68,68,0.15)" : T.border}`, borderRadius: 6, width: 32, height: 32, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.text2, fontSize: 13, position: "relative" }}>
            ◉{alerts.length > 0 && <span style={{ position: "absolute", top: -3, right: -3, background: redAlerts ? "#EF4444" : "#F59E0B", color: "#fff", fontSize: 8, fontWeight: 800, borderRadius: 8, padding: "1px 4px", minWidth: 12, textAlign: "center" }}>{alerts.length}</span>}
          </button>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Tag color={role?.color}>{role?.label}</Tag>
          <Av user={currentUser} size={28} />
          <span style={{ fontSize: 12, fontWeight: 600, color: T.text }}>{currentUser.firstName}</span>
          <button onClick={handleLogout} style={{ background: "rgba(239,68,68,0.06)", border: `1px solid rgba(239,68,68,0.12)`, borderRadius: 5, padding: "5px 10px", color: "#EF4444", cursor: "pointer", fontSize: 10, fontWeight: 600 }}>Déconnexion</button>
        </div>
      </div>

      {/* Week nav + tabs */}
      <div style={{ background: T.bg2, borderBottom: `1px solid ${T.border}`, padding: "6px 16px", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        {tab === "kanban" && <>
          <button onClick={() => setWeekStart(aD(weekStart, -7))} style={{ background: T.bg3, border: `1px solid ${T.border}`, borderRadius: 5, padding: "4px 8px", cursor: "pointer", color: T.text, fontSize: 12, fontWeight: 600 }}>‹</button>
          <div style={{ position: "relative" }}>
            <button onClick={() => document.getElementById("miniCalPop") ? setShowSettings(false) : null} style={{ background: T.bg3, border: `1px solid ${T.border}`, borderRadius: 6, padding: "5px 12px", cursor: "pointer", color: T.text, fontSize: 12, fontWeight: 600 }}>{fS(weekStart)} — {fS(aD(weekStart, 6))} {aD(weekStart, 6).getFullYear()}</button>
          </div>
          <button onClick={() => setWeekStart(aD(weekStart, 7))} style={{ background: T.bg3, border: `1px solid ${T.border}`, borderRadius: 5, padding: "4px 8px", cursor: "pointer", color: T.text, fontSize: 12, fontWeight: 600 }}>›</button>
          <button onClick={() => setWeekStart(gMon(new Date()))} style={{ background: `${T.accent}10`, border: `1px solid ${T.accent}20`, borderRadius: 5, padding: "4px 10px", cursor: "pointer", color: T.accent, fontSize: 11, fontWeight: 600 }}>Aujourd'hui</button>
        </>}
        <div style={{ flex: 1 }} />
        <div style={{ display: "flex", gap: 2 }}>{TABS.map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "7px 14px", border: "none", borderRadius: 5, background: tab === t.id ? `${T.accent}12` : "transparent", color: tab === t.id ? T.accent : T.text3, cursor: "pointer", fontSize: 11, fontWeight: 600 }}>{t.l}</button>)}</div>
      </div>

      {tab === "kanban" && <KanbanTab tasks={tasks} users={users} clients={clients} machines={machines} taskTypes={taskTypes} currentUser={currentUser} onUpdate={n => w("tasks", n, setTasks)} onComplete={handleComplete} weekDates={weekDates} T={T} />}
      {tab === "machines" && <MachinesTab machines={machines} users={users} tasks={tasks} currentUser={currentUser} onUpdate={n => w("machines", n, setMachines)} T={T} />}
      {tab === "clients" && <ClientsTab clients={clients} machines={machines} tasks={tasks} users={users} taskTypes={taskTypes} onUpdateClients={n => w("clients", n, setClients)} onSaveTask={handleSaveTaskFromClient} T={T} />}
      {tab === "installs" && <InstallTab installs={installs} onUpdate={n => w("installs", n, setInstalls)} T={T} />}
      {tab === "history" && <HistoryTab tasks={tasks} users={users} taskTypes={taskTypes} T={T} />}
      {tab === "stock" && <StockTab stock={stock} users={users} consumables={consumables} zones={zones} onUpdate={n => w("stock", n, setStock)} T={T} />}

      {showSettings && <SettingsPanel users={users} currentUser={realAdmin || currentUser} onUpdateUsers={n => w("users", n, setUsers)} taskTypes={taskTypes} onUpdateTypes={n => w("taskTypes", n, setTaskTypes)} consumables={consumables} onUpdateConsumables={n => w("consumables", n, setConsumables)} zones={zones} onUpdateZones={n => w("zones", n, setZones)} onImpersonate={handleImpersonate} onClose={() => setShowSettings(false)} theme={theme} setTheme={setTheme} T={T} />}
      {showNotifs && <Modal onClose={() => setShowNotifs(false)} T={T}>
        <h3 style={{ margin: "0 0 14px", color: T.text, fontSize: 15, fontWeight: 800 }}>Notifications ({alerts.length})</h3>
        {alerts.filter(a => a.lvl === "red").length > 0 && <div style={{ marginBottom: 12 }}><div style={{ fontSize: 10, fontWeight: 600, color: "#EF4444", marginBottom: 6, textTransform: "uppercase" }}>Critiques</div>{alerts.filter(a => a.lvl === "red").map((a, i) => <div key={i} style={{ padding: "6px 10px", background: "rgba(239,68,68,0.06)", borderRadius: 5, marginBottom: 3, fontSize: 11, color: T.text, borderLeft: "3px solid #EF4444" }}>{a.msg}</div>)}</div>}
        {alerts.filter(a => a.lvl === "orange").length > 0 && <div><div style={{ fontSize: 10, fontWeight: 600, color: "#F59E0B", marginBottom: 6, textTransform: "uppercase" }}>À surveiller</div>{alerts.filter(a => a.lvl === "orange").map((a, i) => <div key={i} style={{ padding: "6px 10px", background: "rgba(245,158,11,0.06)", borderRadius: 5, marginBottom: 3, fontSize: 11, color: T.text, borderLeft: "3px solid #F59E0B" }}>{a.msg}</div>)}</div>}
        {!alerts.length && <div style={{ textAlign: "center", padding: 20, color: T.text3 }}>Aucune alerte active</div>}
      </Modal>}
    </div>
  );
}
