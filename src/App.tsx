import { useState, useRef, useEffect } from "react";

const B="#4A90D9", G="#5BA85A";
const grad=`linear-gradient(135deg,${B},${G})`;
const SQ="#2d8653", SA="#f59e0b", SB="#1e3a5f", SR="#ef4444";

const TN_DISTRICTS=["Ariyalur","Chengalpattu","Chennai","Coimbatore","Cuddalore","Dharmapuri","Dindigul","Erode","Kallakurichi","Kanchipuram","Kanyakumari","Karur","Krishnagiri","Madurai","Mayiladuthurai","Nagapattinam","Namakkal","Nilgiris","Perambalur","Pudukkottai","Ramanathapuram","Ranipet","Salem","Sivaganga","Tenkasi","Thanjavur","Theni","Thoothukudi","Tiruchirappalli","Tirunelveli","Tirupattur","Tiruppur","Tiruvallur","Tiruvannamalai","Tiruvarur","Vellore","Viluppuram","Virudhunagar"];

const makeTispureId = d => "TISP-"+(d?.mobile||"0000000000").replace(/\D/g,"").slice(-5)+"-"+(d?.name||"USR").replace(/\s+/g,"").slice(0,3).toUpperCase();

const REGION_PROFILES=[
  {keys:["kanyakumari"],zone:"Far South Coast",peakSunHrs:5.8,score:96,districtFact:"Kanyakumari receives the highest solar irradiance in Tamil Nadu — 5.8 peak sun hours/day.",tip:"On-grid solar + net metering delivers fastest payback in TN (~3 yrs)."},
  {keys:["tirunelveli","tenkasi"],zone:"Southern Inland",peakSunHrs:5.7,score:94,districtFact:"Tirunelveli–Tenkasi belt is a premium solar zone with 5.7 peak sun hours/day.",tip:"Ideal for large rooftop installs. Clean panels monthly."},
  {keys:["thoothukudi","tuticorin"],zone:"Gulf Coast",peakSunHrs:5.6,score:93,districtFact:"Thoothukudi averages 5.6 peak sun hours/day.",tip:"Use marine-grade mounting structures and rinse panels fortnightly."},
  {keys:["virudhunagar"],zone:"South-Central Dry Belt",peakSunHrs:5.5,score:91,districtFact:"Virudhunagar sits in TN's dry interior belt averaging 5.5 peak sun hours/day.",tip:"Minimal monsoon shading makes this ideal for solar."},
  {keys:["ramanathapuram"],zone:"Southeast Coast",peakSunHrs:5.6,score:92,districtFact:"Ramanathapuram averages 5.6 peak sun hours/day.",tip:"Cyclone-resistant mounting with wind load rating >150 km/h is essential."},
  {keys:["madurai"],zone:"Central Tamil Nadu",peakSunHrs:5.4,score:89,districtFact:"Madurai averages 5.4 peak sun hours/day.",tip:"5kW system covers most AC-heavy homes."},
  {keys:["theni"],zone:"Theni Highlands",peakSunHrs:5.3,score:87,districtFact:"Theni district's plains receive 5.3 peak sun hours/day.",tip:"Confirm site irradiance with installer for hilly micro-pockets."},
  {keys:["dindigul"],zone:"Dindigul Hills & Plains",peakSunHrs:5.3,score:87,districtFact:"Dindigul averages 5.3 peak sun hours/day.",tip:"Verify site irradiance before sizing."},
  {keys:["sivaganga"],zone:"Central-East",peakSunHrs:5.4,score:88,districtFact:"Sivaganga receives 5.4 peak sun hours/day.",tip:"Good candidate for large residential and agricultural solar."},
  {keys:["pudukkottai"],zone:"East-Central",peakSunHrs:5.3,score:86,districtFact:"Pudukkottai receives 5.3 peak sun hours/day.",tip:"Consider bi-facial panels for slightly higher yield."},
  {keys:["tiruchirappalli","trichy"],zone:"Cauvery Delta North",peakSunHrs:5.3,score:87,districtFact:"Trichy averages 5.3 peak sun hours/day.",tip:"Reliable sun with brief NE monsoon cloud (Oct–Dec)."},
  {keys:["thanjavur","kumbakonam"],zone:"Cauvery Delta",peakSunHrs:5.1,score:83,districtFact:"Thanjavur receives 5.1 peak sun hours/day.",tip:"Factor a 10% monsoon output derate (Oct–Dec)."},
  {keys:["tiruvarur","nagapattinam","mayiladuthurai"],zone:"Cauvery Coastal Delta",peakSunHrs:5.0,score:81,districtFact:"The Cauvery coastal delta receives 5.0 peak sun hours/day.",tip:"Size system with 15% monsoon derate."},
  {keys:["coimbatore"],zone:"Western Plains",peakSunHrs:5.2,score:85,districtFact:"Coimbatore averages 5.2 peak sun hours/day.",tip:"Commercial buildings qualify for 40% accelerated depreciation."},
  {keys:["tiruppur"],zone:"Textile Belt",peakSunHrs:5.2,score:85,districtFact:"Tiruppur averages 5.2 peak sun hours/day.",tip:"Size system to cover 6–10am peak loads for maximum TOD bill savings."},
  {keys:["erode"],zone:"Western Plains",peakSunHrs:5.2,score:85,districtFact:"Erode averages 5.2 peak sun hours/day.",tip:"Consider ground-mounted solar if rooftop space is limited."},
  {keys:["salem"],zone:"Salem Industrial",peakSunHrs:5.1,score:84,districtFact:"Salem averages 5.1 peak sun hours/day.",tip:"Commercial solar + net billing gives strong 4–5 year payback."},
  {keys:["namakkal"],zone:"Central Highlands",peakSunHrs:5.1,score:84,districtFact:"Namakkal averages 5.1 peak sun hours/day.",tip:"Metal-roof warehouses are ideal solar hosts."},
  {keys:["dharmapuri","krishnagiri"],zone:"Eastern Ghats Foothills",peakSunHrs:5.0,score:82,districtFact:"Dharmapuri–Krishnagiri receive 5.0 peak sun hours/day.",tip:"Hosur industrial corridor — commercial solar ROI strong at 4–5 years."},
  {keys:["chennai"],zone:"North Coastal Chennai",peakSunHrs:4.9,score:78,districtFact:"Chennai averages 4.9 peak sun hours/day.",tip:"Choose mono PERC or TOPCon panels with temp coefficient below -0.35%/°C."},
  {keys:["tiruvallur"],zone:"North Chennai Belt",peakSunHrs:4.9,score:78,districtFact:"Tiruvallur averages 4.9 peak sun hours/day.",tip:"Check for rooftop shading from adjacent factory structures."},
  {keys:["chengalpattu"],zone:"South Chennai Corridor",peakSunHrs:5.0,score:79,districtFact:"Chengalpattu averages 5.0 peak sun hours/day.",tip:"Urban shading can reduce yield by 10–15%. Always get a shading analysis."},
  {keys:["kanchipuram"],zone:"North Interior",peakSunHrs:5.0,score:80,districtFact:"Kanchipuram averages 5.0 peak sun hours/day.",tip:"Less coastal humidity than Chennai means slightly better panel longevity."},
  {keys:["vellore"],zone:"North-West",peakSunHrs:5.0,score:80,districtFact:"Vellore averages 5.0 peak sun hours/day.",tip:"Leather/tanning industry units can offset heavy electricity use."},
  {keys:["ranipet"],zone:"North-West Industrial",peakSunHrs:5.0,score:80,districtFact:"Ranipet averages 5.0 peak sun hours/day.",tip:"Auto-ancillary units running day shifts benefit most."},
  {keys:["tirupattur"],zone:"North-West Hills",peakSunHrs:4.9,score:78,districtFact:"Tirupattur averages 4.9 peak sun hours/day.",tip:"South-facing roof at 10–15° tilt is optimal."},
  {keys:["tiruvannamalai"],zone:"North-Central",peakSunHrs:5.0,score:81,districtFact:"Tiruvannamalai averages 5.0 peak sun hours/day.",tip:"Religious establishments and hotels benefit from solar's consistent daytime generation."},
  {keys:["villupuram"],zone:"North-East Interior",peakSunHrs:5.0,score:80,districtFact:"Villupuram averages 5.0 peak sun hours/day.",tip:"Solar water-pumping on LT-V free tariff is cost-effective."},
  {keys:["kallakurichi"],zone:"North-East Interior",peakSunHrs:5.0,score:79,districtFact:"Kallakurichi averages 5.0 peak sun hours/day.",tip:"Low urban density means minimal shading losses."},
  {keys:["cuddalore"],zone:"East Coast Industrial",peakSunHrs:5.0,score:79,districtFact:"Cuddalore averages 5.0 peak sun hours/day.",tip:"NE monsoon reduces output ~12% in Oct–Dec."},
  {keys:["perambalur"],zone:"Central-North",peakSunHrs:5.2,score:84,districtFact:"Perambalur averages 5.2 peak sun hours/day.",tip:"Cement and industrial consumers benefit most from commercial solar."},
  {keys:["ariyalur"],zone:"Central-North",peakSunHrs:5.2,score:84,districtFact:"Ariyalur averages 5.2 peak sun hours/day.",tip:"Large industrial consumers should explore open-access solar."},
  {keys:["karur"],zone:"Central Textile",peakSunHrs:5.2,score:84,districtFact:"Karur averages 5.2 peak sun hours/day.",tip:"Home textile units achieve near-perfect solar load matching."},
  {keys:["nilgiris","ooty"],zone:"Nilgiri Hills",peakSunHrs:3.8,score:58,districtFact:"The Nilgiris averages only 3.8 peak sun hours/day.",tip:"Longer payback (~8–10 yrs). A hybrid system with battery storage is recommended."},
];

function getRegionProfile(city) {
  const c=(city||"").toLowerCase().replace(/[^a-z\s]/g,"");
  return REGION_PROFILES.find(p=>p.keys.some(k=>c.includes(k)))||
    {zone:"Tamil Nadu",peakSunHrs:5.0,score:80,districtFact:"Tamil Nadu averages 4.8–5.5 peak sun hours/day across most districts.",tip:"Get a site-specific irradiance assessment from an MNRE-empanelled installer."};
}

// ─── DOMESTIC BILL CALCULATOR ───────────────────────────────────────────────
// Source: TNERC Tariff Order No.6 of 2024 (effective 1 July 2024).
// Tamil Nadu uses BI-MONTHLY (60-day) billing for domestic consumers.
// The free-unit scheme and tariff slabs apply to the full bi-monthly reading.
//
// May 2026 CM scheme: 200 units FREE bi-monthly for consumers whose
//   bi-monthly consumption is ≤500 units (Tier 1).
//   Consumers >500 units bi-monthly (Tier 2) get only 100 units free.
//
// TELESCOPIC slabs (each rate applies only to units within that band):
// Tier 1 (≤500 bi-monthly):
//   0–200   → ₹0 (free)
//   201–500 → ₹4.70/unit   [TNERC Order No.6/2024, Slab 2 domestic]
// Tier 2 (>500 bi-monthly):
//   0–100   → ₹0 (free, reduced to 100 units for heavy users)
//   101–500 → ₹4.70/unit
//   501–600 → ₹6.30/unit
//   601–800 → ₹8.40/unit
//   801–1000→ ₹9.45/unit
//   >1000   → ₹10.50/unit
// Note: The ₹11.55 slab in some older documents has been superseded —
//   TNERC Order No.6/2024 caps the domestic telescopic at ₹10.50 for >1000 units.
// Fixed/demand charges (₹30–₹45 bi-monthly) and FCA (~₹0.20/unit) NOT included
// as they are constant regardless of solar and don't affect savings calculation.
function calcDomesticBill(u) {
  if(u<=0) return 0;
  if(u<=200) return 0; // Tier 1: fully free
  if(u<=500) {
    // Tier 1: 201–500 all @ ₹4.70
    return Math.round((u-200)*4.70);
  }
  // Tier 2 (>500): only 100 units free
  let b=0;
  // 101–500 @ ₹4.70 (400 units)
  b+=400*4.70;
  // 501–600 @ ₹6.30 (up to 100 units)
  if(u>500) b+=Math.min(u-500,100)*6.30;
  // 601–800 @ ₹8.40 (up to 200 units)
  if(u>600) b+=Math.min(u-600,200)*8.40;
  // 801–1000 @ ₹9.45 (up to 200 units)
  if(u>800) b+=Math.min(u-800,200)*9.45;
  // >1000 @ ₹10.50
  if(u>1000) b+=(u-1000)*10.50;
  return Math.round(b);
}

// ─── COMMERCIAL BILL CALCULATOR ─────────────────────────────────────────────
// LT-II (Commercial) — TNERC Tariff Order No.6 of 2024
// Flat ₹9.40/unit, no free units, no subsidy.
// TOD surcharge (+25%) applies during 6–10am & 6–10pm but is NOT modelled here
// as we only have the total bill amount from the user, not hour-wise load data.
// Fixed/demand charges excluded (constant, don't affect solar savings).
function calcCommercialBill(u) { return Math.round(u*9.40); }

// ─── REVERSE-SOLVE UNITS FROM BILL ──────────────────────────────────────────
// Binary search because domestic tariff is non-linear (telescopic slabs).
// Commercial is trivially linear: units = bill / 9.40.
// Upper bound 8000 units covers the largest realistic residential bill in TN.
function findUnits(bill, isComm) {
  if(bill<=0) return 0;
  if(isComm) return Math.round(bill/9.40);
  let lo=0, hi=8000;
  while(lo<hi){const mid=Math.floor((lo+hi)/2); calcDomesticBill(mid)<bill?lo=mid+1:hi=mid;}
  return lo;
}

// ─── PM SURYA GHAR SUBSIDY ───────────────────────────────────────────────────
// Source: MNRE PM Surya Ghar Muft Bijli Yojana (current as of June 2026)
// ₹30,000/kW for first 2kW, ₹18,000 for 3rd kW, capped at ₹78,000 for ≥3kW
// Systems >3kW: subsidy stays at ₹78,000 (no incremental subsidy beyond 3kW)
function calcSubsidy(kw) {
  if(kw<=0) return 0;
  let s=Math.min(kw,2)*30000;
  if(kw>2) s+=Math.min(kw-2,1)*18000;
  return Math.min(s,78000);
}

// ─── CO₂ FACTOR ──────────────────────────────────────────────────────────────
// CEA CO₂ Baseline Database FY2024-25: 0.710 tCO₂/MWh = 0.71 kg/kWh
// Source: CEA Ver 21.0, Nov 2025 (latest published edition)
const CO2_KG_PER_KWH = 0.71;

// ─── SYSTEM SIZING ───────────────────────────────────────────────────────────
// Formula: systemKw = ceil( biMonthlyUnits / (peakSunHrs × PR × billingDays) )
//   peakSunHrs : district-specific (3.8–5.8 hrs/day)
//   PR (Performance Ratio) : 0.80 — industry standard for TN on-grid systems
//     accounts for inverter losses (~4%), wiring (~2%), temp derating (~8%),
//     soiling (~3%), mismatch (~2%), shading/other (~1%)
//   billingDays : 60 (TANGEDCO bi-monthly cycle)
//   Cap: 10kW for residential (TNERC USRP limit for LT domestic),
//        50kW for commercial (practical rooftop ceiling for this tool)
// Solar offset (bi-monthly units) = systemKw × peakSunHrs × PR × 60
const COST_RESI=70000;  // ₹70,000/kW residential — mid-market 2026 TN
                        // Range: ₹55k–₹85k (Vikram Solar, Kondaas, Tristar, May 2026)
                        // Includes panels, inverter, mounting, wiring, TANGEDCO fees
