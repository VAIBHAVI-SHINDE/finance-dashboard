import { useState, useMemo, useEffect, useRef } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from "recharts";

/* ═══════════════════════════════════════════════════════════
   MOCK DATA
═══════════════════════════════════════════════════════════ */
const TRANSACTIONS_RAW = [
  { id:1,  date:"2024-03-01", desc:"Salary Credit",          amount: 85000, category:"Salary",        type:"income"  },
  { id:2,  date:"2024-03-02", desc:"Swiggy Food Order",       amount: -1240, category:"Food",          type:"expense" },
  { id:3,  date:"2024-03-03", desc:"Netflix Subscription",    amount:  -649, category:"Entertainment", type:"expense" },
  { id:4,  date:"2024-03-05", desc:"Uber Ride",               amount:  -320, category:"Transport",     type:"expense" },
  { id:5,  date:"2024-03-07", desc:"Freelance Payment",       amount: 12000, category:"Freelance",     type:"income"  },
  { id:6,  date:"2024-03-08", desc:"BigBasket Groceries",     amount: -2100, category:"Groceries",     type:"expense" },
  { id:7,  date:"2024-03-10", desc:"Electricity Bill",        amount: -1800, category:"Utilities",     type:"expense" },
  { id:8,  date:"2024-03-11", desc:"Amazon Purchase",         amount: -3400, category:"Shopping",      type:"expense" },
  { id:9,  date:"2024-03-12", desc:"Dividend Income",         amount:  4500, category:"Investment",    type:"income"  },
  { id:10, date:"2024-03-14", desc:"Zomato Order",            amount:  -890, category:"Food",          type:"expense" },
  { id:11, date:"2024-03-15", desc:"Gym Membership",          amount: -1500, category:"Health",        type:"expense" },
  { id:12, date:"2024-03-17", desc:"Rent Received",           amount: 18000, category:"Rent",          type:"income"  },
  { id:13, date:"2024-03-18", desc:"PharmEasy Medicine",      amount:  -560, category:"Health",        type:"expense" },
  { id:14, date:"2024-03-19", desc:"Petrol Fill",             amount: -2200, category:"Transport",     type:"expense" },
  { id:15, date:"2024-03-21", desc:"Spotify Premium",         amount:  -119, category:"Entertainment", type:"expense" },
  { id:16, date:"2024-03-22", desc:"Consulting Fee",          amount:  8000, category:"Freelance",     type:"income"  },
  { id:17, date:"2024-03-23", desc:"Restaurant Dinner",       amount: -2400, category:"Food",          type:"expense" },
  { id:18, date:"2024-03-25", desc:"Internet Bill",           amount:  -999, category:"Utilities",     type:"expense" },
  { id:19, date:"2024-03-26", desc:"Myntra Shopping",         amount: -1799, category:"Shopping",      type:"expense" },
  { id:20, date:"2024-03-28", desc:"Interest Income",         amount:  2100, category:"Investment",    type:"income"  },
  { id:21, date:"2024-03-29", desc:"Blinkit Groceries",       amount:  -680, category:"Groceries",     type:"expense" },
  { id:22, date:"2024-03-30", desc:"Medical Checkup",         amount:  -900, category:"Health",        type:"expense" },
];

const BALANCE_TREND = [
  { month:"Oct", balance:42000, income:80000, expenses:38000 },
  { month:"Nov", balance:55000, income:92000, expenses:37000 },
  { month:"Dec", balance:48000, income:88000, expenses:40000 },
  { month:"Jan", balance:63000, income:95000, expenses:32000 },
  { month:"Feb", balance:71000, income:105000, expenses:34000 },
  { month:"Mar", balance:89600, income:129600, expenses:23970 },
];

const WEEKLY = [
  { day:"Mon", spent:1240 },{ day:"Tue", spent:320 },{ day:"Wed", spent:2100 },
  { day:"Thu", spent:890 },{ day:"Fri", spent:3400 },{ day:"Sat", spent:2400 },{ day:"Sun", spent:680 },
];

const CAT_COLORS = {
  Food:"#fb923c", Transport:"#60a5fa", Entertainment:"#c084fc",
  Groceries:"#4ade80", Utilities:"#facc15", Shopping:"#f472b6",
  Health:"#2dd4bf", Salary:"#34d399", Freelance:"#818cf8",
  Investment:"#fbbf24", Rent:"#a3e635",
};

const CAT_EMOJI = { Food:"🍔",Transport:"🚗",Entertainment:"🎬",Groceries:"🛒",Utilities:"⚡",Shopping:"🛍️",Health:"💊",Salary:"💼",Freelance:"💻",Investment:"📈",Rent:"🏠" };
const CATEGORIES = Object.keys(CAT_EMOJI);
const fmt  = n => `₹${Math.abs(n).toLocaleString("en-IN")}`;
const fmtK = n => n >= 1000 ? `₹${(n/1000).toFixed(0)}k` : `₹${n}`;