const COST_COMM=45000;  // ₹45,000/kW commercial — mid-market 2026 TN for ≥10kW systems
                        // Range: ₹40k–₹60k; larger systems trend lower

const PLAN_ACCESS={
  free:        {overview:true,insights:false,savings:"none",roadmap:false},
  basic_month: {overview:true,insights:true,savings:"half",roadmap:false},
  basic_annual:{overview:true,insights:true,savings:"half",roadmap:false},
  pro_month:   {overview:true,insights:true,savings:"full",roadmap:true},
  pro_annual:  {overview:true,insights:true,savings:"full",roadmap:true,support:true},
};

const BASIC_FEATURES_UNLOCKED=["Solar score & district analysis","Bill breakdown & tariff explained","Savings estimate (overview)","CO₂ impact card","System size recommendation"];
const BASIC_FEATURES_LOCKED=["Full AI Insights (all 4 cards)","Break-even timeline chart","Panel breakdown detail","Roadmap & next steps","Priority support"];
const PRO_FEATURES=["Everything in Basic","Full AI Insights (all 4 cards)","Break-even timeline chart","Panel breakdown detail","Complete Roadmap & next steps","Priority support","Export PDF report"];

const GlobalStyles = () => (
  <style>{`
    *{box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
    body{margin:0;padding:0;overscroll-behavior:none;}
    .rts::-webkit-scrollbar{width:3px}
    .rts::-webkit-scrollbar-thumb{background:#e2e8f0;border-radius:99px}
    @keyframes spin{to{transform:rotate(360deg)}}
    @keyframes pop{0%{transform:scale(0);opacity:0}70%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
    @keyframes sq-dot{0%,80%,100%{transform:scale(.8);opacity:.4}40%{transform:scale(1);opacity:1}}
    @keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
    @keyframes pulse-ring{0%{box-shadow:0 0 0 0 rgba(91,164,90,0.35)}70%{box-shadow:0 0 0 12px rgba(91,164,90,0)}100%{box-shadow:0 0 0 0 rgba(91,164,90,0)}}
    .reveal{opacity:0;transform:translateY(32px);transition:opacity 0.6s cubic-bezier(0.22,1,0.36,1),transform 0.6s cubic-bezier(0.22,1,0.36,1);}
    .reveal.in{opacity:1;transform:translateY(0);}
    .press{transition:transform 0.14s cubic-bezier(0.34,1.56,0.64,1),box-shadow 0.14s ease,filter 0.14s ease;}
    .press:active{transform:scale(0.93)!important;}
    .svc-card{transition:transform 0.28s cubic-bezier(0.34,1.56,0.64,1),box-shadow 0.28s ease;}
    .svc-card:active{transform:scale(0.94)!important;box-shadow:none!important;}
    .tis-btn{position:relative;overflow:hidden;transition:transform 0.14s cubic-bezier(0.34,1.56,0.64,1),filter 0.14s ease;}
    .tis-btn:active{transform:scale(0.94)!important;filter:brightness(0.92);}
    .sq-chip{transition:transform 0.14s cubic-bezier(0.34,1.56,0.64,1),background 0.14s ease,color 0.14s ease;}
    .sq-chip:active{transform:scale(0.91)!important;background:#16a34a!important;color:#fff!important;}
    .send-btn{transition:transform 0.13s cubic-bezier(0.34,1.56,0.64,1),filter 0.13s ease;}
    .send-btn:active{transform:scale(0.86)!important;filter:brightness(0.88);}
    .tab-btn{transition:color 0.18s ease,border-color 0.18s ease;}
    .nav-link{transition:color 0.15s ease,opacity 0.15s ease;}
    .nav-link:active{opacity:0.5;}
    .cta-pulse{animation:pulse-ring 2.2s ease-out infinite;}
    @media(hover:hover){
      .svc-card:hover{transform:translateY(-8px) scale(1.03);box-shadow:0 16px 40px rgba(0,0,0,0.11);}
      .tis-btn:hover{filter:brightness(1.07);}
      .sq-chip:hover{background:rgba(45,134,83,0.07);}
      .press:hover{transform:translateY(-2px);box-shadow:0 6px 20px rgba(0,0,0,0.09);}
    }
  `}</style>
);

const Logo = ({ size=1 }) => (
  <div style={{lineHeight:1,textAlign:"center",display:"inline-block"}}>
    <div style={{fontWeight:900,fontSize:size+"rem",letterSpacing:"1px",borderBottom:"1.5px solid "+B,paddingBottom:size*0.12+"rem"}}>
      <span style={{color:B}}>TIS</span><span style={{color:G}}> PURE</span>
    </div>
    <div style={{fontSize:size*0.55+"rem",color:G,fontWeight:600,display:"flex",alignItems:"center",justifyContent:"center",gap:4,marginTop:size*0.1+"rem"}}>
      <span style={{color:"#F5A623"}}>⚡</span> Touch Green
    </div>
  </div>
);

const Footer = () => (
  <footer style={{background:"#fff",borderTop:"1px solid #f0f0f0",padding:"28px 16px",display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
    <Logo size={1}/>
    <div style={{display:"flex",alignItems:"center",gap:7,background:"linear-gradient(135deg,#f0fdf4,#eff6ff)",border:"1px solid #e2e8f0",borderRadius:999,padding:"5px 14px"}}>
      <span style={{fontSize:"0.78rem",fontWeight:700,color:"#475569"}}>Fueled by Generative AI</span>
    </div>
    <p style={{color:"#555",fontSize:"0.82rem",margin:0,textAlign:"center"}}>A product of <a href="https://www.truinfosys.com" target="_blank" rel="noopener noreferrer" style={{color:G,fontWeight:700}}>Trust Infosys Incorporation</a></p>
  </footer>
);

const OTPInput = ({ onComplete }) => {
  const [vals,setVals]=useState(["","","","","",""]);
  const refs=useRef([]);
  const update=(i,v)=>{
    if(!/^\d?$/.test(v)) return;
    const nv=[...vals]; nv[i]=v; setVals(nv);
    if(v&&i<5) refs.current[i+1]&&refs.current[i+1].focus();
    if(nv.every(x=>x)) setTimeout(()=>onComplete(nv.join("")),200);
  };
  const onKey=(i,e)=>{if(e.key==="Backspace"&&!vals[i]&&i>0) refs.current[i-1]&&refs.current[i-1].focus();};
  return (
    <div style={{display:"flex",gap:8,justifyContent:"center",padding:"12px 0"}}>
      {vals.map((v,i)=>(
        <input key={i} ref={el=>refs.current[i]=el} value={v} onChange={e=>update(i,e.target.value)} onKeyDown={e=>onKey(i,e)} maxLength={1} type="tel"
          style={{width:44,height:52,borderRadius:12,border:"2px solid "+(v?SQ:"rgba(0,0,0,0.12)"),fontSize:20,fontWeight:700,textAlign:"center",outline:"none",color:"#0f172a",background:"#fff"}}/>
      ))}
    </div>
  );
};

const BotText = ({ text }) => {
  const parts=text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span style={{whiteSpace:"pre-line"}}>
      {parts.map((p,i)=>p.startsWith("**")&&p.endsWith("**")?<strong key={i}>{p.slice(2,-2)}</strong>:p)}
    </span>
  );
};

const DistrictDropdown = ({ onSelect }) => {
  const [search,setSearch]=useState("");
  const filtered=TN_DISTRICTS.filter(d=>d.toLowerCase().includes(search.toLowerCase()));
  return (
    <div style={{background:"#fff",border:"1.5px solid rgba(0,0,0,0.1)",borderRadius:16,overflow:"hidden",margin:"8px 0",boxShadow:"0 4px 16px rgba(0,0,0,0.08)"}}>
      <div style={{padding:"10px 12px",borderBottom:"1px solid rgba(0,0,0,0.06)"}}>
        <input autoFocus value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search district..."
          style={{width:"100%",border:"1px solid rgba(0,0,0,0.1)",borderRadius:8,padding:"8px 12px",fontSize:14,outline:"none",boxSizing:"border-box"}}/>
      </div>
      <div style={{maxHeight:180,overflowY:"auto"}}>
        {filtered.length===0
          ?<div style={{padding:"12px 14px",fontSize:13,color:"#94a3b8"}}>No results</div>
          :filtered.map(d=>(
            <div key={d} onClick={()=>onSelect(d)}
              style={{padding:"11px 14px",fontSize:14,cursor:"pointer",borderBottom:"1px solid rgba(0,0,0,0.04)",color:"#0f172a"}}>
              🌆 {d}
            </div>
          ))}
      </div>
    </div>
  );
};

const SolarScoreGauge = ({ score, isB }) => {
  const [anim,setAnim]=useState(0);
  useEffect(()=>{
    let start=null; const dur=1400;
    const step=ts=>{
      if(!start) start=ts;
      const p=Math.min((ts-start)/dur,1);
      const ease=1-Math.pow(1-p,3);
      setAnim(Math.round(ease*score));
      if(p<1) requestAnimationFrame(step);
    };
    const id=requestAnimationFrame(step);
    return ()=>cancelAnimationFrame(id);
  },[score]);
  const r=72,cx=90,cy=90,circ=2*Math.PI*r;
  const dash=circ*(anim/100), gap=circ-dash;
  const color=isB?SB:SQ, trackColor=isB?"#dbeafe":"#e8f5e9";
  const label=score>=90?"Excellent":score>=80?"Highly Suitable":score>=70?"Well-positioned":score>=60?"Good":"Fair";
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"24px 20px 16px"}}>
      <svg width={180} height={180} viewBox="0 0 180 180">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={trackColor} strokeWidth={14}/>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round"
          strokeDasharray={dash+" "+gap} strokeDashoffset={circ*0.25}/>
        <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontSize={36} fontWeight={800} fill={color}>{anim}</text>
        <text x={cx} y={cy+28} textAnchor="middle" fontSize={13} fill="#94a3b8">Solar Score</text>
      </svg>
      <div style={{marginTop:8,fontSize:15,color:"#0f172a",textAlign:"center"}}>Your {isB?"business":"home"} is <strong style={{color:color}}>{label}</strong> for solar.</div>
    </div>
  );
};

const LockedOverlay = ({ onUpgrade, isB, children, label }) => {
  const accent=isB?SB:SQ;
  label=label||"Pro";
  return (
    <div style={{position:"relative"}}>
      <div style={{filter:"blur(5px)",pointerEvents:"none",userSelect:"none"}}>{children}</div>
      <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",zIndex:10,pointerEvents:"none"}}>
        <div style={{pointerEvents:"all",background:"#fff",borderRadius:24,padding:"20px",textAlign:"center",boxShadow:"0 8px 32px rgba(0,0,0,0.18)",border:"2px solid "+accent,maxWidth:260,width:"calc(100% - 48px)"}}>
          <div style={{fontSize:28,marginBottom:6}}>🔒</div>
          <div style={{fontWeight:800,fontSize:15,color:"#0f172a",marginBottom:4}}>You're seeing a preview</div>
          <div style={{fontSize:12,color:"#64748b",marginBottom:14,lineHeight:1.5}}>Unlock this with <strong style={{color:accent}}>{label}</strong></div>
          <button className="tis-btn" onClick={onUpgrade} style={{background:"linear-gradient(135deg,"+accent+","+(isB?"#2563eb":"#16a34a")+")",color:"#fff",border:"none",padding:"11px 0",borderRadius:50,fontWeight:700,fontSize:13,cursor:"pointer",width:"100%"}}>
            Unlock Now →
          </button>
        </div>
      </div>
    </div>
  );
};

const UpgradeBanner = ({ text, onUpgrade, blue }) => (
  <div style={{background:blue?"linear-gradient(135deg,#eff6ff,#dbeafe)":"linear-gradient(135deg,#f0fdf4,#dcfce7)",borderRadius:16,padding:14,border:"1px solid "+(blue?"#93c5fd":"#86efac"),textAlign:"center",marginTop:8}}>
    <div style={{fontSize:13,fontWeight:700,color:blue?"#1d4ed8":SQ,marginBottom:6}}>🔒 {text}</div>
    <button className="tis-btn" onClick={onUpgrade} style={{background:blue?"linear-gradient(135deg,#2563eb,#3b82f6)":"linear-gradient(135deg,"+SQ+",#16a34a)",color:"#fff",border:"none",padding:"10px 24px",borderRadius:50,fontWeight:700,fontSize:13,cursor:"pointer"}}>View Plans →</button>
  </div>
);

const STitle = ({ children }) => (
  <div style={{fontSize:12,fontWeight:600,color:"#475569",textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:10}}>{children}</div>
);

const StatBox = ({ v, l, cls }) => (
  <div style={{flex:1,background:"#fff",borderRadius:10,border:"1px solid rgba(0,0,0,0.08)",padding:"10px 8px",textAlign:"center"}}>
    <div style={{fontSize:18,fontWeight:700,color:cls==="green"?SQ:cls==="amber"?SA:SB}}>{v}</div>
    <div style={{fontSize:11,color:"#94a3b8",marginTop:2}}>{l}</div>
  </div>
);

const InsightCard = ({ tag, variant, text }) => {
  const c={green:SQ,amber:SA,blue:SB,red:SR}[variant]||SQ;
  return (
    <div style={{background:"#fff",borderRadius:16,padding:"12px 14px",marginBottom:10,border:"1px solid rgba(0,0,0,0.08)",borderLeft:"4px solid "+c}}>
      <div style={{fontSize:11,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.5px",color:c,marginBottom:4}}>{tag}</div>
      <div style={{fontSize:13,color:"#475569",lineHeight:1.6}} dangerouslySetInnerHTML={{__html:text}}/>
    </div>
  );
};

const LLAMA_MODEL="llama3.2:1b";

async function askLlama(messages, fallback, maxTokens) {
  const hfAnswer=await askHostedAi(messages,"",maxTokens);
  if(hfAnswer) return hfAnswer;
  return askLocalLlama(messages,fallback,maxTokens);
}

async function askHostedAi(messages, fallback, maxTokens) {
  try{
    const res=await fetch("/api/chat",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        messages:messages,
        max_tokens:maxTokens||220,
        temperature:0.35
      })
    });
    if(!res.ok) throw new Error("Hosted AI unavailable");
    const data=await res.json();
    const text=data&&data.choices&&data.choices[0]&&data.choices[0].message&&data.choices[0].message.content
      ?data.choices[0].message.content.trim()
      :"";
    return cleanLlamaText(text,fallback);
  }catch(e){
    return fallback;
  }
}

async function askLocalLlama(messages, fallback, maxTokens) {
  const controller=new AbortController();
  const timer=setTimeout(function(){controller.abort();},18000);
  try{
    const res=await fetch("/ollama/api/chat",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      signal:controller.signal,
      body:JSON.stringify({
        model:LLAMA_MODEL,
        stream:false,
        messages:messages,
        options:{temperature:0.35,num_predict:maxTokens||220}
      })
    });
    if(!res.ok) throw new Error("Ollama unavailable");
    const data=await res.json();
    const text=data&&data.message&&data.message.content?data.message.content.trim():"";
    return cleanLlamaText(text,fallback);
  }catch(e){
    return fallback;
  }finally{
    clearTimeout(timer);
  }
}

function cleanLlamaText(text, fallback) {
  const t=(text||"").trim();
  const bad=[
    "i can't",
    "i cannot",
    "can't provide",
    "cannot provide",
    "private citizen",
    "personal data",
    "is there something else",
    "chemical formula",
    "cannabis"
  ];
  if(!t) return fallback;
  if(bad.some(function(p){return t.toLowerCase().includes(p);})) return fallback;
  return t.replace(/^["']|["']$/g,"").slice(0,700);
}

const reportContextText = (ctx) => {
  return Object.keys(ctx).map(function(k){return k+": "+ctx[k];}).join("\n");
};

const AIReportAssistant = ({ access, onUpgrade, isB, context }) => {
  const canAsk=!!access.roadmap;
  const accent=isB?SB:SQ;
  const [open,setOpen]=useState(false);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const [msgs,setMsgs]=useState([
    {f:"b",t:"Ask me about your insights, savings, roadmap, subsidy, payback, panel sizing, or next steps."}
  ]);
  const endRef=useRef(null);
  useEffect(function(){if(open&&endRef.current) endRef.current.scrollIntoView({behavior:"smooth"});},[msgs,busy,open]);

  const ask=async function(text){
    const q=(text||input).trim();
    if(!q||busy) return;
    setInput("");
    setMsgs(function(m){return m.concat([{f:"u",t:q}]);});
    setBusy(true);
    const fallback="Based on your report: recommended system is "+context.systemKw+", monthly savings are "+context.monthlySaving+", payback is "+context.paybackYears+", and the next practical step is vendor/site verification before installation.";
    const answer=await askLlama([
      {role:"system",content:"You are TISPURE's solar AI advisor for Tamil Nadu. Answer in 3-5 short, practical lines. Use only the report context. If the user asks for legal, tariff, or subsidy certainty, say it should be verified with TANGEDCO/MNRE/vendor. Be direct and helpful."},
      {role:"user",content:"Report context:\n"+reportContextText(context)+"\n\nQuestion: "+q}
    ],fallback,260);
    setMsgs(function(m){return m.concat([{f:"b",t:answer}]);});
    setBusy(false);
  };

  return (
    <>
      <button className="tis-btn" onClick={function(){canAsk?setOpen(true):onUpgrade();}}
        style={{position:"fixed",right:14,bottom:14,zIndex:1000,background:canAsk?"linear-gradient(135deg,"+accent+","+(isB?"#2563eb":"#16a34a")+")":"#fff",color:canAsk?"#fff":accent,border:"1.5px solid "+accent,borderRadius:999,padding:"12px 16px",fontWeight:800,fontSize:13,boxShadow:"0 10px 28px rgba(0,0,0,0.18)",cursor:"pointer"}}>
        {canAsk?"AI Message":"Unlock AI"}
      </button>
      {open&&(
        <div style={{position:"fixed",inset:0,zIndex:1001,background:"rgba(15,23,42,0.35)",display:"flex",alignItems:"flex-end",justifyContent:"center",padding:10}}>
          <div style={{width:"100%",maxWidth:520,maxHeight:"78vh",background:"#fff",borderRadius:18,boxShadow:"0 18px 50px rgba(0,0,0,0.25)",display:"flex",flexDirection:"column",overflow:"hidden"}}>
            <div style={{padding:"12px 14px",background:canAsk?"linear-gradient(135deg,"+accent+","+(isB?"#2563eb":"#16a34a")+")":accent,color:"#fff",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div><div style={{fontSize:14,fontWeight:800}}>TISPURE AI</div><div style={{fontSize:11,opacity:0.8}}>Powered by local Llama</div></div>
              <button onClick={function(){setOpen(false);}} style={{width:34,height:34,borderRadius:"50%",border:"1px solid rgba(255,255,255,0.45)",background:"rgba(255,255,255,0.12)",color:"#fff",fontSize:18,cursor:"pointer"}}>x</button>
            </div>
            <div className="rts" style={{padding:12,overflowY:"auto",flex:1,background:"#f8fafc"}}>
              {msgs.map(function(m,i){
                return (
                  <div key={i} style={{display:"flex",justifyContent:m.f==="u"?"flex-end":"flex-start",marginBottom:9}}>
                    <div style={{maxWidth:"82%",whiteSpace:"pre-line",fontSize:13,lineHeight:1.55,padding:"9px 12px",borderRadius:m.f==="u"?"14px 14px 4px 14px":"4px 14px 14px 14px",background:m.f==="u"?accent:"#fff",color:m.f==="u"?"#fff":"#334155",border:m.f==="u"?"none":"1px solid #e2e8f0"}}>{m.t}</div>
                  </div>
                );
              })}
              {busy&&<div style={{fontSize:12,color:"#64748b",padding:"6px 2px"}}>Llama is thinking...</div>}
              <div ref={endRef}/>
            </div>
            <div style={{padding:"8px 10px",display:"flex",gap:6,flexWrap:"wrap",borderTop:"1px solid #e2e8f0"}}>
              {["Explain savings","What next?","Roadmap risks","Best questions for vendor"].map(function(q){
                return <button key={q} onClick={function(){ask(q);}} style={{border:"1px solid #dbeafe",background:"#eff6ff",color:isB?SB:SQ,borderRadius:999,padding:"7px 10px",fontSize:12,fontWeight:700,cursor:"pointer"}}>{q}</button>;
              })}
            </div>
            <div style={{display:"flex",gap:8,padding:10,borderTop:"1px solid #e2e8f0"}}>
              <input value={input} onChange={function(e){setInput(e.target.value);}} onKeyDown={function(e){if(e.key==="Enter") ask();}} placeholder="Ask about your report..." style={{flex:1,border:"1.5px solid #e2e8f0",borderRadius:999,padding:"10px 12px",fontSize:13,outline:"none"}}/>
              <button onClick={function(){ask();}} disabled={busy} style={{border:"none",background:accent,color:"#fff",borderRadius:999,padding:"0 16px",fontWeight:800,cursor:"pointer"}}>Send</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const PanelBreakdown = ({ systemKw, solarOffsetBiMonthly, peakSunHrs }) => {
  const panelW=580, panels=Math.ceil((systemKw*1000)/panelW), actualKw=(panels*panelW/1000).toFixed(2);
  const sqft=Math.round(panels*19); // ~19 sq.ft per 580W panel (1.76 sq.m)
  const rows=[
    ["Panel type","N-Type TOPCon Bifacial 580W (2026 standard)"],
    ["No. of panels",panels+" panels"],
    ["Total capacity",actualKw+" kW"],
    ["Est. roof area needed","~"+sqft+" sq.ft"],
    ["Daily generation","~"+(systemKw*peakSunHrs*0.8).toFixed(1)+" kWh/day"],
    ["Bi-monthly generation","~"+solarOffsetBiMonthly+" units"],
    ["Annual generation","~"+(solarOffsetBiMonthly*6).toLocaleString("en-IN")+" kWh/yr"],
    ["Inverter","On-grid string inverter (MNRE/ALMM-approved)"],
    ["Warranty","25-yr panel output warranty + 5-yr workmanship"],
  ];
  return (
    <div style={{background:"#fff",borderRadius:16,border:"1px solid rgba(0,0,0,0.08)",padding:14,marginBottom:16}}>
      <STitle>🔆 System Panel Breakdown</STitle>
      {rows.map(function(row){
        const lbl=row[0], val=row[1];
        return (
          <div key={lbl} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid rgba(0,0,0,0.05)",fontSize:13}}>
            <span style={{color:"#475569",flex:1,paddingRight:8}}>{lbl}</span>
            <span style={{fontWeight:600,textAlign:"right"}}>{val}</span>
          </div>
        );
      })}
    </div>
  );
};

const Co2Card = ({ annualKwh }) => {
  // CO₂ factor: 0.71 kg/kWh — CEA CO₂ Baseline Database FY2024-25
  const tonnes=parseFloat((annualKwh*CO2_KG_PER_KWH/1000).toFixed(1));
  const trees=Math.round(tonnes*45);
  const cars=(tonnes/2.3).toFixed(1);
  const items=[{v:tonnes+"T",l:"CO₂/year",e:"🌍"},{v:(tonnes*25).toFixed(0)+"T",l:"CO₂/25 yrs",e:"♻️"},{v:""+trees,l:"Trees equiv.",e:"🌳"}];
  return (
    <div style={{background:"#f0fdf4",borderRadius:16,border:"1px solid #bbf7d0",padding:14,marginBottom:16}}>
      <STitle>🌱 CO₂ &amp; Environmental Impact</STitle>
      <div style={{display:"flex",gap:8,marginBottom:10}}>
        {items.map(function(c){
          return (
            <div key={c.l} style={{flex:1,background:"#fff",borderRadius:12,padding:"10px 6px",textAlign:"center",border:"1px solid #bbf7d0"}}>
              <div style={{fontSize:16}}>{c.e}</div>
              <div style={{fontWeight:700,fontSize:15,color:SQ}}>{c.v}</div>
              <div style={{fontSize:10,color:"#64748b"}}>{c.l}</div>
            </div>
          );
        })}
      </div>
      <div style={{fontSize:12,color:"#475569",lineHeight:1.6}}>Equivalent to taking <strong>{cars} cars off the road every year</strong>. CO₂ factor: 0.71 kg/kWh (CEA CO₂ Baseline Database V21.0, Nov 2025, FY2024-25).</div>
    </div>
  );
};

const BreakevenChart = ({ annualSaving, netInvestment, paybackYears }) => {
  const years=[1,2,3,5,7,10,15,20,25];
  const maxVal=annualSaving*25;
  return (
    <div style={{background:"#fff",borderRadius:16,border:"1px solid rgba(0,0,0,0.08)",padding:14,marginBottom:16}}>
      <STitle>📈 Break-Even Timeline</STitle>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"#94a3b8",marginBottom:8,flexWrap:"wrap",gap:4}}>
        <span>Net investment: <strong style={{color:"#0f172a"}}>₹{netInvestment.toLocaleString("en-IN")}</strong></span>
        <span>Breakeven: <strong style={{color:SQ}}>Year {paybackYears}</strong></span>
      </div>
      {years.map(function(y){
        const cum=annualSaving*y, net=cum-netInvestment;
        const pct=Math.min(100,Math.round(cum/Math.max(maxVal,1)*100));
        const ok=cum>=netInvestment;
        return (
          <div key={y} style={{marginBottom:7}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:2}}>
              <span style={{color:"#64748b"}}>Year {y}</span>
              <span style={{fontWeight:600,color:ok?SQ:SR}}>{ok?"+₹"+net.toLocaleString("en-IN"):"-₹"+Math.abs(net).toLocaleString("en-IN")}</span>
            </div>
            <div style={{background:"#f1f5f9",borderRadius:999,height:8,overflow:"hidden"}}>
              <div style={{width:pct+"%",height:"100%",background:ok?"linear-gradient(90deg,"+SQ+",#4ade80)":"linear-gradient(90deg,#fca5a5,"+SR+")",borderRadius:999}}/>
            </div>
          </div>
        );
      })}
    </div>
  );
};

const RoadmapTimeline = ({ items, accent }) => (
  <div style={{position:"relative",paddingLeft:22}}>
    <div style={{position:"absolute",left:7,top:0,bottom:0,width:2,background:"rgba(0,0,0,0.08)"}}/>
    {items.map(function(tl,i){
      return (
        <div key={i} style={{position:"relative",paddingBottom:18}}>
          <div style={{position:"absolute",left:-22,top:4,width:14,height:14,borderRadius:"50%",
            background:tl.done?accent:(tl.warn?"#f59e0b":"rgba(0,0,0,0.12)"),
            border:"2px solid #fff",boxShadow:"0 0 0 2px "+(tl.done?accent:tl.warn?"#f59e0b":"rgba(0,0,0,0.12)")}}/>
          <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
            <span style={{fontSize:11,color:"#94a3b8",fontWeight:500}}>{tl.time}</span>
            {tl.badge&&<span style={{fontSize:10,background:tl.badgeColor||"#dcfce7",color:tl.badgeTextColor||SQ,padding:"1px 8px",borderRadius:999,fontWeight:700}}>{tl.badge}</span>}
          </div>
          <div style={{fontSize:13,fontWeight:700,color:"#0f172a",marginBottom:3}}>{tl.title}</div>
          <div style={{fontSize:12,color:"#475569",lineHeight:1.65}}>{tl.desc}</div>
          {tl.tip&&<div style={{marginTop:6,background:"#fffbeb",border:"1px solid #fde68a",borderRadius:8,padding:"7px 10px",fontSize:11,color:"#92400e",lineHeight:1.5}}>💡 {tl.tip}</div>}
          {tl.link&&<a href={tl.link} target="_blank" rel="noopener noreferrer" style={{display:"inline-block",marginTop:5,fontSize:11,color:accent,fontWeight:600,textDecoration:"none"}}>🔗 {tl.linkText||tl.link} ↗</a>}
        </div>
      );
    })}
  </div>
);

function ReportHeaderStats({ items }) {
  return (
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
      {items.map(function(h){
        return (
          <div key={h.l} style={{background:"rgba(255,255,255,0.15)",borderRadius:12,padding:"10px 12px",border:"1px solid rgba(255,255,255,0.2)"}}>
            <div style={{fontSize:9,color:"rgba(255,255,255,0.7)",textTransform:"uppercase",letterSpacing:"0.5px"}}>{h.l}</div>
            <div style={{fontSize:18,fontWeight:700,color:"#fff",marginTop:2}}>{h.v}</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.65)",marginTop:1}}>{h.s}</div>
          </div>
        );
      })}
    </div>
  );
}

const PaymentScreen = ({ plan, billing, onSuccess, userData }) => {
  const [step,setStep]=useState("processing");
  const price=plan==="basic"?(billing==="monthly"?"₹99":"₹999"):(billing==="monthly"?"₹999":"₹9,999");
  const planName=plan==="basic"?"Basic":"Pro";
  const tispureId=makeTispureId(userData);
  const now=new Date();
  const dateStr=now.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
  const timeStr=now.toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"});
  const nextBilling=new Date(now);
  if(billing==="monthly") nextBilling.setMonth(nextBilling.getMonth()+1);
  else nextBilling.setFullYear(nextBilling.getFullYear()+1);
  const nextBillingStr=nextBilling.toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"});
  useEffect(()=>{setTimeout(()=>setStep("success"),2200);},[]);
  if(step==="processing") return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"#f8fdf9",padding:24,textAlign:"center"}}>
      <div style={{width:60,height:60,border:"4px solid #dcfce7",borderTopColor:SQ,borderRadius:"50%",animation:"spin 0.9s linear infinite",marginBottom:20}}/>
      <div style={{fontWeight:700,fontSize:17,color:"#0f172a"}}>Processing Payment…</div>
      <div style={{color:"#94a3b8",fontSize:13,marginTop:6}}>Please wait</div>
    </div>
  );
  const receiptRows=[
    ["Plan","TISPURE "+planName],
    ["Billing",billing==="monthly"?"Monthly":"Annual"],
    ["Amount",price],
    ["Name",userData&&userData.name?userData.name:"—"],
    ["Email",userData&&userData.email?userData.email:"—"],
    ["Date",dateStr+" · "+timeStr],
    ["Next Billing",nextBillingStr],
    ["Status","✅ Active"]
  ];
  return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"linear-gradient(160deg,#f0fdf4,#eff6ff)",padding:"20px 16px"}}>
      <div style={{width:64,height:64,background:"linear-gradient(135deg,"+SQ+",#16a34a)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,color:"#fff",animation:"pop 0.45s ease both",boxShadow:"0 8px 24px rgba(45,134,83,0.35)",marginBottom:16}}>✓</div>
      <div style={{background:"#fff",borderRadius:24,width:"100%",maxWidth:400,boxShadow:"0 8px 40px rgba(0,0,0,0.10)",overflow:"hidden",animation:"fadeUp 0.5s 0.3s ease both"}}>
        <div style={{background:"linear-gradient(135deg,"+SQ+",#15803d)",padding:"20px 24px",textAlign:"center"}}>
          <Logo size={1.2}/>
          <div style={{color:"rgba(255,255,255,0.8)",fontSize:11,marginTop:8,letterSpacing:"1px",textTransform:"uppercase"}}>Payment Confirmed</div>
        </div>
        <div style={{padding:"20px"}}>
          <div style={{background:"#f0fdf4",border:"1.5px dashed #86efac",borderRadius:14,padding:"14px 12px",textAlign:"center",marginBottom:16}}>
            <div style={{fontSize:10,fontWeight:700,color:"#94a3b8",letterSpacing:"1px",textTransform:"uppercase",marginBottom:4}}>Your TISPURE ID</div>
            <div style={{fontFamily:"monospace",fontWeight:900,fontSize:16,color:SQ,letterSpacing:"2px",wordBreak:"break-all"}}>{tispureId}</div>
            <div style={{fontSize:10,color:"#94a3b8",marginTop:4}}>Keep this for support &amp; future reference</div>
          </div>
          {receiptRows.map(function(row){
            return (
              <div key={row[0]} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0",borderBottom:"1px solid #f1f5f9",fontSize:13}}>
                <span style={{color:"#94a3b8"}}>{row[0]}</span>
                <span style={{fontWeight:600,color:"#0f172a",textAlign:"right",maxWidth:"60%",wordBreak:"break-all"}}>{row[1]}</span>
              </div>
            );
          })}
          <div style={{marginTop:16,background:"#f8fafc",borderRadius:12,padding:"10px 14px",fontSize:12,color:"#64748b",textAlign:"center",lineHeight:1.6}}>
            🎉 Welcome to <strong style={{color:SQ}}>TISPURE {planName}</strong>!
          </div>
          <button className="tis-btn" onClick={onSuccess} style={{width:"100%",marginTop:14,padding:"13px",borderRadius:12,border:"none",cursor:"pointer",fontWeight:700,fontSize:14,background:"linear-gradient(135deg,"+SQ+",#16a34a)",color:"#fff"}}>
            Continue →
          </button>
        </div>
      </div>
    </div>
  );
};