/* ═══════════════════════════════════════════════════════════
   ICONS
═══════════════════════════════════════════════════════════ */
const I = ({ n, s=18, c="currentColor" }) => {
  const p = {
    wallet:   <><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M16 13a1 1 0 1 0 2 0 1 1 0 0 0-2 0"/></>,
    up:       <><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></>,
    down:     <><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></>,
    arrowup:  <><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></>,
    search:   <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    sun:      <><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></>,
    moon:     <><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    shield:   <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></>,
    eye:      <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    plus:     <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    chart:    <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/></>,
    list:     <><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>,
    bulb:     <><line x1="9" y1="18" x2="15" y2="18"/><line x1="10" y1="22" x2="14" y2="22"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></>,
    trash:    <><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
    home:     <><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>,
    x:        <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
  };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {p[n]}
    </svg>
  );
};

/* ═══════════════════════════════════════════════════════════
   ANIMATED COUNTER
═══════════════════════════════════════════════════════════ */
function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  useEffect(() => {
    let start = 0;
    const end = Math.abs(value);
    const step = end / (1000 / 16);
    clearInterval(ref.current);
    ref.current = setInterval(() => {
      start += step;
      if (start >= end) { setDisplay(end); clearInterval(ref.current); }
      else setDisplay(Math.floor(start));
    }, 16);
    return () => clearInterval(ref.current);
  }, [value]);
  return <span>₹{display.toLocaleString("en-IN")}</span>;
}

/* ═══════════════════════════════════════════════════════════
   CUSTOM TOOLTIP
═══════════════════════════════════════════════════════════ */
const CTip = ({ active, payload, label, card, border }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background:card, border:`1px solid ${border}`, borderRadius:10, padding:"10px 14px", boxShadow:"0 8px 24px rgba(0,0,0,.3)" }}>
      <p style={{ margin:"0 0 6px", fontWeight:700, fontSize:11, color:"#64748b", textTransform:"uppercase", letterSpacing:"1px" }}>{label}</p>
      {payload.map((p,i) => (
        <p key={i} style={{ margin:"2px 0", fontSize:13, fontWeight:700, color:p.color }}>{p.name}: {fmt(p.value)}</p>
      ))}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════════════════════ */