const PricingPage = ({ userData, onSelect }) => {
  const [billing,setBilling]=useState("monthly");
  const [checkoutPlan,setCheckoutPlan]=useState(null);
  const handlePay=function(planId){
    if(planId==="free"){ onSelect("free"); return; }
    setCheckoutPlan(planId);
  };
  if(checkoutPlan) return (
    <PaymentScreen plan={checkoutPlan.startsWith("basic")?"basic":"pro"} billing={billing} userData={userData} onSuccess={()=>onSelect(checkoutPlan)}/>
  );
  const basicId=billing==="monthly"?"basic_month":"basic_annual";
  const proId=billing==="monthly"?"pro_month":"pro_annual";
  const basicPrice=billing==="monthly"?"₹99":"₹999";
  const proPrice=billing==="monthly"?"₹999":"₹9,999";
  return (
    <div style={{minHeight:"100vh",background:"#f8fdf9",padding:"0 0 48px",overflowX:"hidden"}}>
      <div style={{padding:"28px 16px 0",textAlign:"center"}}>
        <div style={{display:"inline-block",background:"#dcfce7",color:SQ,fontSize:11,fontWeight:700,padding:"4px 14px",borderRadius:999,marginBottom:12}}>
          🎉 Your report is ready, {userData&&userData.name?userData.name:""}!
        </div>
        <h1 style={{fontWeight:900,fontSize:"1.6rem",color:"#0f172a",marginBottom:6,lineHeight:1.2}}>Choose your plan</h1>
        <p style={{color:"#64748b",fontSize:"0.82rem",margin:"0 auto 18px"}}>Cancel anytime.</p>
        <div style={{display:"inline-flex",background:"#fff",border:"1.5px solid #e2e8f0",borderRadius:999,padding:4,gap:2}}>
          {["monthly","annual"].map(function(b){
            return (
              <button key={b} className="press" onClick={()=>setBilling(b)}
                style={{padding:"8px 18px",borderRadius:999,border:"none",cursor:"pointer",fontWeight:700,fontSize:13,
                  background:billing===b?"#0f172a":"transparent",color:billing===b?"#fff":"#64748b"}}>
                {b==="monthly"?"Monthly":"Annual"}
                {b==="annual"&&<span style={{marginLeft:6,fontSize:10,background:billing==="annual"?"rgba(255,255,255,0.2)":"#dcfce7",color:billing==="annual"?"#fff":SQ,padding:"1px 7px",borderRadius:999,fontWeight:700}}>Save 16%</span>}
              </button>
            );
          })}
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:12,padding:"18px 14px 0",maxWidth:440,margin:"0 auto"}}>
        <div style={{background:"#6b7280",borderRadius:20,overflow:"hidden",boxShadow:"0 4px 16px rgba(107,114,128,0.2)"}}>
          <div style={{padding:"16px 18px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div><div style={{fontWeight:800,fontSize:16,color:"#fff"}}>Touch Green</div><div style={{fontSize:12,color:"rgba(255,255,255,0.7)",marginTop:1}}>Overview only</div></div>
              <div style={{fontWeight:900,fontSize:22,color:"#fff"}}>Free</div>
            </div>
            {["Bill overview","Solar zone info","Basic system size"].map(function(f){
              return (<div key={f} style={{display:"flex",alignItems:"center",gap:9,marginBottom:7,fontSize:13,color:"#fff"}}><span style={{color:"#d1d5db",fontWeight:700}}>✓</span>{f}</div>);
            })}
            <button className="tis-btn" onClick={()=>handlePay("free")} style={{width:"100%",marginTop:12,padding:"12px",borderRadius:12,border:"none",cursor:"pointer",fontWeight:700,fontSize:14,background:"#fff",color:"#6b7280"}}>Continue Free</button>
          </div>
        </div>
        <div style={{background:"#1e40af",borderRadius:20,overflow:"hidden",boxShadow:"0 8px 28px rgba(30,64,175,0.2)"}}>
          <div style={{padding:"16px 18px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
              <div><div style={{fontWeight:800,fontSize:16,color:"#fff"}}>Basic</div><div style={{fontSize:12,color:"rgba(255,255,255,0.7)",marginTop:1}}>Essential insights</div></div>
              <div style={{textAlign:"right"}}><div style={{fontWeight:900,fontSize:22,color:"#fff"}}>{basicPrice}</div><div style={{fontSize:11,color:"rgba(255,255,255,0.7)"}}>/mo</div></div>
            </div>
            {BASIC_FEATURES_UNLOCKED.map(function(f){return (<div key={f} style={{display:"flex",alignItems:"center",gap:9,marginBottom:7,fontSize:13,color:"#fff"}}><span style={{color:"#93c5fd",fontWeight:700}}>✓</span>{f}</div>);})}
            {BASIC_FEATURES_LOCKED.map(function(f){return (<div key={f} style={{display:"flex",alignItems:"center",gap:9,marginBottom:7,fontSize:13,color:"rgba(255,255,255,0.35)"}}><span style={{fontSize:12}}>🔒</span>{f}</div>);})}
            <button className="tis-btn" onClick={()=>handlePay(basicId)} style={{width:"100%",marginTop:12,padding:"12px",borderRadius:12,border:"none",cursor:"pointer",fontWeight:700,fontSize:14,background:"#fff",color:"#1e40af"}}>Get Basic Access · {basicPrice}</button>
          </div>
        </div>
        <div style={{background:SQ,borderRadius:20,overflow:"hidden",boxShadow:"0 8px 28px rgba(45,134,83,0.25)"}}>
          <div style={{background:"rgba(0,0,0,0.15)",textAlign:"center",padding:"5px 0",fontSize:10,fontWeight:700,color:"#fff",letterSpacing:"1.5px"}}>MOST POPULAR</div>
          <div style={{padding:"16px 18px"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
              <div><div style={{fontWeight:800,fontSize:16,color:"#fff"}}>Pro</div><div style={{fontSize:12,color:"rgba(255,255,255,0.7)",marginTop:1}}>Full access</div></div>
              <div style={{textAlign:"right"}}><div style={{fontWeight:900,fontSize:22,color:"#fff"}}>{proPrice}</div><div style={{fontSize:11,color:"rgba(255,255,255,0.7)"}}>/mo</div></div>
            </div>
            {PRO_FEATURES.map(function(f){return (<div key={f} style={{display:"flex",alignItems:"center",gap:9,marginBottom:7,fontSize:13,color:"#fff"}}><span style={{color:"#a7f3d0",fontWeight:700}}>✓</span>{f}</div>);})}
            <button className="tis-btn" onClick={()=>handlePay(proId)} style={{width:"100%",marginTop:12,padding:"12px",borderRadius:12,border:"none",cursor:"pointer",fontWeight:700,fontSize:14,background:"#fff",color:SQ}}>🚀 Get Pro Access · {proPrice}</button>
          </div>
        </div>
      </div>
    </div>
  );
};

const FLOW=[
  {bot:"👋 Hey! I'm **TISPURE** — your personal energy advisor.\n\nWhat do I call **you**?",field:"name",validate:function(v){return v.trim().length>1;},placeholder:"Your name"},
  {bot:function(u){return "Hey **"+u.name+"**! 😊\n\nIs this for your **home** or your **business**?";},field:"type",chips:["🏠 Home","🏢 Business"]},
  {bot:function(){return "What's your **mobile number**?";},field:"mobile",validate:function(v){return v.replace(/\D/g,"").length>=10;},placeholder:"e.g. 98400 12345"},
  {bot:function(u){return "📱 OTP sent to **"+u.mobile+"**!\n\nEnter the **6-digit code** below.\n*(Hint: 482931)*";},field:"otp",isOTP:true,validate:function(v){return v==="482931";}},
  {bot:function(u){return "✅ Verified, **"+u.name+"**! 🎉\n\nBest **email** to reach you?";},field:"email",validate:function(v){return v.includes("@");},placeholder:"e.g. you@gmail.com"},
  {bot:function(){return "Which **city / district** are you in?";},field:"city",chips:["🌆 Chennai","🌆 Coimbatore","🌆 Trichy","🌆 Madurai","🌆 Other"],hasDropdown:true},
  {bot:function(){return "What's your **last bi-monthly electricity bill amount**?\n\nOr type your **Service Connection (SC) Number** from your EB bill.";},field:"bill",validate:function(v){const n=parseInt(v.replace(/[^0-9]/g,""));return n>=100&&n<=500000;},placeholder:"e.g. ₹3500  or  SC No: 012345678901"},
  {bot:function(){return "And your **main goal**?";},field:"goal",chips:["💰 Reduce bill","🌱 Go green","📋 ESG compliance","⚡ Energy independence"]},
  {bot:function(){return "Perfect! Your report is ready. Let's pick a plan to unlock it! 🎉";},field:null,final:true},
];

const ChatPage = ({ onDone }) => {
  const [msgs,setMsgs]=useState([]);
  const [inp,setInp]=useState("");
  const [typing,setTyping]=useState(false);
  const [chips,setChips]=useState(null);
  const [showOTP,setShowOTP]=useState(false);
  const [showDropdown,setShowDropdown]=useState(false);
  const [inputDisabled,setInputDisabled]=useState(true);
  const [placeholder,setPlaceholder]=useState("Type a message...");
  const endRef=useRef(null);
  const stepRef=useRef(0);
  const userRef=useRef({});
  const started=useRef(false);

  useEffect(()=>{if(endRef.current) endRef.current.scrollIntoView({behavior:"smooth"});},[msgs,typing,showOTP]);

  const botSay=function(text,delay){
    delay=delay||1000;
    return new Promise(function(res){
      setTyping(true);
      setTimeout(function(){setTyping(false);setMsgs(function(m){return m.concat([{f:"b",t:text}]);});res();},delay);
    });
  };

  const intakeAiNote=async function(field,ud){
    if(!["type","city","bill","goal"].includes(field)) return "";
    const safeData={
      type:ud.type||"",
      city:ud.city||"",
      bill:ud.bill||"",
      goal:ud.goal||""
    };
    const fallback={
      type:"Got it. I'll tailor the solar estimate for that setup.",
      city:"Nice. Your district helps me estimate local solar potential.",
      bill:"Got the bill amount. I'll use that to estimate usage, system size, and savings.",
      goal:"Perfect. I'll shape the report around that goal."
    }[field]||"";
    return askLlama([
      {role:"system",content:"You are TISPURE's solar intake assistant. Write one short helpful acknowledgement only. Do not ask for private data. Do not refuse. Do not mention policy. Max 18 words."},
      {role:"user",content:"Field just completed: "+field+"\nSafe customer context: "+JSON.stringify(safeData)}
    ],fallback,45);
  };

  const runStep=async function(ud){
    const s=FLOW[stepRef.current];
    const text=typeof s.bot==="function"?s.bot(ud):s.bot;
    await botSay(text, stepRef.current===0?500:900);
    if(s.final){setInputDisabled(true);setChips(null);setTimeout(function(){onDone(ud);},2000);return;}
    if(s.isOTP){setInputDisabled(true);setShowOTP(true);setChips(null);setShowDropdown(false);}
    else{setInputDisabled(false);setPlaceholder(s.placeholder||"Type a message...");setChips(s.chips||null);setShowOTP(false);setShowDropdown(false);}
  };

  useEffect(function(){if(!started.current){started.current=true;runStep({});}},[]);

  const process=async function(val){
    const s=FLOW[stepRef.current];
    if(s.field){
      if(s.validate&&!s.validate(val)){
        await botSay(s.field==="otp"?"❌ That code doesn't match — try again! *(Hint: 482931)*":"⚠️ That doesn't look right — mind trying again?",600);
        if(s.isOTP) setShowOTP(true);
        return;
      }
      const clean=val.replace(/^[🏠🏢🌆💰🌱📋⚡\s]+/,"").trim();
      userRef.current=Object.assign({},userRef.current,{[s.field]:clean||val.trim()});
      setMsgs(function(m){return m.concat([{f:"u",t:val}]);});
    }
    setChips(null);setShowOTP(false);setShowDropdown(false);setInputDisabled(true);
    stepRef.current++;
    await runStep(userRef.current);
  };

  const send=function(){if(inp.trim()){const v=inp;setInp("");process(v);}};

  return (
    <div style={{height:"calc(100vh - 58px)",display:"flex",flexDirection:"column",background:"#f8fafc"}}>
      <div style={{background:"#fff",borderBottom:"1px solid rgba(0,0,0,0.08)",padding:"0 16px",height:52,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:28,height:28,background:"linear-gradient(135deg,#16a34a,#4ade80)",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>⚡</div>
          <span style={{fontWeight:700,fontSize:16,color:SQ}}>TISPURE</span>
        </div>
        <span style={{fontSize:12,color:"#94a3b8"}}>{userRef.current.name?userRef.current.name+" · AI Advisor":"AI Advisor"}</span>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"16px 12px",display:"flex",flexDirection:"column",gap:12}}>
        {msgs.map(function(m,i){
          return (
            <div key={i} style={{display:"flex",flexDirection:m.f==="u"?"row-reverse":"row",gap:8,alignItems:"flex-end"}}>
              <div style={{width:30,height:30,borderRadius:"50%",flexShrink:0,background:m.f==="u"?"linear-gradient(135deg,#3b82f6,#6366f1)":"linear-gradient(135deg,#16a34a,#22c55e)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12,fontWeight:600}}>
                {m.f==="u"?(userRef.current.name?userRef.current.name[0].toUpperCase():"U"):"⚡"}
              </div>
              <div style={{maxWidth:"80%",padding:"10px 13px",fontSize:14,lineHeight:1.5,wordBreak:"break-word",
                borderRadius:m.f==="u"?"18px 18px 4px 18px":"4px 18px 18px 18px",
                background:m.f==="u"?SQ:"#fff",color:m.f==="u"?"#fff":"#0f172a",
                border:m.f==="u"?"none":"1px solid rgba(0,0,0,0.08)"}}>
                {m.f==="b"?<BotText text={m.t}/>:<span style={{whiteSpace:"pre-line"}}>{m.t}</span>}
              </div>
            </div>
          );
        })}
        {typing&&(
          <div style={{display:"flex",gap:8,alignItems:"flex-end"}}>
            <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,#16a34a,#22c55e)",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:12}}>⚡</div>
            <div style={{padding:"10px 14px",background:"#fff",borderRadius:"4px 18px 18px 18px",border:"1px solid rgba(0,0,0,0.08)"}}>
              <div style={{display:"flex",gap:4,padding:"3px 0"}}>
                {[0,1,2].map(function(i){return <span key={i} style={{width:7,height:7,borderRadius:"50%",background:"#94a3b8",display:"inline-block",animation:"sq-dot 1.2s "+(i*0.2)+"s infinite"}}/>;}) }
              </div>
            </div>
          </div>
        )}
        {showOTP&&<OTPInput onComplete={function(v){setShowOTP(false);process(v);}}/>}
        <div ref={endRef}/>
      </div>
      {chips&&(
        <div style={{padding:"8px 12px",background:"#f8fafc",borderTop:"1px solid rgba(0,0,0,0.08)",flexShrink:0}}>
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {chips.map(function(c){
              return (
                <button key={c} className="sq-chip"
                  onClick={function(){if(c==="🌆 Other"){setShowDropdown(function(d){return !d;});}else{setChips(null);setShowDropdown(false);process(c);}}}
                  style={{padding:"11px 18px",borderRadius:999,border:"1.5px solid "+SQ,background:"#fff",color:SQ,cursor:"pointer",fontSize:14,fontWeight:500,minHeight:44}}>
                  {c}
                </button>
              );
            })}
          </div>
          {showDropdown&&<DistrictDropdown onSelect={function(d){setChips(null);setShowDropdown(false);process("🌆 "+d);}}/>}
        </div>
      )}
      <div style={{display:"flex",gap:8,padding:"10px 12px",background:"#fff",borderTop:"1px solid rgba(0,0,0,0.08)",flexShrink:0}}>
        <input value={inp} onChange={function(e){setInp(e.target.value);}} onKeyDown={function(e){if(e.key==="Enter") send();}}
          disabled={inputDisabled||!!chips||showOTP}
          placeholder={inputDisabled&&!chips&&!showOTP?"Please wait...":placeholder}
          style={{flex:1,padding:"11px 14px",borderRadius:999,border:"1.5px solid rgba(0,0,0,0.08)",fontSize:14,background:"#f8fafc",color:"#0f172a",outline:"none"}}/>
        <button className="send-btn" onClick={send} style={{width:48,height:48,borderRadius:"50%",background:SQ,border:"none",color:"#fff",fontSize:18,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>➤</button>
      </div>
      <div style={{padding:"6px 12px",background:"#f8fafc",borderTop:"1px solid rgba(0,0,0,0.06)",textAlign:"center",flexShrink:0}}>
        <p style={{fontSize:10,color:"#94a3b8",margin:0}}>
          By continuing you agree to our <a href="https://truinfosys.com/privacy-policy-2/" target="_blank" rel="noopener noreferrer" style={{color:SQ,fontWeight:600}}>Terms &amp; Legal Disclaimer</a>
          {" · "}A product of <a href="https://www.truinfosys.com" target="_blank" rel="noopener noreferrer" style={{color:SQ,fontWeight:600}}>Trust Infosys Incorporation</a>
        </p>
      </div>
    </div>
  );
};

function buildDomesticRoadmap(data) {
  const userCity=data&&data.city?data.city:"Tamil Nadu";
  const profile=getRegionProfile(userCity);
  const peakSunHrs=profile.peakSunHrs;
  const billEntered=parseInt((data&&data.bill?data.bill:"0").replace(/[^0-9]/g,""))||0;
  const biMonthlyUnits=findUnits(billEntered,false);
  const systemKw=Math.min(10,Math.ceil(biMonthlyUnits/(peakSunHrs*0.80*60)));
  const solarOffsetBi=Math.round(systemKw*peakSunHrs*0.80*60);
  const postSolarUnits=Math.max(biMonthlyUnits-solarOffsetBi,0);
  const currentBill=calcDomesticBill(biMonthlyUnits);
  const postSolarBill=calcDomesticBill(postSolarUnits);
  const monthlySaving=Math.round((currentBill-postSolarBill)/2);
  const annualSaving=monthlySaving*12;
  const grossCost=systemKw*COST_RESI;
  const subsidy=calcSubsidy(systemKw);
  const netInvestment=grossCost-subsidy;
  const paybackYears=annualSaving>0?(netInvestment/annualSaving).toFixed(1):"N/A";
  const annualKwh=solarOffsetBi*6;
  const inTier1=biMonthlyUnits<=500;
  return [
    // ── PRE-INSTALLATION ──────────────────────────────────────────
    {done:true,time:"Now ✅",title:"Energy Assessment Complete",desc:"Baseline: ~"+biMonthlyUnits+" units bi-monthly ("+( inTier1?"Tier 1 ≤500 units":"Tier 2 >500 units")+"). Recommended: "+systemKw+"kW on-grid system. Gross cost: ₹"+grossCost.toLocaleString("en-IN")+" · Subsidy: ₹"+subsidy.toLocaleString("en-IN")+" · Net: ₹"+netInvestment.toLocaleString("en-IN")+".",badge:"Done",badgeColor:"#dcfce7",badgeTextColor:SQ},
    {done:false,time:"Pre-Install · Check 1",title:"Verify Sanctioned Load on EB Bill",desc:"Your solar system capacity cannot exceed your TANGEDCO sanctioned load. Locate 'Connected Load' on your EB bill. If it's below "+systemKw+"kW, apply for a load enhancement at your local TANGEDCO section office (~₹600 fee, 1–2 weeks).",tip:"A mismatch between sanctioned load and proposed system size is the #1 reason TANGEDCO rejects USRP applications.",badge:"Critical",badgeColor:"#fee2e2",badgeTextColor:"#991b1b"},
    {done:false,time:"Pre-Install · Check 2",title:"Roof Suitability & Aadhaar–EB Name Match",desc:"Get a site survey: roof load, south-facing orientation, and no shading 9am–3pm. Also verify your Aadhaar name exactly matches your TANGEDCO EB bill — even minor mismatches (initials vs full name) cause subsidy rejection. Corrections take 1–3 weeks at the section office.",tip:"Post-solar net units: ~"+postSolarUnits+" units. "+(postSolarUnits<=500?"✅ You'll be in Tier 1 — 200 free units applies.":"⚠️ Still Tier 2. Consider sizing up by 1kW to maximise bill savings."),badge:"Action",badgeColor:"#fef3c7",badgeTextColor:"#92400e"},
    // ── REGISTRATION ─────────────────────────────────────────────
    {done:false,time:"Step 1",title:"Register on PM Surya Ghar Portal",desc:"Visit pmsuryaghar.gov.in. Register with your TANGEDCO consumer number, Aadhaar, and Aadhaar-seeded, NPCI-linked bank account. Get your National Portal Reference Number. Do this BEFORE selecting a vendor — the portal number is a prerequisite for TANGEDCO USRP.",badge:"Do First",badgeColor:"#dbeafe",badgeTextColor:"#1d4ed8",link:"https://pmsuryaghar.gov.in",linkText:"pmsuryaghar.gov.in"},
    {done:false,time:"Step 2",title:"Get 3 Quotes from MNRE-Empanelled Vendors",desc:"Only TEDA-empanelled (MNRE-approved) installers can process PM Surya Ghar subsidy. Get at least 3 quotes. Verify: (a) MNRE empanelment certificate, (b) ALMM-listed panels specified, (c) all-inclusive quote (panels + inverter + mounting + wiring + TANGEDCO fees). Avoid vendors asking for full upfront payment.",tip:"Check the TEDA vendor list at teda.in. Ask each vendor for sample commissioning reports and a generation performance guarantee.",link:"https://www.teda.in",linkText:"teda.in — TEDA vendor list"},
    {done:false,time:"Step 3",title:"TANGEDCO USRP Application",desc:"Apply at tnebltd.gov.in/usrp using your PM Surya Ghar portal reference. Upload: EB bill, Aadhaar, vendor quote, and single-line diagram. Net meter application fee is waived for systems under 5kW (TNERC 2026). Feasibility approval typically within 48–72 hours.",tip:"Minor errors in the single-line diagram are the most common reason for return. Ask your vendor to submit it — they do this routinely.",link:"https://www.tnebltd.gov.in/usrp",linkText:"tnebltd.gov.in/usrp"},
    // ── INSTALLATION ─────────────────────────────────────────────
    {done:false,time:"Step 4",title:"System Installation",desc:"Installer sets up your "+systemKw+"kW system: "+Math.ceil(systemKw*1000/580)+" × 580W TOPCon bifacial panels, on-grid string inverter, mounting structure, DC/AC cabling, and earthing. South-facing at 10–15° tilt is optimal for Tamil Nadu's latitude. Commissioning report and photos submitted to TANGEDCO.",tip:"Be present during installation. Verify: (a) panel serial numbers match delivery challan, (b) earthing conductor is properly connected, (c) AC disconnect switch is accessible.",badgeColor:"#f3e8ff",badgeTextColor:"#7c3aed"},
    {done:false,time:"Step 5",title:"Commissioning Report Uploaded to Portal",desc:"Installer uploads commissioning certificate to pmsuryaghar.gov.in within 3 days of installation. This triggers both the subsidy credit process and TANGEDCO inspection request. Keep a copy of the signed commissioning report — you'll need it if there's any delay.",tip:"Check the portal dashboard 48 hours after upload to confirm commissioning report status shows 'Submitted'. Portal delays are common — follow up with your installer."},
    // ── POST-INSTALL APPROVALS ────────────────────────────────────
    {done:false,time:"Step 6",title:"TANGEDCO Inspection & Bi-Directional Meter",desc:"TANGEDCO visits for safety inspection and installs your bi-directional net meter. If delayed beyond 30 days, escalate: (1) Contact section JE/AE with reference number, (2) File grievance at tneb.in → Consumer Services → Grievance, (3) If unresolved, lodge complaint at TNERC CGRF.",badge:"Inspection",badgeColor:"#f3e8ff",badgeTextColor:"#7c3aed"},
    {done:false,time:"Step 7",title:"PM Surya Ghar Subsidy Credited",desc:"After commissioning upload, ₹"+subsidy.toLocaleString("en-IN")+" is transferred to your Aadhaar-seeded bank account via Direct Benefit Transfer. Official mandate: within 15 working days of commissioning. In practice, allow 30–60 days. If delayed beyond 60 days: (a) verify NACH mandate bank details on portal, (b) check NPCI mapper link at npci.org.in, (c) raise grievance on pmsuryaghar.gov.in portal.",badge:"₹"+subsidy.toLocaleString("en-IN"),badgeColor:"#dcfce7",badgeTextColor:SQ,tip:"The most common delay reason is a NACH mandate error — a mismatch between portal-entered IFSC/account number and your actual bank account. Double-check before submission."},
    // ── GOING LIVE ────────────────────────────────────────────────
    {done:false,time:"Month 1",title:"System Goes Live — Read Your First Solar Bill",desc:"Your TANGEDCO bill now shows two meter readings: import units (from grid) and export units (to grid). Payable amount = net units × tariff. Expected bill: ~₹"+postSolarBill.toLocaleString("en-IN")+" bi-monthly. Annual surplus credits roll forward and are settled at TNERC's avoided cost rate.",badge:"Live 🎉",badgeColor:"#dcfce7",badgeTextColor:SQ,tip:"If your first bill looks unexpectedly high, check: (a) net meter was correctly read, (b) export units are showing, (c) system was live for the full billing period. Call TANGEDCO billing helpline: 1912."},
    {done:false,time:"Ongoing",title:"Monitor & Annual O&M",desc:"Check inverter app weekly — your "+systemKw+"kW system should generate ~"+(systemKw*peakSunHrs*0.80).toFixed(1)+"kWh on a clear day. Clean panels before April (peak summer) and after NE monsoon (November). A >15% generation drop vs same day last week usually signals a fault.",tip:"Coastal districts (Chennai, Nagapattinam) check MC4 connector seals for salt-air corrosion each November."},
    {done:false,time:"Year 5",title:"5-Year Professional O&M Review",desc:"Schedule a comprehensive professional inspection: thermal imaging scan of all panels (identifies hotspots), I-V curve measurement (verifies output within warranty band), earthing resistance test, and inverter firmware update. Cost: ₹3,000–₹8,000 for a typical home system.",tip:"If output is >10% below the warranty degradation curve (max 0.55%/year for TOPCon), file a warranty claim. Provide inverter app generation data as evidence."},
    // ── MILESTONE ────────────────────────────────────────────────
    {done:false,time:"Year "+paybackYears,title:"Full Investment Recovered 🎉",desc:"Net investment of ₹"+netInvestment.toLocaleString("en-IN")+" (after ₹"+subsidy.toLocaleString("en-IN")+" PM Surya Ghar subsidy) is fully recovered from bill savings. From this point every unit your panels generate is pure savings — for the remaining "+(25-parseFloat(paybackYears)).toFixed(0)+" years of the system's warranted life.",badge:"ROI ✅",badgeColor:"#dcfce7",badgeTextColor:SQ},

  ];
}

function buildBusinessRoadmap(data) {
  const userCity=data&&data.city?data.city:"Tamil Nadu";
  const profile=getRegionProfile(userCity);
  const peakSunHrs=profile.peakSunHrs;
  const billEntered=parseInt((data&&data.bill?data.bill:"0").replace(/[^0-9]/g,""))||0;
  const biMonthlyUnits=Math.round(billEntered/9.40);
  const systemKw=Math.min(50,Math.ceil(biMonthlyUnits/(peakSunHrs*0.80*60)));
  const solarOffsetBi=Math.round(systemKw*peakSunHrs*0.80*60);
  const postSolarUnits=Math.max(biMonthlyUnits-solarOffsetBi,0);
  const currentBill=calcCommercialBill(biMonthlyUnits);
  const postSolarBill=calcCommercialBill(postSolarUnits);
  const monthlySaving=Math.round((currentBill-postSolarBill)/2);
  const annualSaving=monthlySaving*12;
  const netInvestment=systemKw*COST_COMM;
  const paybackYears=annualSaving>0?(netInvestment/annualSaving).toFixed(1):"N/A";
  const adTaxSaving=Math.round(netInvestment*0.40*0.25);
  const annualKwh=solarOffsetBi*6;
  const co2Tonnes=parseFloat((annualKwh*CO2_KG_PER_KWH/1000).toFixed(1));
  return [
    {done:true,time:"Now ✅",title:"Energy Assessment Complete",desc:"Baseline: ~"+biMonthlyUnits+" units bi-monthly @ ₹9.40/unit (LT-IIIB). Recommended: "+systemKw+"kW system. Investment: ₹"+netInvestment.toLocaleString("en-IN")+" (no central subsidy for commercial). Year-1 tax shield: ~₹"+adTaxSaving.toLocaleString("en-IN")+".",badge:"Done",badgeColor:"#dbeafe",badgeTextColor:"#1d4ed8"},
    {done:false,time:"Before You Start",title:"Verify Load, Tariff & Site",desc:"Confirm you're on LT-II (Commercial) — misclassification affects ROI. Solar capacity can't exceed contracted demand; check your EB bill's sanctioned load. Get a site survey (shading, roof load, cable run) and ≥3 quotes from MNRE-empanelled installers. Ask for TOPCon bifacial panels and a generation performance guarantee.",tip:"TOD billing (+25% surcharge 6–10am & 6–10pm) means solar covers your most expensive units first — size to match daytime load.",badge:"Action",badgeColor:"#fef3c7",badgeTextColor:"#92400e"},
    {done:false,time:"Step 2",title:"TANGEDCO USRP Net Billing Application",desc:"Commercial consumers in TN use Net Billing (not Net Metering) per TNERC regulations. Apply at tnebltd.gov.in/usrp. Exported units are credited at TNERC's avoided cost rate — size system to match daytime load, avoid over-sizing.",tip:"Confirm current avoided cost buyback rate with your TANGEDCO EDC office before signing any agreement.",link:"https://www.tnebltd.gov.in/usrp",linkText:"tnebltd.gov.in/usrp",badge:"Key Step",badgeColor:"#fef3c7",badgeTextColor:"#92400e"},
    {done:false,time:"Step 3",title:"Installation & Commissioning",desc:systemKw+"kW system installed with commercial-grade mounting, AC combiner box, surge protection, and earthing per TANGEDCO standards. Typically 2–5 days. Installer submits commissioning docs to TANGEDCO.",tip:"Commission before 3 October of the financial year to qualify for the full 40% accelerated depreciation rate in Year 1. After 3 Oct, only 20% (half rate) applies."},
    {done:false,time:"Step 4",title:"TANGEDCO Inspection & Bi-Directional Meter",desc:"TANGEDCO inspects and installs commercial bi-directional meter. Typically 2–4 weeks. Escalate to EDC grievance cell (or TNERC consumer cell) if delayed beyond 15 working days.",badge:"2–4 Weeks",badgeColor:"#f3e8ff",badgeTextColor:"#7c3aed"},
    {done:false,time:"Step 5",title:"Claim 40% Accelerated Depreciation (Sec. 32)",desc:"40% of ₹"+netInvestment.toLocaleString("en-IN")+" = ₹"+(netInvestment*0.40).toLocaleString("en-IN")+" depreciation in Year 1. At 25% corporate tax rate → ~₹"+adTaxSaving.toLocaleString("en-IN")+" tax shield. Additional 20% in Year 2. File via your CA in your ITR depreciation schedule (Block of Assets — Plant & Machinery).",tip:"Systems commissioned after 3 October in a financial year get only 20% (half rate) for that year. Plan installation timing accordingly.",badge:"~₹"+adTaxSaving.toLocaleString("en-IN")+" tax shield",badgeColor:"#dcfce7",badgeTextColor:SQ},
    {done:false,time:"Ongoing",title:"Net Billing Active 🎉",desc:"Bill drops from ₹"+currentBill.toLocaleString("en-IN")+" to ~₹"+postSolarBill.toLocaleString("en-IN")+" bi-monthly. Monitor generation via inverter app for daily performance. TOD peak savings (6–10am, 6–10pm) at +25% rate provide maximum value.",badge:"Live",badgeColor:"#dbeafe",badgeTextColor:"#1d4ed8"},
    {done:false,time:"Ongoing",title:"Monitor & Annual O&M",desc:"Check inverter app weekly — benchmark ~"+(systemKw*peakSunHrs*0.80).toFixed(1)+"kWh on a clear day for your "+systemKw+"kW system. Clean panels twice yearly (April & November). A consistent >15% generation drop over 3–5 days usually means a panel fault, not weather.",tip:"Track inverter logs. If annual generation is >10% below the guaranteed PRP, raise a formal warranty claim with supporting screenshots."},
    {done:false,time:"Year "+paybackYears,title:"Full Investment Recovered",desc:"₹"+netInvestment.toLocaleString("en-IN")+" recovered from bill savings + tax shield. Panels carry a 25-year output warranty. Post-payback generation is near-free electricity — a lasting competitive cost advantage.",badge:"ROI ✅",badgeColor:"#dbeafe",badgeTextColor:"#1d4ed8"},

  ];
}

const DomesticReport = ({ data, plan, onUpgrade }) => {
  const access=PLAN_ACCESS[plan]||PLAN_ACCESS.free;
  const [tab,setTab]=useState("overview");
  const tispureId=makeTispureId(data);
  const userName=data&&data.name?data.name:"there";
  const userCity=data&&data.city?data.city:"Tamil Nadu";
  const profile=getRegionProfile(userCity);
  const peakSunHrs=profile.peakSunHrs, solarScore=profile.score, tip=profile.tip, districtFact=profile.districtFact, zone=profile.zone;

  const billEntered=parseInt((data&&data.bill?data.bill:"0").replace(/[^0-9]/g,""))||0;
  const biMonthlyUnits=findUnits(billEntered,false);
  const currentBill=calcDomesticBill(biMonthlyUnits);
  const systemKw=Math.min(10,Math.ceil(biMonthlyUnits/(peakSunHrs*0.80*60)));
  const solarOffsetBi=Math.round(systemKw*peakSunHrs*0.80*60);
  const postSolarUnits=Math.max(biMonthlyUnits-solarOffsetBi,0);
  const postSolarBill=calcDomesticBill(postSolarUnits);
  const biMonthlySaving=currentBill-postSolarBill;
  const monthlySaving=Math.round(biMonthlySaving/2);
  const annualSaving=monthlySaving*12;
  const grossCost=systemKw*COST_RESI;
  const subsidy=calcSubsidy(systemKw);
  const netInvestment=grossCost-subsidy;
  const paybackYears=annualSaving>0?(netInvestment/annualSaving).toFixed(1):"N/A";
  const annualKwh=solarOffsetBi*6;
  const co2Tonnes=parseFloat((annualKwh*CO2_KG_PER_KWH/1000).toFixed(1));
  const coveragePct=Math.min(100,Math.round(solarOffsetBi/Math.max(biMonthlyUnits,1)*100));
  const inTier1=biMonthlyUnits<=500;

  const planLabel={"free":"Touch Green","basic_month":"Basic","basic_annual":"Basic Annual","pro_month":"Pro","pro_annual":"Pro Annual"}[plan]||"Free";
  const planColor=plan==="free"?SQ:plan.startsWith("basic")?"#2563eb":SQ;
  const TABS=["overview","insights","savings","roadmap"];
  const roadmapItems=buildDomesticRoadmap(data);

  const tariffDesc=inTier1
    ?"Tier 1 (≤500 units) — 200 units free (May 2026 scheme), ₹4.70/unit (201–400), ₹6.30/unit (401–500)"
    :"Tier 2 (>500 units) — 100 units free, ₹4.70→₹11.55/unit (telescopic slabs)";

  const overviewRows=[
    ["Bi-monthly bill entered","₹"+billEntered.toLocaleString("en-IN")],
    ["Estimated bi-monthly usage",biMonthlyUnits+" units"],
    ["Tariff (TNERC Order No.6/2024)",tariffDesc],
    ["Solar zone",zone+" · "+peakSunHrs+" hrs/day"],
    ["Recommended system",systemKw+" kW on-grid"],
    ["Solar covers",coveragePct+"% of usage"],
    ["Post-solar bill","₹"+postSolarBill.toLocaleString("en-IN")+" bi-monthly"],
    ["PM Surya Ghar subsidy","₹"+subsidy.toLocaleString("en-IN")+" (central only — TN state offers no additional subsidy)"],

  ];

  const aiContext={
    customer:userName,
    type:"Home",
    city:userCity,
    plan:planLabel,
    bill:"Rs "+billEntered.toLocaleString("en-IN")+" bi-monthly",
    estimatedUnits:biMonthlyUnits+" units bi-monthly",
    tariff:tariffDesc,
    solarZone:zone,
    peakSunHours:peakSunHrs+" hrs/day",
    solarScore:solarScore+"/100",
    recommendedSystem:systemKw+" kW",
    usageCoverage:coveragePct+"%",
    postSolarBill:"Rs "+postSolarBill.toLocaleString("en-IN")+" bi-monthly",
    subsidy:"Rs "+subsidy.toLocaleString("en-IN"),
    netInvestment:"Rs "+netInvestment.toLocaleString("en-IN"),
    monthlySaving:"Rs "+monthlySaving.toLocaleString("en-IN"),
    annualSaving:"Rs "+annualSaving.toLocaleString("en-IN"),
    paybackYears:paybackYears+" years",
    co2Offset:co2Tonnes+" tonnes/year",
    roadmapFocus:"Verify sanctioned load, roof suitability, Aadhaar/EB name match, PM Surya Ghar registration, MNRE vendor quotes, TANGEDCO USRP, installation, subsidy claim, monitoring."
  };

  return (
    <div style={{minHeight:"calc(100vh - 58px)",display:"flex",flexDirection:"column",background:"#f8fafc"}}>
      <div style={{background:"#f8fafc",padding:"5px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid rgba(0,0,0,0.06)",flexShrink:0}}>
        <span style={{fontSize:10,color:"#94a3b8"}}>🪪 {tispureId}</span>
        <span style={{fontSize:10,fontWeight:700,color:planColor,background:plan==="free"?"#dcfce7":plan.startsWith("basic")?"#dbeafe":"#dcfce7",padding:"2px 10px",borderRadius:999}}>⚡ {planLabel}</span>
      </div>
      <div style={{background:"linear-gradient(135deg,#16a34a,#15803d)",padding:"16px 14px",flexShrink:0}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
          <div>
            <div style={{color:"#fff",fontWeight:700,fontSize:18}}>Hey {userName}! ☀️</div>
            <div style={{color:"rgba(255,255,255,0.8)",fontSize:12,marginTop:2}}>🏠 {userCity} · ₹{billEntered.toLocaleString("en-IN")} bi-monthly</div>
          </div>
          <span style={{background:"#dcfce7",color:SQ,fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:999}}>Home</span>
        </div>
        <ReportHeaderStats items={[
          {l:"MONTHLY SAVINGS",v:"₹"+monthlySaving.toLocaleString("en-IN"),s:"after "+systemKw+"kW solar"},
          {l:"PAYBACK PERIOD",v:paybackYears+" yrs",s:"TNERC 2024 tariff"},
          {l:"CO₂ OFFSET/YR",v:co2Tonnes+"T",s:annualKwh.toLocaleString("en-IN")+" kWh"},
          {l:"SOLAR SCORE",v:solarScore+"/100",s:zone},
        ]}/>
      </div>
      <div style={{display:"flex",background:"#fff",borderBottom:"1px solid rgba(0,0,0,0.08)",flexShrink:0,overflowX:"auto"}}>
        {TABS.map(function(t){
          const canView=(t==="overview"&&access.overview)||(t==="insights"&&access.insights)||(t==="savings"&&access.savings!=="none")||(t==="roadmap"&&access.roadmap);
          return (
            <button key={t} className="tab-btn" onClick={()=>setTab(t)}
              style={{flex:"0 0 25%",padding:"11px 4px",fontSize:12,fontWeight:500,textAlign:"center",cursor:"pointer",border:"none",background:"none",
                color:tab===t?SQ:canView?"#64748b":"#cbd5e1",borderBottom:"2px solid "+(tab===t?SQ:"transparent"),textTransform:"capitalize",whiteSpace:"nowrap"}}>
              {!canView?"🔒 ":""}{t}
            </button>
          );
        })}
      </div>
      <div className="rts" style={{flex:1,overflowY:"auto"}}>
        {tab==="overview"&&(
          <div style={{padding:14}}>
            <STitle>Your Bill Breakdown</STitle>
            <div style={{background:"#fff",borderRadius:12,border:"1px solid rgba(0,0,0,0.08)",overflow:"hidden",marginBottom:14}}>
              {overviewRows.map(function(row,i){
                return (
                  <div key={row[0]} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 12px",background:i%2===0?"#f8fafc":"#fff",fontSize:13,borderBottom:"1px solid rgba(0,0,0,0.04)",gap:8}}>
                    <span style={{color:"#475569",flex:1}}>{row[0]}</span><span style={{fontWeight:600,textAlign:"right",flex:1}}>{row[1]}</span>
                  </div>
                );
              })}
            </div>
            <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:12,padding:"10px 12px",fontSize:12,color:"#78350f",marginBottom:14,lineHeight:1.6}}>
              <strong>⚠️ Tariff note:</strong> Based on TNERC Tariff Order No.6 of 2024 (effective 1 July 2024) and the updated 200 free units scheme (May 2026 for ≤500 unit households). Actual bill also includes fixed charges (₹30–₹45 bi-monthly), FCA (~₹0.20/unit quarterly), and 5% electricity duty — not included here.
            </div>
            {!access.insights&&<UpgradeBanner text="Unlock Insights & Savings with Basic or Pro. Full Roadmap with Pro." onUpgrade={onUpgrade}/>}
          </div>
        )}
        {tab==="insights"&&(function(){
          const inner=(
            <div style={{padding:14}}>
              <SolarScoreGauge score={solarScore}/>
              <STitle>AI Insights — {userCity}</STitle>
              <InsightCard variant="blue" tag={"📍 "+userCity+" Solar Intelligence"} text={districtFact+"<br/><br/>Your <strong>"+systemKw+"kW system</strong> covers <strong>"+coveragePct+"%</strong> of bi-monthly usage.<br/><br/><em>💡 "+tip+"</em>"}/>
              <InsightCard variant={inTier1?"green":"red"} tag={inTier1?"✅ Tier 1 — 200 Units Free (May 2026)":"⚠️ Tier 2 — Steep Telescopic Rates Apply"}
                text={inTier1
                  ?"Usage of <strong>"+biMonthlyUnits+" units</strong> keeps you in Tier 1 (≤500 units). From May 2026, TN gives <strong>200 free units bi-monthly</strong>. Bill: ₹"+currentBill.toLocaleString("en-IN")+" → <strong>₹"+postSolarBill.toLocaleString("en-IN")+"</strong> after solar. Source: TNERC Order No.6/2024 + TN CM announcement May 2026."
                  :"Usage of <strong>"+biMonthlyUnits+" units</strong> puts you in Tier 2 (>500 units) — only 100 free units and rates jump to ₹8.40–₹11.55/unit. Solar reduces to <strong>"+postSolarUnits+" units</strong>. Bill: ₹"+currentBill.toLocaleString("en-IN")+" → <strong>₹"+postSolarBill.toLocaleString("en-IN")+"</strong>. If solar brings you below 500 units, you also regain Tier 1 benefits."}/>
              <InsightCard variant="green" tag={"💰 ROI — ₹"+monthlySaving.toLocaleString("en-IN")+"/month · "+paybackYears+"-yr Payback"}
                text={"Gross cost: ₹"+grossCost.toLocaleString("en-IN")+" (@ ₹70,000/kW, mid-range 2026 TN) · PM Surya Ghar subsidy: ₹"+subsidy.toLocaleString("en-IN")+" · <strong>Net: ₹"+netInvestment.toLocaleString("en-IN")+"</strong><br/>Monthly savings: <strong>₹"+monthlySaving.toLocaleString("en-IN")+"</strong> · Annual: <strong>₹"+annualSaving.toLocaleString("en-IN")+"</strong> · Payback: <strong>"+paybackYears+" years</strong>"}/>
              <InsightCard variant="amber" tag="📈 Tariff Escalation — Lock Your Rate Now"
                text={"TNERC revised tariffs by 3.16% in July 2025. A further hike is under discussion for 2026. At 5% annual tariff escalation, your current annual bill of ₹"+(currentBill*6).toLocaleString("en-IN")+" grows to ₹"+Math.round(currentBill*6*Math.pow(1.05,10)).toLocaleString("en-IN")+" in 10 years. Solar locks your generation cost for 25 years."}/>
            </div>
          );
          return !access.insights?<LockedOverlay onUpgrade={onUpgrade} label="Basic or Pro">{inner}</LockedOverlay>:inner;
        })()}
        {tab==="savings"&&(function(){
          const statsSection=(
            <div style={{padding:14,paddingBottom:0}}>
              <STitle>Savings Potential — {userCity}</STitle>
              <div style={{display:"flex",gap:8,marginBottom:8}}><StatBox v={"₹"+monthlySaving.toLocaleString("en-IN")} l="Monthly savings" cls="green"/><StatBox v={"₹"+annualSaving.toLocaleString("en-IN")} l="Annual savings" cls="blue"/></div>
              <div style={{display:"flex",gap:8,marginBottom:14}}><StatBox v={"₹"+(annualSaving*5).toLocaleString("en-IN")} l="5-year savings" cls="amber"/><StatBox v={"₹"+(annualSaving*25).toLocaleString("en-IN")} l="25-year savings" cls="green"/></div>
            </div>
          );
          const detailSection=(
            <div style={{padding:"0 14px 14px"}}>
              <PanelBreakdown systemKw={systemKw} solarOffsetBiMonthly={solarOffsetBi} peakSunHrs={peakSunHrs}/>
              <Co2Card annualKwh={annualKwh}/>
              <BreakevenChart annualSaving={annualSaving} netInvestment={netInvestment} paybackYears={paybackYears}/>
            </div>
          );
          if(access.savings==="none") return <LockedOverlay onUpgrade={onUpgrade} label="Basic or Pro"><div>{statsSection}{detailSection}</div></LockedOverlay>;
          if(access.savings==="half") return <div>{statsSection}<LockedOverlay onUpgrade={onUpgrade} label="Pro">{detailSection}</LockedOverlay></div>;
          return <div>{statsSection}{detailSection}</div>;
        })()}
        {tab==="roadmap"&&(function(){
          const inner=(
            <div style={{padding:14}}>
              <STitle>Your Solar Journey — {userCity}</STitle>
              <div style={{background:"#f0fdf4",border:"1px solid #bbf7d0",borderRadius:12,padding:"10px 12px",marginBottom:14,fontSize:12,color:"#166534",lineHeight:1.6}}>
                <strong>📋 TN 2026 Process</strong> — Based on TNERC Order No.6/2024, TANGEDCO USRP portal, and PM Surya Ghar scheme (MNRE, June 2026).
              </div>
              <RoadmapTimeline items={roadmapItems} accent={SQ}/>
            </div>
          );
          return !access.roadmap?<LockedOverlay onUpgrade={onUpgrade} label="Pro">{inner}</LockedOverlay>:inner;
        })()}
      </div>
      <AIReportAssistant access={access} onUpgrade={onUpgrade} context={aiContext}/>
    </div>
  );
};

const BusinessReport = ({ data, plan, onUpgrade }) => {
  const access=PLAN_ACCESS[plan]||PLAN_ACCESS.free;
  const [tab,setTab]=useState("overview");
  const tispureId=makeTispureId(data);
  const userName=data&&data.name?data.name:"there";
  const userCity=data&&data.city?data.city:"Tamil Nadu";
  const profile=getRegionProfile(userCity);
  const peakSunHrs=profile.peakSunHrs, solarScore=profile.score, tip=profile.tip, districtFact=profile.districtFact, zone=profile.zone;

  const billEntered=parseInt((data&&data.bill?data.bill:"0").replace(/[^0-9]/g,""))||0;
  const biMonthlyUnits=Math.round(billEntered/9.40);
  const currentBill=calcCommercialBill(biMonthlyUnits);
  const systemKw=Math.min(50,Math.ceil(biMonthlyUnits/(peakSunHrs*0.80*60)));
  const solarOffsetBi=Math.round(systemKw*peakSunHrs*0.80*60);
  const postSolarUnits=Math.max(biMonthlyUnits-solarOffsetBi,0);
  const postSolarBill=calcCommercialBill(postSolarUnits);
  const biMonthlySaving=currentBill-postSolarBill;
  const monthlySaving=Math.round(biMonthlySaving/2);
  const annualSaving=monthlySaving*12;
  const netInvestment=systemKw*COST_COMM;
  const paybackYears=annualSaving>0?(netInvestment/annualSaving).toFixed(1):"N/A";
  const annualKwh=solarOffsetBi*6;
  const co2Tonnes=parseFloat((annualKwh*CO2_KG_PER_KWH/1000).toFixed(1));
  const coveragePct=Math.min(100,Math.round(solarOffsetBi/Math.max(biMonthlyUnits,1)*100));
  const solarValueBi=Math.round(solarOffsetBi*9.40);
  const adTaxSaving=Math.round(netInvestment*0.40*0.25);

  const planLabel={"free":"Touch Green","basic_month":"Basic","basic_annual":"Basic Annual","pro_month":"Pro","pro_annual":"Pro Annual"}[plan]||"Free";
  const aiContext={
    customer:userName,
    type:"Business",
    city:userCity,
    plan:planLabel,
    bill:"Rs "+billEntered.toLocaleString("en-IN")+" bi-monthly",
    estimatedUnits:biMonthlyUnits+" units bi-monthly",
    tariff:"LT-II Commercial at Rs 9.40/unit, TNERC Order No.6/2024",
    solarZone:zone,
    peakSunHours:peakSunHrs+" hrs/day",
    solarScore:solarScore+"/100",
    recommendedSystem:systemKw+" kW",
    usageCoverage:coveragePct+"%",
    solarValue:"Rs "+solarValueBi.toLocaleString("en-IN")+" bi-monthly",
    postSolarBill:"Rs "+postSolarBill.toLocaleString("en-IN")+" bi-monthly",
    subsidy:"No PM Surya Ghar subsidy for commercial",
    netInvestment:"Rs "+netInvestment.toLocaleString("en-IN"),
    monthlySaving:"Rs "+monthlySaving.toLocaleString("en-IN"),
    annualSaving:"Rs "+annualSaving.toLocaleString("en-IN"),
    paybackYears:paybackYears+" years",
    taxShield:"Approx Rs "+adTaxSaving.toLocaleString("en-IN")+" year-1 accelerated depreciation tax shield",
    co2Offset:co2Tonnes+" tonnes/year",
    roadmapFocus:"Load sanction, feasibility, MNRE/TEDA vendor quotes, net billing application, TANGEDCO inspection, bidirectional meter, accelerated depreciation, monitoring."
  };
  const planColor=plan==="free"?SQ:plan.startsWith("basic")?"#2563eb":SQ;
  const TABS=["overview","insights","savings","roadmap"];
  const roadmapItems=buildBusinessRoadmap(data);

  const overviewRows=[
    ["Bi-monthly bill entered","₹"+billEntered.toLocaleString("en-IN")],
    ["Estimated bi-monthly units",biMonthlyUnits+" units @ ₹9.40/unit"],
    ["Tariff category","LT-II (Commercial) — TNERC Order No.6/2024"],
    ["Free units","None — commercial flat rate, no free units or subsidy"],
    ["Solar zone",zone+" · "+peakSunHrs+" hrs/day"],
    ["Recommended system",systemKw+" kW on-grid"],
    ["Solar covers",coveragePct+"% of usage"],
    ["Solar value bi-monthly","₹"+solarValueBi.toLocaleString("en-IN")+" (@ ₹9.40/unit)"],
    ["Post-solar bill","₹"+postSolarBill.toLocaleString("en-IN")+" bi-monthly"],
    ["Central subsidy","None — PM Surya Ghar is residential only"],
    ["Tax benefit","Sec. 32 IT Act — 40% Accelerated Depreciation, Year 1"],
  ];

  return (
    <div style={{minHeight:"calc(100vh - 58px)",display:"flex",flexDirection:"column",background:"#f8fafc"}}>
      <div style={{background:"#f8fafc",padding:"5px 12px",display:"flex",justifyContent:"space-between",alignItems:"center",borderBottom:"1px solid rgba(0,0,0,0.06)",flexShrink:0}}>
        <span style={{fontSize:10,color:"#94a3b8"}}>🪪 {tispureId}</span>
        <span style={{fontSize:10,fontWeight:700,color:planColor,background:plan==="free"?"#dcfce7":plan.startsWith("basic")?"#dbeafe":"#dcfce7",padding:"2px 10px",borderRadius:999}}>⚡ {planLabel}</span>
      </div>
      <div style={{background:"linear-gradient(135deg,#0f2444,#1e3a5f)",padding:"16px 14px",flexShrink:0}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:12}}>
          <div>
            <div style={{color:"#fff",fontWeight:700,fontSize:18}}>Hey {userName}! 🏢</div>
            <div style={{color:"rgba(255,255,255,0.8)",fontSize:12,marginTop:2}}>Business · {userCity} · ₹{billEntered.toLocaleString("en-IN")} bi-monthly</div>
          </div>
          <span style={{background:"#d8e4f0",color:"#1e3a5f",fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:999}}>Business</span>
        </div>
        <ReportHeaderStats items={[
          {l:"MONTHLY SAVINGS",v:"₹"+monthlySaving.toLocaleString("en-IN"),s:"after "+systemKw+"kW solar"},
          {l:"PAYBACK PERIOD",v:paybackYears+" yrs",s:"at ₹9.40/unit LT-IIIB"},
          {l:"CO₂ OFFSET/YR",v:co2Tonnes+"T",s:annualKwh.toLocaleString("en-IN")+" kWh"},
          {l:"SOLAR SCORE",v:solarScore+"/100",s:zone},
        ]}/>
      </div>
      <div style={{display:"flex",background:"#fff",borderBottom:"1px solid rgba(0,0,0,0.08)",flexShrink:0,overflowX:"auto"}}>
        {TABS.map(function(t){
          const canView=(t==="overview"&&access.overview)||(t==="insights"&&access.insights)||(t==="savings"&&access.savings!=="none")||(t==="roadmap"&&access.roadmap);
          return (
            <button key={t} className="tab-btn" onClick={()=>setTab(t)}
              style={{flex:"0 0 25%",padding:"11px 4px",fontSize:12,fontWeight:500,textAlign:"center",cursor:"pointer",border:"none",background:"none",
                color:tab===t?SB:canView?"#64748b":"#cbd5e1",borderBottom:"2px solid "+(tab===t?SB:"transparent"),textTransform:"capitalize",whiteSpace:"nowrap"}}>
              {!canView?"🔒 ":""}{t}
            </button>
          );
        })}
      </div>
      <div className="rts" style={{flex:1,overflowY:"auto"}}>
        {tab==="overview"&&(
          <div style={{padding:14}}>
            <STitle>Your Commercial Bill Breakdown</STitle>
            <div style={{background:"#fff",borderRadius:12,border:"1px solid rgba(0,0,0,0.08)",overflow:"hidden",marginBottom:12}}>
              {overviewRows.map(function(row,i){
                return (
                  <div key={row[0]} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"9px 12px",background:i%2===0?"#f8fafc":"#fff",fontSize:13,borderBottom:"1px solid rgba(0,0,0,0.04)",gap:8}}>
                    <span style={{color:"#475569",flex:1}}>{row[0]}</span><span style={{fontWeight:600,textAlign:"right",flex:1}}>{row[1]}</span>
                  </div>
                );
              })}
            </div>
            <div style={{background:"#fffbeb",border:"1px solid #fde68a",borderRadius:12,padding:"10px 12px",fontSize:12,color:"#78350f",marginBottom:12,lineHeight:1.6}}>
              <strong>⚠️ Note:</strong> Commercial consumers use <strong>Net Billing</strong> (not Net Metering) under TNERC regulations. Exported units are credited at the TNERC avoided cost rate — size your system to match, not exceed, your daytime load. TOD surcharge (+25%) applies during 6–10am and 6–10pm peak hours. Actual bill also includes fixed/demand charges and 5% electricity duty.
            </div>
            {!access.insights&&<UpgradeBanner text="Unlock Insights, Savings & Roadmap" onUpgrade={onUpgrade} blue/>}
          </div>
        )}
        {tab==="insights"&&(function(){
          const inner=(
            <div style={{padding:14}}>
              <SolarScoreGauge score={solarScore} isB/>
              <STitle>AI Insights — {userCity}</STitle>
              <InsightCard variant="blue" tag={"📍 "+userCity+" Solar Intelligence"} text={districtFact+"<br/><br/>Your <strong>"+systemKw+"kW system</strong> generates <strong>~"+solarOffsetBi+" units bi-monthly</strong> worth <strong>₹"+solarValueBi.toLocaleString("en-IN")+"</strong> at ₹9.40/unit (LT-IIIB).<br/><br/><em>💡 "+tip+"</em>"}/>
              <InsightCard variant="red" tag="💸 No Subsidy — But Strong Tax Benefit (Sec. 32)"
                text={"PM Surya Ghar is residential only. Commercial solar has <strong>no upfront subsidy</strong>. However, Section 32 of the IT Act provides <strong>40% accelerated depreciation</strong> in Year 1 → ~<strong>₹"+adTaxSaving.toLocaleString("en-IN")+"</strong> tax shield (at 25% corporate tax on ₹"+(netInvestment*0.40).toLocaleString("en-IN")+" depreciation). Additional 20% depreciation in Year 2."}/>
              <InsightCard variant="green" tag={"💰 ROI — ₹"+monthlySaving.toLocaleString("en-IN")+"/month · "+paybackYears+"-yr Payback"}
                text={"Investment: ₹"+netInvestment.toLocaleString("en-IN")+" (@ ₹45,000/kW) · Annual bill savings: <strong>₹"+annualSaving.toLocaleString("en-IN")+"</strong> · Year-1 tax shield: <strong>₹"+adTaxSaving.toLocaleString("en-IN")+"</strong><br/>25-year total savings: <strong>₹"+(annualSaving*25).toLocaleString("en-IN")+"</strong>. TN commercial solar typical payback: <strong>3–5 years</strong>."}/>
              <InsightCard variant="amber" tag="⏰ TOD Peak Savings + BRSR Reporting"
                text={"TOD billing applies +25% surcharge during 6–10am & 6–10pm. Solar generation during these hours saves at <strong>₹11.75/unit effective rate</strong>. "+co2Tonnes+"T CO₂/year offset (CEA FY2024-25 factor: 0.71 kg/kWh) is reportable under <strong>SEBI BRSR</strong> (mandatory for NSE/BSE top 1000 listed companies)."}/>
            </div>
          );
          return !access.insights?<LockedOverlay isB onUpgrade={onUpgrade} label="Basic or Pro">{inner}</LockedOverlay>:inner;
        })()}
        {tab==="savings"&&(function(){
          const statsSection=(
            <div style={{padding:14,paddingBottom:0}}>
              <STitle>Savings Potential — {userCity}</STitle>
              <div style={{display:"flex",gap:8,marginBottom:8}}><StatBox v={"₹"+monthlySaving.toLocaleString("en-IN")} l="Monthly savings" cls="green"/><StatBox v={"₹"+annualSaving.toLocaleString("en-IN")} l="Annual savings" cls="blue"/></div>
              <div style={{display:"flex",gap:8,marginBottom:14}}><StatBox v={"₹"+(annualSaving*5).toLocaleString("en-IN")} l="5-year savings" cls="amber"/><StatBox v={"₹"+(annualSaving*25).toLocaleString("en-IN")} l="25-year savings" cls="green"/></div>
            </div>
          );
          const detailSection=(
            <div style={{padding:"0 14px 14px"}}>
              <PanelBreakdown systemKw={systemKw} solarOffsetBiMonthly={solarOffsetBi} peakSunHrs={peakSunHrs}/>
              <Co2Card annualKwh={annualKwh}/>
              <BreakevenChart annualSaving={annualSaving} netInvestment={netInvestment} paybackYears={paybackYears}/>
            </div>
          );
          if(access.savings==="none") return <LockedOverlay isB onUpgrade={onUpgrade}><div>{statsSection}{detailSection}</div></LockedOverlay>;
          if(access.savings==="half") return <div>{statsSection}<LockedOverlay isB onUpgrade={onUpgrade} label="Pro">{detailSection}</LockedOverlay></div>;
          return <div>{statsSection}{detailSection}</div>;
        })()}
        {tab==="roadmap"&&(function(){
          const inner=(
            <div style={{padding:14}}>
              <STitle>Commercial Solar Journey — {userCity}</STitle>
              <div style={{background:"#eff6ff",border:"1px solid #93c5fd",borderRadius:12,padding:"10px 12px",marginBottom:14,fontSize:12,color:"#1e3a5f",lineHeight:1.6}}>
                <strong>📋 TN 2026 Commercial Process</strong> — Based on TNERC Net Billing regulations, TANGEDCO USRP, and IT Act Section 32 as of June 2026.
              </div>
              <RoadmapTimeline items={roadmapItems} accent={SB}/>
            </div>
          );
          return !access.roadmap?<LockedOverlay isB onUpgrade={onUpgrade} label="Pro">{inner}</LockedOverlay>:inner;
        })()}
      </div>
      <AIReportAssistant access={access} onUpgrade={onUpgrade} isB context={aiContext}/>
    </div>
  );
};

const SERVICES=[
  {i:"📡",t:"Smart Metering",d:"Real-time energy monitoring and intelligent metering to track and optimise your usage 24/7.",c:B},
  {i:"🌱",t:"Green Consulting",d:"Sustainability strategy and carbon reduction planning tailored to your home or business.",c:G},
  {i:"📊",t:"Energy Audits",d:"Identify inefficiencies and get a clear, actionable roadmap to lower your electricity bill.",c:SA},
  {i:"🌍",t:"ESG & Carbon Advisory",d:"Track, report and reduce your carbon footprint with structured ESG frameworks.",c:"#7C3AED"},
];

const ServiceCard = ({ s, idx }) => {
  const [vis,setVis]=useState(false);
  const ref=useRef(null);
  useEffect(function(){
    const io=new IntersectionObserver(function(entries){
      if(entries[0].isIntersecting){setTimeout(function(){setVis(true);},idx*100);io.disconnect();}
    },{threshold:0.15});
    if(ref.current) io.observe(ref.current);
    return function(){io.disconnect();};
  },[idx]);
  return (
    <div ref={ref} className="svc-card"
      style={{background:"#fff",border:"1px solid #e2e8f0",borderTop:"4px solid "+s.c,borderRadius:18,padding:"22px 14px",textAlign:"center",
        opacity:vis?1:0,transform:vis?"translateY(0)":"translateY(28px)",
        transition:"opacity 0.55s ease "+(idx*100)+"ms, transform 0.35s ease "+(idx*100)+"ms"}}>
      <div style={{fontSize:"1.8rem",marginBottom:10}}>{s.i}</div>
      <div style={{fontWeight:700,color:"#0f172a",marginBottom:6,fontSize:"0.88rem"}}>{s.t}</div>
      <div style={{fontSize:"0.78rem",color:"#64748b",lineHeight:1.6}}>{s.d}</div>
    </div>
  );
};

const StepItem = ({ ic, tx, idx }) => {
  const [vis,setVis]=useState(false);
  const ref=useRef(null);
  useEffect(function(){
    const io=new IntersectionObserver(function(entries){
      if(entries[0].isIntersecting){setTimeout(function(){setVis(true);},idx*120);io.disconnect();}
    },{threshold:0.2});
    if(ref.current) io.observe(ref.current);
    return function(){io.disconnect();};
  },[idx]);
  return (
    <div ref={ref} style={{textAlign:"center",opacity:vis?1:0,transform:vis?"translateY(0)":"translateY(24px)",transition:"opacity 0.5s ease "+(idx*120)+"ms, transform 0.5s ease "+(idx*120)+"ms"}}>
      <div style={{width:52,height:52,background:grad,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 10px",fontSize:"1.3rem"}}>{ic}</div>
      <p style={{fontSize:"0.78rem",fontWeight:600,color:"#334155",lineHeight:1.5,margin:0}}>{tx}</p>
    </div>
  );
};

const Btn = ({ children, onClick, outline, style: s }) => {
  const base={padding:"14px 30px",borderRadius:"50px",fontSize:"0.92rem",fontWeight:700,cursor:"pointer",minHeight:48};
  if(outline) return (
    <button onClick={onClick} className="tis-btn" style={Object.assign({},base,{background:"#fff",color:G,border:"2px solid "+G},s||{})}>
      {children}
    </button>
  );
  return (
    <button className="tis-btn" onClick={onClick} style={Object.assign({},base,{background:grad,color:"#fff",border:"none"},s||{})}>
      {children}
    </button>
  );
};

export default function App() {
  const [page,setPage]=useState("home");
  const [userData,setUserData]=useState(null);
  const [plan,setPlan]=useState(null);

  const isHome=!userData||!userData.type||userData.type.toLowerCase().includes("home");
  const handleChatDone=function(d){setUserData(d);setPage("pricing");};
  const handlePlanSelect=function(p){setPlan(p);setPage("report");};
  const handleUpgrade=function(){setPage("pricing");};

  return (
    <div style={{fontFamily:"Inter,system-ui,sans-serif",background:"#fff",minHeight:"100vh",maxWidth:"100vw",overflowX:"hidden"}}>
      <GlobalStyles/>
      <nav style={{background:"#fff",borderBottom:"1px solid #f0f0f0",padding:"0 14px",height:58,display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,zIndex:999}}>
        <div onClick={function(){setPage("home");}} style={{cursor:"pointer"}}><Logo size={1.3}/></div>
        <div style={{display:"flex",gap:14}}>
          {["home","about","contact"].map(function(p){
            return (
              <span key={p} className="nav-link" onClick={function(){setPage(p);}} style={{cursor:"pointer",fontSize:"0.85rem",fontWeight:600,color:page===p?B:"#555",borderBottom:page===p?"2px solid "+B:"2px solid transparent",paddingBottom:2,textTransform:"capitalize"}}>{p}</span>
            );
          })}
        </div>
        <a href="https://www.truinfosys.com" target="_blank" rel="noopener noreferrer" style={{textDecoration:"none",textAlign:"center",lineHeight:1.2}}>
          <div style={{fontWeight:900,fontSize:"1.4rem",background:"linear-gradient(135deg,#e8405a,#7B6FE8,#4e8fe0)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",letterSpacing:"2px"}}>TIS</div>
          <div style={{fontSize:"0.45rem",fontWeight:700,color:"#555",whiteSpace:"nowrap"}}>Knock the "T" off the can't</div>
        </a>
      </nav>

      {page==="home"&&(
        <>
          <div style={{padding:"48px 16px 44px",textAlign:"center",background:"linear-gradient(180deg,#f0f7ff,#fff)"}}>
            <div style={{display:"inline-block",background:"#e8f5e9",color:G,fontSize:"0.72rem",fontWeight:700,padding:"5px 14px",borderRadius:20,marginBottom:16}}>TOUCH GREEN · TAMIL NADU 2026</div>
            <h1 style={{fontWeight:900,fontSize:"clamp(1.7rem,6vw,3rem)",color:"#0f172a",marginBottom:14,lineHeight:1.15}}>
              Cut Your Energy Bill.<br/><span style={{background:grad,WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Go Green Today.</span>
            </h1>
            <p style={{fontSize:"0.95rem",color:"#64748b",maxWidth:400,margin:"0 auto 28px",lineHeight:1.75}}>
              TISPURE helps Tamil Nadu homes and businesses switch to clean energy — smarter bills, lower carbon, real numbers.
            </p>
            <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
              <button className="tis-btn cta-pulse" onClick={function(){setPage("chat");}}
                style={{background:grad,color:"#fff",border:"none",padding:"15px 32px",borderRadius:"50px",fontSize:"1rem",fontWeight:700,cursor:"pointer",minHeight:50}}>
                Get Started →
              </button>
              <Btn outline onClick={function(){setPage("about");}}>Learn More</Btn>
            </div>
            <div style={{marginTop:24}}>
              <div style={{fontSize:11,color:"#94a3b8",marginBottom:8}}>⚡ dev shortcuts</div>
              <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
                {/* Chennai: 4.9 hrs. 1200 units Tier2 → bill ~₹9,780. 5kW system, net ₹2.72L, annual saving ~₹58,560 → payback ~4.6 yrs */}
                <button className="press" onClick={function(){setUserData({name:"Demo",type:"Home",mobile:"9000000000",email:"demo@demo.com",city:"Chennai",bill:"15000",goal:"Reduce bill"});setPage("pricing");}}
                  style={{padding:"8px 16px",borderRadius:999,border:"1.5px dashed #86efac",background:"#f0fdf4",color:"#16a34a",fontSize:12,cursor:"pointer",minHeight:38,fontWeight:600}}>
                  🏠 ₹15,000 · Chennai
                </button>
                <button className="press" onClick={function(){setUserData({name:"Demo",type:"Home",mobile:"9000000000",email:"demo@demo.com",city:"Kanyakumari",bill:"7000",goal:"Reduce bill"});setPage("pricing");}}
                  style={{padding:"8px 16px",borderRadius:999,border:"1.5px dashed #86efac",background:"#f0fdf4",color:"#16a34a",fontSize:12,cursor:"pointer",minHeight:38,fontWeight:600}}>
                  🏠 ₹7,000 · Kanyakumari
                </button>
                <button className="press" onClick={function(){setUserData({name:"Demo",type:"Business",mobile:"9000000000",email:"demo@demo.com",city:"Coimbatore",bill:"20000",goal:"Reduce bill"});setPage("pricing");}}
                  style={{padding:"8px 16px",borderRadius:999,border:"1.5px dashed #93c5fd",background:"#eff6ff",color:"#2563eb",fontSize:12,cursor:"pointer",minHeight:38,fontWeight:600}}>
                  🏢 ₹20,000 · Coimbatore
                </button>
                <button className="press" onClick={function(){setUserData({name:"Demo",type:"Business",mobile:"9000000000",email:"demo@demo.com",city:"Trichy",bill:"30000",goal:"Reduce bill"});setPage("pricing");}}
                  style={{padding:"8px 16px",borderRadius:999,border:"1.5px dashed #93c5fd",background:"#eff6ff",color:"#2563eb",fontSize:12,cursor:"pointer",minHeight:38,fontWeight:600}}>
                  🏢 ₹30,000 · Trichy
                </button>
              </div>
            </div>
          </div>
          <div style={{padding:"44px 16px",maxWidth:760,margin:"0 auto"}}>
            <h2 style={{fontWeight:800,fontSize:"1.4rem",color:"#0f172a",textAlign:"center",marginBottom:6}}>What We Offer</h2>
            <p style={{color:"#94a3b8",fontSize:"0.88rem",textAlign:"center",marginBottom:28}}>End-to-end clean energy solutions</p>
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(150px,1fr))",gap:14}}>
              {SERVICES.map(function(s,idx){return <ServiceCard key={s.t} s={s} idx={idx}/>;}) }
            </div>
          </div>
          <div style={{background:"#f8fafc",padding:"44px 16px"}}>
            <h2 style={{fontWeight:800,fontSize:"1.3rem",color:"#0f172a",textAlign:"center",marginBottom:28}}>How It Works</h2>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,maxWidth:500,margin:"0 auto 28px"}}>
              {[["💬","Answer a few questions"],["📋","Choose your plan"],["🚀","Unlock your report"]].map(function(item,i){
                return <StepItem key={item[1]} ic={item[0]} tx={item[1]} idx={i}/>;
              })}
            </div>
            <div style={{textAlign:"center"}}><Btn onClick={function(){setPage("chat");}}>Get Started →</Btn></div>
          </div>
          <Footer/>
        </>
      )}

      {page==="chat"&&<ChatPage onDone={handleChatDone}/>}
      {page==="pricing"&&<PricingPage userData={userData} onSelect={handlePlanSelect}/>}
      {page==="report"&&(isHome
        ?<DomesticReport data={userData} plan={plan} onUpgrade={handleUpgrade}/>
        :<BusinessReport data={userData} plan={plan} onUpgrade={handleUpgrade}/>
      )}

      {page==="about"&&(
        <>
          <div style={{padding:"48px 16px 8px",textAlign:"center"}}>
            <h1 style={{fontWeight:900,fontSize:"clamp(1.6rem,5vw,2.4rem)",color:"#0f172a",marginBottom:10}}>About Us</h1>
            <p style={{fontSize:"0.95rem",color:"#94a3b8",maxWidth:400,margin:"0 auto",lineHeight:1.7}}>Focused on Tamil Nadu. Committed to a greener India.</p>
          </div>
          <div style={{maxWidth:600,margin:"24px auto 0",padding:"0 16px 48px"}}>
            <div style={{background:"#fff",borderRadius:16,padding:"28px 20px",boxShadow:"0 2px 16px rgba(0,0,0,0.06)",border:"1px solid #f1f5f9"}}>
              <Logo size={1.4}/>
              <p style={{fontSize:"0.95rem",color:"#334155",lineHeight:1.85,marginTop:20}}>
                TISPURE is the clean energy platform of <strong style={{color:"#0f172a"}}>Trust Infosys Incorporation</strong>, built specifically for Tamil Nadu. We help homes and businesses adopt smarter, greener energy — from AI-powered assessments to on-ground implementation and government subsidy support.
              </p>
            </div>
            <div style={{display:"flex",gap:10,justifyContent:"center",marginTop:24,flexWrap:"wrap"}}>
              <Btn onClick={function(){setPage("chat");}}>Get Started →</Btn>
              <Btn onClick={function(){setPage("contact");}} outline>Contact Us</Btn>
            </div>
          </div>
          <Footer/>
        </>
      )}

      {page==="contact"&&(
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"calc(100vh - 58px)",padding:"20px 16px"}}>
          <div style={{background:"#fff",borderRadius:24,padding:"28px 20px",boxShadow:"0 4px 20px rgba(0,0,0,0.06)",maxWidth:400,width:"100%"}}>
            <h2 style={{fontSize:"1.2rem",fontWeight:800,color:"#111",marginBottom:6}}>Get in Touch</h2>
            <p style={{color:"#888",fontSize:"0.85rem",marginBottom:20}}>We'll help you go green — fast.</p>
            {[["📞","Call Us","+91 73973 80066","tel:+917397380066"],["📧","Email","tispure@truinfosys.com","mailto:tispure@truinfosys.com"]].map(function(item){
              return (
                <a key={item[1]} href={item[3]} className="press" style={{display:"flex",alignItems:"center",gap:12,padding:14,borderRadius:14,background:"#f9f9f9",marginBottom:10,textDecoration:"none",border:"1px solid #eee"}}>
                  <span style={{fontSize:"1.2rem"}}>{item[0]}</span>
                  <div><div style={{fontSize:"0.68rem",color:"#999",marginBottom:2}}>{item[1]}</div><div style={{fontWeight:700,color:G,fontSize:"0.88rem"}}>{item[2]}</div></div>
                </a>
              );
            })}
            <div style={{marginTop:18,padding:14,background:"#f8fafc",borderRadius:14,textAlign:"center",border:"1px solid #eee"}}>
              <p style={{color:"#666",fontSize:"0.82rem",marginBottom:10}}>Start with an energy assessment</p>
              <Btn onClick={function(){setPage("chat");}} style={{padding:"10px 24px",fontSize:"0.85rem"}}>Get Started →</Btn>
            </div>
            <p style={{textAlign:"center",margin:"18px 0 0",fontSize:"0.78rem",color:"#94a3b8"}}>
              A product of{" "}
              <a href="https://www.truinfosys.com" target="_blank" rel="noopener noreferrer" style={{color:G,fontWeight:700,textDecoration:"none"}}>Trust Infosys Incorporation</a>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