export default function App() {
  const [dark, setDark]   = useState(true);
  const [role, setRole]   = useState("admin");
  const [tab, setTab]     = useState("dashboard");
  const [search, setSearch] = useState("");
  const [fType, setFType] = useState("all");
  const [fCat, setFCat]   = useState("all");
  const [sort, setSort]   = useState("date_desc");
  const [modal, setModal] = useState(false);
  const [txns, setTxns]   = useState(TRANSACTIONS_RAW);
  const [toast, setToast] = useState(null);
  const [delId, setDelId] = useState(null);
  const [newTx, setNewTx] = useState({ desc:"", amount:"", category:"Food", type:"expense", date:"2024-03-31" });

  const showToast = (msg, color="#10b981") => { setToast({msg,color}); setTimeout(()=>setToast(null),3000); };

  const totalIncome  = txns.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const totalExpense = txns.filter(t=>t.type==="expense").reduce((s,t)=>s+Math.abs(t.amount),0);
  const balance      = totalIncome - totalExpense;
  const savingsRate  = totalIncome>0 ? ((balance/totalIncome)*100).toFixed(1) : 0;

  const spendByCat = useMemo(()=>{
    const m={};
    txns.filter(t=>t.type==="expense").forEach(t=>{ m[t.category]=(m[t.category]||0)+Math.abs(t.amount); });
    return Object.entries(m).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value);
  },[txns]);

  const topCat = spendByCat[0];

  const filtered = useMemo(()=>{
    let r=[...txns];
    if(search)        r=r.filter(t=>t.desc.toLowerCase().includes(search.toLowerCase())||t.category.toLowerCase().includes(search.toLowerCase()));
    if(fType!=="all") r=r.filter(t=>t.type===fType);
    if(fCat!=="all")  r=r.filter(t=>t.category===fCat);
    const s={date_desc:(a,b)=>new Date(b.date)-new Date(a.date),date_asc:(a,b)=>new Date(a.date)-new Date(b.date),amount_desc:(a,b)=>Math.abs(b.amount)-Math.abs(a.amount),amount_asc:(a,b)=>Math.abs(a.amount)-Math.abs(b.amount)};
    return r.sort(s[sort]);
  },[txns,search,fType,fCat,sort]);

  const addTxn = ()=>{
    if(!newTx.desc||!newTx.amount) return;
    const amt = newTx.type==="expense"?-Math.abs(parseFloat(newTx.amount)):Math.abs(parseFloat(newTx.amount));
    setTxns(p=>[{...newTx,id:Date.now(),amount:amt},...p]);
    setNewTx({desc:"",amount:"",category:"Food",type:"expense",date:"2024-03-31"});
    setModal(false);
    showToast("✓ Transaction added");
  };

  const deleteTxn = id => { setTxns(p=>p.filter(t=>t.id!==id)); setDelId(null); showToast("Transaction deleted","#ef4444"); };

  const exportCSV = ()=>{
    const rows=[["Date","Description","Category","Type","Amount"],...filtered.map(t=>[t.date,`"${t.desc}"`,t.category,t.type,t.amount])];
    const a=document.createElement("a");
    a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(rows.map(r=>r.join(",")).join("\n"));
    a.download="finflow_transactions.csv"; a.click();
    showToast("✓ CSV exported");
  };

  const d = dark;
  const C = { bg:d?"#0b0f1a":"#f1f5f9", surface:d?"#111827":"#ffffff", card:d?"#151e2d":"#ffffff", border:d?"#1e2d40":"#e2e8f0", text:d?"#e2e8f0":"#0f172a", muted:d?"#64748b":"#94a3b8", accent:"#06b6d4", green:"#10b981", red:"#ef4444", yellow:"#f59e0b" };

  const cardS = (extra={})=>({ background:C.card, border:`1px solid ${C.border}`, borderRadius:16, padding:24, ...extra });
  const inputS = { background:d?"#0b0f1a":"#f8fafc", border:`1px solid ${C.border}`, borderRadius:10, padding:"10px 14px", color:C.text, fontFamily:"inherit", fontSize:14, outline:"none", width:"100%", boxSizing:"border-box" };
  const selectS = { background:d?"#0b0f1a":"#f8fafc", border:`1px solid ${C.border}`, borderRadius:10, padding:"9px 12px", color:C.text, fontFamily:"inherit", fontSize:13, cursor:"pointer" };
  const btnS = (v="primary",ex={})=>({ display:"flex",alignItems:"center",gap:6,padding:v==="primary"?"10px 20px":"9px 16px",borderRadius:10,border:v==="outline"?`1px solid ${C.border}`:"none",cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700,background:v==="primary"?C.accent:v==="danger"?C.red:"transparent",color:v==="primary"||v==="danger"?"#fff":C.muted,transition:"all .2s",...ex });
  const badgeS = t=>({ display:"inline-flex",alignItems:"center",gap:4,padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,background:t==="income"?"#052e16":"#450a0a",color:t==="income"?"#4ade80":"#f87171",textTransform:"uppercase",letterSpacing:".5px" });
  const labelS = { fontSize:11,color:C.muted,fontWeight:700,marginBottom:6,textTransform:"uppercase",letterSpacing:"1px" };
  const valS   = { fontSize:30,fontWeight:800,lineHeight:1.1 };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-thumb{background:${C.border};border-radius:3px}
        select option{background:${d?"#111827":"#fff"}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideRight{from{opacity:0;transform:translateX(80px)}to{opacity:1;transform:translateX(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
        .ch:hover{transform:translateY(-2px);box-shadow:0 12px 32px rgba(0,0,0,.2);transition:all .2s}
        .rh:hover{background:${d?"rgba(255,255,255,.025)":"rgba(0,0,0,.02)"}!important}
        .ntab:hover{color:${C.accent}!important}
        .glow:hover{box-shadow:0 0 18px ${C.accent}44}
      `}</style>

      <div style={{ minHeight:"100vh", background:C.bg, color:C.text, fontFamily:"'Plus Jakarta Sans',sans-serif", transition:"background .3s,color .3s" }}>

        {/* ── NAV ── */}
        <nav style={{ background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"0 32px", display:"flex", alignItems:"center", justifyContent:"space-between", height:64, position:"sticky", top:0, zIndex:100 }}>
          <div style={{ display:"flex", alignItems:"center", gap:36 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${C.accent},#6366f1)`,display:"flex",alignItems:"center",justifyContent:"center" }}>
                <I n="chart" s={16} c="#fff"/>
              </div>
              <span style={{ fontWeight:800, fontSize:19, letterSpacing:"-0.5px" }}>FinFlow</span>
            </div>
            <div style={{ display:"flex", gap:2 }}>
              {[{id:"dashboard",label:"Overview",icon:"home"},{id:"transactions",label:"Transactions",icon:"list"},{id:"insights",label:"Insights",icon:"bulb"}].map(t=>(
                <button key={t.id} className="ntab" onClick={()=>setTab(t.id)} style={{ display:"flex",alignItems:"center",gap:7,padding:"7px 16px",borderRadius:10,border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:600,background:tab===t.id?(d?"#1e293b":"#f0f9ff"):"transparent",color:tab===t.id?C.accent:C.muted,transition:"all .2s" }}>
                  <I n={t.icon} s={14}/> {t.label}
                </button>
              ))}
            </div>
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ display:"flex",alignItems:"center",gap:8,background:d?"#1e293b":"#f1f5f9",borderRadius:10,padding:"6px 12px",border:`1px solid ${C.border}` }}>
              <I n={role==="admin"?"shield":"eye"} s={13} c={role==="admin"?C.accent:C.muted}/>
              <select value={role} onChange={e=>setRole(e.target.value)} style={{ background:"transparent",border:"none",color:C.text,fontFamily:"inherit",fontSize:13,fontWeight:700,cursor:"pointer",outline:"none" }}>
                <option value="admin">Admin</option>
                <option value="viewer">Viewer</option>
              </select>
            </div>
            <button onClick={()=>setDark(!d)} style={{ ...btnS("outline"),padding:"8px 12px" }}><I n={d?"sun":"moon"} s={15}/></button>
            {role==="admin"&&<button onClick={()=>setModal(true)} className="glow" style={btnS("primary")}><I n="plus" s={15}/> New Transaction</button>}
          </div>
        </nav>

        <div style={{ padding:"32px", maxWidth:1440, margin:"0 auto" }}>

          {/* ══════════ DASHBOARD ══════════ */}
          {tab==="dashboard"&&(
            <div style={{ animation:"fadeUp .4s ease" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:28 }}>
                <div>
                  <p style={{ margin:0,fontSize:12,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:"1px" }}>March 2024</p>
                  <h1 style={{ margin:"4px 0 0",fontWeight:800,fontSize:28,letterSpacing:"-1px" }}>Financial Overview</h1>
                </div>
                <div style={{ display:"flex",alignItems:"center",gap:6,background:d?"#052e16":"#ecfdf5",borderRadius:10,padding:"6px 14px" }}>
                  <span style={{ width:8,height:8,borderRadius:"50%",background:C.green,animation:"pulse 2s infinite" }}/>
                  <span style={{ fontSize:12,fontWeight:700,color:C.green }}>Live · March 2024</span>
                </div>
              </div>

              {/* Summary Cards */}
              <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:20 }}>
                {[
                  { l:"Net Balance",    v:balance,                                       icon:"wallet", c:C.accent, sub:`${savingsRate}% savings rate` },
                  { l:"Total Income",   v:totalIncome,                                   icon:"arrowup",c:C.green,  sub:`${txns.filter(t=>t.type==="income").length} transactions` },
                  { l:"Total Expenses", v:totalExpense,                                  icon:"down",   c:C.red,    sub:`${txns.filter(t=>t.type==="expense").length} transactions` },
                  { l:"Daily Average",  v:Math.round(totalExpense/30),                   icon:"chart",  c:C.yellow, sub:"Avg spend per day" },
                ].map((c,i)=>(
                  <div key={i} className="ch" style={{ ...cardS(),position:"relative",overflow:"hidden",animation:`fadeUp .4s ease ${i*.08}s both` }}>
                    <div style={{ position:"absolute",top:0,left:0,width:3,height:"100%",background:c.c,borderRadius:"16px 0 0 16px" }}/>
                    <div style={{ position:"absolute",top:-15,right:-15,width:70,height:70,borderRadius:"50%",background:c.c+"18" }}/>
                    <div style={{ ...labelS }}>{c.l}</div>
                    <div style={{ ...valS,color:c.c,margin:"4px 0 8px" }}><AnimatedNumber value={c.v}/></div>
                    <div style={{ fontSize:12,color:C.muted,fontWeight:500 }}>{c.sub}</div>
                  </div>
                ))}
              </div>

              {/* Charts Row 1 */}
              <div style={{ display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:16 }}>
                <div style={cardS()}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20 }}>
                    <div>
                      <div style={labelS}>Balance Trend</div>
                      <div style={{ fontWeight:700,fontSize:16 }}>Last 6 Months</div>
                    </div>
                    <div style={{ display:"flex",gap:16 }}>
                      {[{c:C.accent,l:"Balance"},{c:C.green,l:"Income"},{c:C.red,l:"Expenses"}].map(x=>(
                        <span key={x.l} style={{ display:"flex",alignItems:"center",gap:5,fontSize:12,color:C.muted }}>
                          <span style={{ width:10,height:3,borderRadius:2,background:x.c }}/>
                          {x.l}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={BALANCE_TREND}>
                      <defs>
                        {[["ga",C.accent],["gb",C.green],["gc",C.red]].map(([id,col])=>(
                          <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={col} stopOpacity={.25}/><stop offset="95%" stopColor={col} stopOpacity={0}/>
                          </linearGradient>
                        ))}
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                      <XAxis dataKey="month" stroke={C.muted} tick={{fontSize:12}} axisLine={false} tickLine={false}/>
                      <YAxis stroke={C.muted} tick={{fontSize:11}} tickFormatter={fmtK} axisLine={false} tickLine={false}/>
                      <Tooltip content={<CTip card={C.card} border={C.border}/>}/>
                      <Area type="monotone" dataKey="balance"  stroke={C.accent} fill="url(#ga)" strokeWidth={2.5} name="Balance"/>
                      <Area type="monotone" dataKey="income"   stroke={C.green}  fill="url(#gb)" strokeWidth={2}   name="Income"/>
                      <Area type="monotone" dataKey="expenses" stroke={C.red}    fill="url(#gc)" strokeWidth={2}   name="Expenses"/>
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div style={cardS()}>
                  <div style={labelS}>Category Split</div>
                  <div style={{ fontWeight:700,fontSize:16,marginBottom:12 }}>Spending Breakdown</div>
                  <ResponsiveContainer width="100%" height={150}>
                    <PieChart>
                      <Pie
  data={spendByCat}
  cx="50%"
  cy="50%"
  innerRadius={45}
  outerRadius={70}
  paddingAngle={2}
  dataKey="value"
  strokeWidth={0}
>
  {spendByCat.map((e, i) => (
    <Cell key={i} fill={CAT_COLORS[e.name] || "#818cf8"} />
  ))}
</Pie>
                      <Tooltip formatter={v=>fmt(v)} contentStyle={{background:C.card,border:`1px solid ${C.border}`,borderRadius:8,fontSize:12}}/>
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display:"flex",flexDirection:"column",gap:6,marginTop:8 }}>
                    {spendByCat.slice(0,4).map((c,i)=>(
                      <div key={i} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:12 }}>
                        <span style={{ display:"flex",alignItems:"center",gap:6,color:C.muted }}>
                          <span style={{ width:8,height:8,borderRadius:2,background:CAT_COLORS[c.name]||"#818cf8" }}/>{c.name}
                        </span>
                        <span style={{ fontWeight:700,color:C.text }}>{fmt(c.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Charts Row 2 */}
              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
                <div style={cardS()}>
                  <div style={labelS}>This Week</div>
                  <div style={{ fontWeight:700,fontSize:16,marginBottom:16 }}>Daily Spending Pattern</div>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={WEEKLY} barSize={30}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                      <XAxis dataKey="day" stroke={C.muted} tick={{fontSize:12}} axisLine={false} tickLine={false}/>
                      <YAxis stroke={C.muted} tick={{fontSize:11}} tickFormatter={fmtK} axisLine={false} tickLine={false}/>
                      <Tooltip content={<CTip card={C.card} border={C.border}/>}/>
                      <Bar dataKey="spent" name="Spent" radius={[6,6,0,0]}>
                        {WEEKLY.map((e,i)=><Cell key={i} fill={e.spent===Math.max(...WEEKLY.map(w=>w.spent))?C.accent:(d?"#1e293b":"#e2e8f0")}/>)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div style={cardS()}>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16 }}>
                    <div>
                      <div style={labelS}>Latest Activity</div>
                      <div style={{ fontWeight:700,fontSize:16 }}>Recent Transactions</div>
                    </div>
                    <button onClick={()=>setTab("transactions")} style={{ background:"none",border:"none",cursor:"pointer",color:C.accent,fontSize:12,fontWeight:700,fontFamily:"inherit" }}>View all →</button>
                  </div>
                  {txns.slice(0,5).map((t,i)=>(
                    <div key={t.id} style={{ display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 0",borderBottom:i<4?`1px solid ${C.border}`:"none" }}>
                      <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                        <div style={{ width:36,height:36,borderRadius:10,background:CAT_COLORS[t.category]+"22",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16 }}>
                          {CAT_EMOJI[t.category]||"💰"}
                        </div>
                        <div>
                          <div style={{ fontWeight:600,fontSize:13 }}>{t.desc}</div>
                          <div style={{ fontSize:11,color:C.muted }}>{t.date} · {t.category}</div>
                        </div>
                      </div>
                      <span style={{ fontWeight:800,fontSize:14,color:t.type==="income"?C.green:C.red }}>
                        {t.type==="income"?"+":"-"}{fmt(t.amount)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ══════════ TRANSACTIONS ══════════ */}
          {tab==="transactions"&&(
            <div style={{ animation:"fadeUp .4s ease" }}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-end",marginBottom:24 }}>
                <div>
                  <p style={{ margin:0,fontSize:12,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:"1px" }}>All Records</p>
                  <h1 style={{ margin:"4px 0 0",fontWeight:800,fontSize:28,letterSpacing:"-1px" }}>Transactions</h1>
                </div>
                <div style={{ display:"flex",gap:8 }}>
                  <button onClick={exportCSV} style={btnS("outline")}><I n="download" s={14}/> Export CSV</button>
                  {role==="admin"&&<button onClick={()=>setModal(true)} className="glow" style={btnS("primary")}><I n="plus" s={14}/> Add Transaction</button>}
                </div>
              </div>

              {/* Quick Stats */}
              <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:12,marginBottom:16 }}>
                {[
                  { l:"Showing", v:filtered.length+" records", c:C.accent },
                  { l:"Income",  v:fmt(filtered.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0)), c:C.green },
                  { l:"Expenses",v:fmt(filtered.filter(t=>t.type==="expense").reduce((s,t)=>s+Math.abs(t.amount),0)), c:C.red },
                  { l:"Net",     v:fmt(Math.abs(filtered.reduce((s,t)=>s+t.amount,0))), c:C.yellow },
                ].map((s,i)=>(
                  <div key={i} style={{ ...cardS({padding:"14px 18px"}) }}>
                    <div style={labelS}>{s.l}</div>
                    <div style={{ fontWeight:800,fontSize:18,color:s.c }}>{s.v}</div>
                  </div>
                ))}
              </div>

              {/* Filters */}
              <div style={{ ...cardS({padding:"16px 20px",marginBottom:16}),display:"flex",gap:10,flexWrap:"wrap",alignItems:"center" }}>
                <div style={{ display:"flex",alignItems:"center",gap:8,flex:1,minWidth:200,background:d?"#0b0f1a":"#f8fafc",border:`1px solid ${C.border}`,borderRadius:10,padding:"9px 14px" }}>
                  <I n="search" s={14} c={C.muted}/>
                  <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search transactions…" style={{ background:"transparent",border:"none",outline:"none",color:C.text,fontFamily:"inherit",fontSize:13,flex:1 }}/>
                  {search&&<button onClick={()=>setSearch("")} style={{ background:"none",border:"none",cursor:"pointer",color:C.muted,padding:0,display:"flex" }}><I n="x" s={13}/></button>}
                </div>
                <select value={fType} onChange={e=>setFType(e.target.value)} style={selectS}>
                  <option value="all">All Types</option><option value="income">Income</option><option value="expense">Expense</option>
                </select>
                <select value={fCat} onChange={e=>setFCat(e.target.value)} style={selectS}>
                  <option value="all">All Categories</option>
                  {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                </select>
                <select value={sort} onChange={e=>setSort(e.target.value)} style={selectS}>
                  <option value="date_desc">Newest First</option><option value="date_asc">Oldest First</option>
                  <option value="amount_desc">Highest Amount</option><option value="amount_asc">Lowest Amount</option>
                </select>
                {(search||fType!=="all"||fCat!=="all")&&(
                  <button onClick={()=>{setSearch("");setFType("all");setFCat("all");}} style={{ ...btnS("ghost"),color:C.red,fontSize:12 }}>Clear filters</button>
                )}
              </div>

              {/* Table */}
              <div style={{ ...cardS({padding:0}),overflow:"hidden" }}>
                {filtered.length===0?(
                  <div style={{ textAlign:"center",padding:"64px 0",color:C.muted }}>
                    <div style={{ fontSize:40,marginBottom:12 }}>🔍</div>
                    <div style={{ fontWeight:700,fontSize:16,marginBottom:4 }}>No transactions found</div>
                    <div style={{ fontSize:13 }}>Try adjusting your filters</div>
                  </div>
                ):(
                  <div style={{ overflowX:"auto" }}>
                    <table style={{ width:"100%",borderCollapse:"collapse",fontSize:13 }}>
                      <thead>
                        <tr style={{ borderBottom:`1px solid ${C.border}`,background:d?"#0d1625":"#f8fafc" }}>
                          {["Date","Description","Category","Type","Amount",""].map((h,i)=>(
                            <th key={i} style={{ padding:"12px 20px",textAlign:"left",color:C.muted,fontWeight:700,fontSize:11,textTransform:"uppercase",letterSpacing:"1px" }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map(t=>(
                          <tr key={t.id} className="rh" style={{ borderBottom:`1px solid ${C.border}`,transition:"background .15s" }}>
                            <td style={{ padding:"14px 20px",color:C.muted,fontWeight:500,whiteSpace:"nowrap" }}>{t.date}</td>
                            <td style={{ padding:"14px 20px" }}>
                              <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                                <span style={{ fontSize:18 }}>{CAT_EMOJI[t.category]||"💰"}</span>
                                <span style={{ fontWeight:600 }}>{t.desc}</span>
                              </div>
                            </td>
                            <td style={{ padding:"14px 20px" }}>
                              <span style={{ display:"inline-flex",alignItems:"center",gap:5,background:CAT_COLORS[t.category]+"22",color:CAT_COLORS[t.category]||C.muted,borderRadius:20,padding:"3px 10px",fontSize:12,fontWeight:600 }}>
                                <span style={{ width:6,height:6,borderRadius:"50%",background:CAT_COLORS[t.category]||C.muted }}/>{t.category}
                              </span>
                            </td>
                            <td style={{ padding:"14px 20px" }}><span style={badgeS(t.type)}>{t.type}</span></td>
                            <td style={{ padding:"14px 20px",fontWeight:800,fontSize:14,color:t.type==="income"?C.green:C.red }}>
                              {t.type==="income"?"+":"-"}{fmt(t.amount)}
                            </td>
                            <td style={{ padding:"14px 20px" }}>
                              {role==="admin"&&(
                                <button onClick={()=>setDelId(t.id)} style={{ background:"none",border:"none",cursor:"pointer",color:C.muted,padding:"4px",display:"flex",borderRadius:6 }}>
                                  <I n="trash" s={14}/>
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══════════ INSIGHTS ══════════ */}
          {tab==="insights"&&(
            <div style={{ animation:"fadeUp .4s ease" }}>
              <div style={{ marginBottom:28 }}>
                <p style={{ margin:0,fontSize:12,color:C.muted,fontWeight:700,textTransform:"uppercase",letterSpacing:"1px" }}>Analytics</p>
                <h1 style={{ margin:"4px 0 0",fontWeight:800,fontSize:28,letterSpacing:"-1px" }}>Smart Insights</h1>
              </div>

              <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:16,marginBottom:20 }}>
                {[
                  { l:"Top Category",    v:topCat?.name||"—",   sub:fmt(topCat?.value||0)+" spent",                  emoji:"🏆", c:C.yellow },
                  { l:"Savings Rate",    v:savingsRate+"%",       sub:savingsRate>20?"Above 20% ✓":"Below 20% target", emoji:"💰", c:savingsRate>20?C.green:C.red },
                  { l:"Avg Expense",     v:fmt(totalExpense/Math.max(1,txns.filter(t=>t.type==="expense").length)), sub:"Per transaction", emoji:"📊", c:C.accent },
                  { l:"Income Streams",  v:String([...new Set(txns.filter(t=>t.type==="income").map(t=>t.category))].length), sub:"Distinct sources", emoji:"🌊", c:"#a855f7" },
                ].map((c,i)=>(
                  <div key={i} className="ch" style={{ ...cardS(),animation:`fadeUp .4s ease ${i*.08}s both` }}>
                    <div style={{ fontSize:28,marginBottom:8 }}>{c.emoji}</div>
                    <div style={labelS}>{c.l}</div>
                    <div style={{ fontWeight:800,fontSize:26,color:c.c,margin:"2px 0 4px" }}>{c.v}</div>
                    <div style={{ fontSize:12,color:C.muted }}>{c.sub}</div>
                  </div>
                ))}
              </div>

              <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16 }}>
                <div style={cardS()}>
                  <div style={labelS}>Spending Distribution</div>
                  <div style={{ fontWeight:700,fontSize:16,marginBottom:20 }}>Category Breakdown</div>
                  {spendByCat.map((c,i)=>(
                    <div key={i} style={{ marginBottom:14 }}>
                      <div style={{ display:"flex",justifyContent:"space-between",marginBottom:5,fontSize:13 }}>
                        <span style={{ display:"flex",alignItems:"center",gap:8,fontWeight:600 }}>
                          <span style={{ width:10,height:10,borderRadius:3,background:CAT_COLORS[c.name]||"#818cf8" }}/>{c.name}
                        </span>
                        <span style={{ fontWeight:700,color:CAT_COLORS[c.name]||C.text }}>{fmt(c.value)}</span>
                      </div>
                      <div style={{ height:7,background:d?"#1e293b":"#e2e8f0",borderRadius:4,overflow:"hidden" }}>
                        <div style={{ height:"100%",width:`${(c.value/totalExpense*100).toFixed(1)}%`,background:CAT_COLORS[c.name]||"#818cf8",borderRadius:4,transition:"width 1.2s cubic-bezier(.4,0,.2,1)" }}/>
                      </div>
                      <div style={{ fontSize:11,color:C.muted,marginTop:2 }}>{(c.value/totalExpense*100).toFixed(1)}% of expenses</div>
                    </div>
                  ))}
                </div>

                <div style={cardS()}>
                  <div style={labelS}>Monthly Comparison</div>
                  <div style={{ fontWeight:700,fontSize:16,marginBottom:16 }}>Income vs Expenses</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={BALANCE_TREND}>
                      <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false}/>
                      <XAxis dataKey="month" stroke={C.muted} tick={{fontSize:12}} axisLine={false} tickLine={false}/>
                      <YAxis stroke={C.muted} tick={{fontSize:11}} tickFormatter={fmtK} axisLine={false} tickLine={false}/>
                      <Tooltip content={<CTip card={C.card} border={C.border}/>}/>
                      <Line type="monotone" dataKey="income"   stroke={C.green} strokeWidth={2.5} dot={{fill:C.green,r:4}}   name="Income"/>
                      <Line type="monotone" dataKey="expenses" stroke={C.red}   strokeWidth={2.5} dot={{fill:C.red,r:4}}     name="Expenses"/>
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12 }}>
                {[
                  { emoji:"💡", title:"Spending Alert",   color:C.yellow, body:`${topCat?.name} is your top expense at ${fmt(topCat?.value||0)}. Consider setting a budget cap.` },
                  { emoji:"📈", title:"Savings Health",   color:savingsRate>20?C.green:C.red, body:`Your ${savingsRate}% savings rate is ${savingsRate>20?"above":"below"} the 20% benchmark.` },
                  { emoji:"🔄", title:"Income Diversity", color:C.accent, body:`${[...new Set(txns.filter(t=>t.type==="income").map(t=>t.category))].length} income sources diversifies your risk.` },
                  { emoji:"📅", title:"Transaction Pace", color:"#a855f7", body:`${txns.length} transactions this month = ${(txns.length/30).toFixed(1)}/day average.` },
                  { emoji:"⚡", title:"Quick Win",        color:C.green, body:`Reducing Entertainment spend could save you ${fmt(spendByCat.find(c=>c.name==="Entertainment")?.value||0)} next month.` },
                  { emoji:"🎯", title:"Annual Projection",color:C.yellow, body:`At current pace, your projected annual savings = ${fmt(balance*12)}.` },
                ].map((n,i)=>(
                  <div key={i} className="ch" style={{ ...cardS(),borderTop:`3px solid ${n.color}`,animation:`fadeUp .4s ease ${i*.06}s both` }}>
                    <div style={{ fontSize:22,marginBottom:8 }}>{n.emoji}</div>
                    <div style={{ fontWeight:700,marginBottom:6,color:n.color }}>{n.title}</div>
                    <div style={{ fontSize:13,color:C.muted,lineHeight:1.7 }}>{n.body}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ══ ADD TRANSACTION MODAL ══ */}
        {modal&&(
          <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,.7)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200,backdropFilter:"blur(4px)" }} onClick={()=>setModal(false)}>
            <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:20,padding:32,width:400,boxShadow:"0 24px 48px rgba(0,0,0,.5)",animation:"fadeUp .25s ease" }} onClick={e=>e.stopPropagation()}>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:24 }}>
                <h3 style={{ margin:0,fontWeight:800,fontSize:20 }}>New Transaction</h3>
                <button onClick={()=>setModal(false)} style={{ background:"none",border:"none",cursor:"pointer",color:C.muted,padding:4,display:"flex" }}><I n="x" s={18}/></button>
              </div>
              <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:8 }}>
                  {["expense","income"].map(t=>(
                    <button key={t} onClick={()=>setNewTx({...newTx,type:t})} style={{ padding:"10px",borderRadius:10,border:`2px solid ${newTx.type===t?(t==="income"?C.green:C.red):C.border}`,cursor:"pointer",fontFamily:"inherit",fontSize:13,fontWeight:700,background:newTx.type===t?(t==="income"?"#052e16":"#450a0a"):"transparent",color:newTx.type===t?(t==="income"?C.green:C.red):C.muted,transition:"all .2s" }}>
                      {t==="income"?"↑ Income":"↓ Expense"}
                    </button>
                  ))}
                </div>
                <div><div style={labelS}>Description</div><input value={newTx.desc} onChange={e=>setNewTx({...newTx,desc:e.target.value})} placeholder="e.g. Swiggy Order" style={inputS}/></div>
                <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
                  <div><div style={labelS}>Amount (₹)</div><input type="number" value={newTx.amount} onChange={e=>setNewTx({...newTx,amount:e.target.value})} placeholder="0" style={inputS}/></div>
                  <div><div style={labelS}>Date</div><input type="date" value={newTx.date} onChange={e=>setNewTx({...newTx,date:e.target.value})} style={inputS}/></div>
                </div>
                <div>
                  <div style={labelS}>Category</div>
                  <select value={newTx.category} onChange={e=>setNewTx({...newTx,category:e.target.value})} style={{...inputS}}>
                    {CATEGORIES.map(c=><option key={c}>{c}</option>)}
                  </select>
                </div>
                <div style={{ display:"flex",gap:10,marginTop:4 }}>
                  <button onClick={()=>setModal(false)} style={{...btnS("outline"),flex:1,justifyContent:"center"}}>Cancel</button>
                  <button onClick={addTxn} className="glow" style={{...btnS("primary"),flex:1,justifyContent:"center",background:newTx.type==="income"?C.green:C.accent}}>Add Transaction</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══ DELETE CONFIRM ══ */}
        {delId&&(
          <div style={{ position:"fixed",inset:0,background:"rgba(0,0,0,.7)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:200 }} onClick={()=>setDelId(null)}>
            <div style={{ background:C.card,border:`1px solid ${C.border}`,borderRadius:20,padding:32,width:320,textAlign:"center",animation:"fadeUp .2s ease" }} onClick={e=>e.stopPropagation()}>
              <div style={{ fontSize:40,marginBottom:12 }}>🗑️</div>
              <div style={{ fontWeight:800,fontSize:18,marginBottom:8 }}>Delete Transaction?</div>
              <div style={{ color:C.muted,fontSize:14,marginBottom:24 }}>This cannot be undone.</div>
              <div style={{ display:"flex",gap:10 }}>
                <button onClick={()=>setDelId(null)} style={{...btnS("outline"),flex:1,justifyContent:"center"}}>Cancel</button>
                <button onClick={()=>deleteTxn(delId)} style={{...btnS("danger"),flex:1,justifyContent:"center"}}>Delete</button>
              </div>
            </div>
          </div>
        )}

        {/* ══ TOAST ══ */}
        {toast&&(
          <div style={{ position:"fixed",bottom:24,right:24,background:toast.color,color:"#fff",borderRadius:12,padding:"12px 20px",fontWeight:700,fontSize:13,boxShadow:"0 8px 24px rgba(0,0,0,.3)",animation:"slideRight .3s ease",zIndex:300 }}>
            {toast.msg}
          </div>
        )}
      </div>
    </>
  );
}
