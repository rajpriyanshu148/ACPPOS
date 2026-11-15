"use strict";
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");

// ── Icons ──────────────────────────────────────────────────────────────────
const { FaDatabase, FaShieldAlt, FaRoute, FaChartBar, FaBrain,
        FaCogs, FaMapMarkerAlt, FaCheckCircle, FaExclamationTriangle,
        FaRocket, FaLightbulb, FaNetworkWired, FaServer,
        FaCity, FaSearch } = require("react-icons/fa");
const { MdSecurity, MdAnalytics, MdDashboard,
        MdOutlineLocationOn } = require("react-icons/md");
const { BiTargetLock } = require("react-icons/bi");

async function iconB64(IconComp, color = "#FFFFFF", size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComp, { color, size: String(size) })
  );
  const buf = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + buf.toString("base64");
}

// ── Palette ────────────────────────────────────────────────────────────────
const C = {
  navy:    "1F3A5F",   // primary dark
  blue:    "2C5F8A",   // mid blue
  steel:   "5B8FB9",   // steel blue (accent)
  ice:     "B8D4E8",   // light ice blue
  white:   "FFFFFF",
  offwhite:"F4F8FC",
  lightbg: "EEF4FB",
  text:    "1A2B3C",
  muted:   "6B8CAE",
  gold:    "D4A843",
  teal:    "0E7490",
  green:   "16A34A",
  red:     "DC2626",
  card:    "DBEAFE",
};

const shadow = () => ({ type:"outer", blur:5, offset:2, angle:135, color:"000000", opacity:0.12 });

// ── Master ─────────────────────────────────────────────────────────────────
async function buildPres() {
  const pres = new pptxgen();
  pres.layout  = "LAYOUT_WIDE";   // 13.3 × 7.5
  pres.author  = "Priyanshu Singh";
  pres.title   = "ACPPOS – AI-Driven Crime Prediction & Patrol Optimization System";
  pres.subject = "MCA Final Year Project Presentation";
  const W = 13.3, H = 7.5;

  // ── helper: footer ──────────────────────────────────────────────────────
  function addFooter(sl, num) {
    sl.addShape(pres.shapes.RECTANGLE, {
      x:0, y:H-0.32, w:W, h:0.32, fill:{color:C.navy}, line:{color:C.navy}
    });
    sl.addText(`ACPPOS  |  AI-Driven Crime Prediction & Patrol Optimization System  |  MCA – Lovely Professional University  |  Slide ${num}`, {
      x:0.15, y:H-0.30, w:W-0.3, h:0.28,
      fontSize:7.5, color:C.ice, fontFace:"Cambria", align:"center", valign:"middle"
    });
  }

  // ── helper: section header bar ──────────────────────────────────────────
  function addHeader(sl, title, sub="") {
    sl.addShape(pres.shapes.RECTANGLE, {
      x:0, y:0, w:W, h:1.05, fill:{color:C.navy}, line:{color:C.navy}
    });
    sl.addText(title, {
      x:0.35, y:0.08, w:W-0.7, h:0.58,
      fontSize:26, bold:true, color:C.white, fontFace:"Cambria", valign:"middle"
    });
    if (sub) sl.addText(sub, {
      x:0.35, y:0.65, w:W-0.7, h:0.32,
      fontSize:12, color:C.ice, fontFace:"Cambria", italic:true, valign:"top"
    });
  }

  // ── helper: content card ────────────────────────────────────────────────
  function card(sl, x, y, w, h, opts={}) {
    const {bg=C.white,radius=false}=opts;
    sl.addShape(radius?pres.shapes.ROUNDED_RECTANGLE:pres.shapes.RECTANGLE, {
      x,y,w,h, fill:{color:bg}, line:{color:C.ice,width:1},
      shadow:shadow(), ...(radius?{rectRadius:0.08}:{})
    });
  }

  // ── helper: accent left strip ───────────────────────────────────────────
  function accentCard(sl, x, y, w, h, accentColor=C.steel) {
    sl.addShape(pres.shapes.RECTANGLE, {x,y,w,h, fill:{color:C.white}, line:{color:C.ice,width:1}, shadow:shadow()});
    sl.addShape(pres.shapes.RECTANGLE, {x,y, w:0.07,h, fill:{color:accentColor}, line:{color:accentColor}});
  }

  // ── helper: step box ────────────────────────────────────────────────────
  function stepBox(sl, x, y, label, sub, color=C.steel) {
    sl.addShape(pres.shapes.RECTANGLE, {x,y,w:2.4,h:0.82, fill:{color:color}, line:{color:color}, shadow:shadow()});
    sl.addText(label, {x:x+0.05,y:y+0.05,w:2.3,h:0.42, fontSize:12,bold:true,color:C.white,fontFace:"Cambria",valign:"middle"});
    if(sub) sl.addText(sub, {x:x+0.05,y:y+0.44,w:2.3,h:0.3, fontSize:8.5,color:C.ice,fontFace:"Cambria",valign:"top"});
  }

  // ── helper: arrow ───────────────────────────────────────────────────────
  function arrowR(sl, x, y) {
    sl.addShape(pres.shapes.LINE,{x,y:y+0.41, w:0.22,h:0, line:{color:C.steel,width:2.5}});
    sl.addText("▶", {x:x+0.18,y:y+0.25,w:0.18,h:0.33, fontSize:10,color:C.steel,fontFace:"Cambria"});
  }
  function arrowD(sl, x, y) {
    sl.addShape(pres.shapes.LINE,{x:x+1.2,y, w:0,h:0.22, line:{color:C.steel,width:2.5}});
    sl.addText("▼", {x:x+1.05,y:y+0.15,w:0.3,h:0.22, fontSize:10,color:C.steel,fontFace:"Cambria"});
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 1 — COVER
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.navy};
    // Decorative circles
    sl.addShape(pres.shapes.OVAL,{x:-1.2,y:-1.2,w:4.5,h:4.5, fill:{color:C.blue,transparency:70}, line:{color:C.blue,transparency:70}});
    sl.addShape(pres.shapes.OVAL,{x:10.5,y:4.5,w:4,h:4, fill:{color:C.steel,transparency:75}, line:{color:C.steel,transparency:75}});
    sl.addShape(pres.shapes.OVAL,{x:9,y:-0.5,w:2.5,h:2.5, fill:{color:C.steel,transparency:80}, line:{color:C.steel,transparency:80}});
    // Tagline bar
    sl.addShape(pres.shapes.RECTANGLE,{x:0,y:0,w:W,h:0.42, fill:{color:C.steel,transparency:20}, line:{color:C.steel,transparency:20}});
    sl.addText("MCA Final Year Project  |  AI & Machine Learning  |  Lovely Professional University", {
      x:0.3,y:0.05,w:W-0.6,h:0.32, fontSize:9.5,color:C.ice,fontFace:"Cambria",align:"center"
    });
    // Main title
    sl.addText("ACPPOS", {
      x:0.6,y:1.05,w:12,h:1.1,
      fontSize:60,bold:true,color:C.white,fontFace:"Cambria",charSpacing:6
    });
    sl.addText("AI-Driven Crime Prediction &\nPatrol Optimization System", {
      x:0.6,y:2.1,w:9,h:1.1,
      fontSize:24,bold:false,color:C.ice,fontFace:"Cambria",lineSpacingMultiple:1.25
    });
    // Divider
    sl.addShape(pres.shapes.RECTANGLE,{x:0.6,y:3.18,w:4.5,h:0.04, fill:{color:C.gold}, line:{color:C.gold}});
    // Details table
    const details = [
      ["Student","Priyanshu Singh"],
      ["Programme","MCA (AI & ML) — Session 2025–2027"],
      ["Department","School of Computer Science & Engineering"],
      ["University","Lovely Professional University, Phagwara"],
    ];
    details.forEach(([lbl,val],i)=>{
      sl.addText(lbl+":", {x:0.6,y:3.38+i*0.42,w:2.2,h:0.36, fontSize:11,bold:true,color:C.ice,fontFace:"Cambria",valign:"middle"});
      sl.addText(val, {x:2.82,y:3.38+i*0.42,w:7,h:0.36, fontSize:11,color:C.white,fontFace:"Cambria",valign:"middle"});
    });
    // Domain badges
    const badges = ["Predictive Policing","Machine Learning","Geospatial AI","React Dashboard"];
    badges.forEach((b,i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:0.6+i*2.55,y:5.9,w:2.3,h:0.38, fill:{color:C.steel,transparency:30}, line:{color:C.steel,transparency:30}});
      sl.addText(b,{x:0.6+i*2.55,y:5.9,w:2.3,h:0.38, fontSize:9.5,bold:true,color:C.white,fontFace:"Cambria",align:"center",valign:"middle"});
    });
    addFooter(sl,1);

    sl.addNotes(`VIVA NOTES — Slide 1: Cover Page
Introduce yourself clearly: "Good morning/afternoon, I am Priyanshu Singh, pursuing MCA with specialization in AI & Machine Learning at Lovely Professional University. My final year project is titled ACPPOS — AI-Driven Crime Prediction and Patrol Optimization System."
Briefly explain the domain: "This project lies at the intersection of machine learning, geospatial intelligence, and public safety — specifically, using AI to enable proactive policing in Indian cities."
If asked about team: "This is an individual/team project developed as part of the MCA curriculum."
Keep this slide brief — it is just your introduction.`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 2 — INTRODUCTION
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Introduction","Setting the Context — Predictive Policing & AI in Public Safety");

    // Left column — text cards
    const items = [
      {t:"Reactive Policing Crisis", d:"Traditional police respond after crimes occur — offering no preventive capability. India's police-to-population ratio is 1:709 vs UN norm of 1:450.", col:C.navy},
      {t:"NCRB Data Unutilized", d:"India's National Crime Records Bureau publishes 14+ volumes annually. This rich data is never analyzed computationally for predictive insights.", col:C.blue},
      {t:"AI as the Solution", d:"Machine Learning can identify spatial-temporal crime patterns, predict high-risk zones, and recommend optimal patrol routes — shifting policing to proactive.", col:C.steel},
    ];
    items.forEach(({t,d,col},i)=>{
      accentCard(sl, 0.35, 1.22+i*1.38, 6.0, 1.22, col);
      sl.addText(t, {x:0.55,y:1.28+i*1.38,w:5.7,h:0.36, fontSize:13.5,bold:true,color:col,fontFace:"Cambria",valign:"middle"});
      sl.addText(d, {x:0.55,y:1.62+i*1.38,w:5.7,h:0.72, fontSize:10.5,color:C.text,fontFace:"Cambria",valign:"top"});
    });

    // Right column — key stats
    sl.addShape(pres.shapes.RECTANGLE,{x:6.65,y:1.22,w:6.3,h:4.0, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("Key Facts", {x:6.65,y:1.22,w:6.3,h:0.45, fontSize:14,bold:true,color:C.white,fontFace:"Cambria",align:"center",valign:"middle"});
    const facts=[
      ["35.2 Lakh","IPC Crimes in India (NCRB 2022)"],
      ["1 : 709","Police-to-Population Ratio (India)"],
      ["1 : 450","UN Recommended Norm"],
      ["8–20%","Crime Reduction via Predictive Policing\n(Mohler et al., 2015 — LAPD Trial)"],
    ];
    facts.forEach(([big,lbl],i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:6.85,y:1.7+i*0.9,w:5.9,h:0.8, fill:{color:C.blue}, line:{color:C.blue}});
      sl.addText(big, {x:6.85,y:1.7+i*0.9,w:2.0,h:0.8, fontSize:20,bold:true,color:C.gold,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(lbl, {x:8.9,y:1.7+i*0.9,w:3.85,h:0.8, fontSize:10,color:C.ice,fontFace:"Cambria",valign:"middle"});
    });
    addFooter(sl,2);

    sl.addNotes(`VIVA NOTES — Slide 2: Introduction
Key points to articulate:
1. Traditional policing is reactive: "Police in India respond to crimes after they happen. There is no mechanism to predict where the next crime will occur."
2. NCRB data wastage: "NCRB publishes 14 volumes of crime data annually — district-level, city-level, crime-type-wise — but it sits in PDFs, never analyzed computationally."
3. Justify AI: "Research by Mohler et al. (2015) in Los Angeles demonstrated 8–20% crime reduction using predictive patrol algorithms. We apply similar principles to the Indian context."
4. Police-to-population: "With only 709 citizens per officer — well below the UN norm of 450 — smart AI routing is not optional. It's necessary to do more with fewer officers."
If asked: "What is predictive policing?" — Answer: "Using historical crime data, spatial clustering, and ML models to predict where crimes are likely to occur during a patrol shift, then optimizing officer deployment accordingly."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 3 — PROBLEM STATEMENT
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Problem Statement","Five Critical Failures of Traditional Policing");

    const probs = [
      {icon:"⚠",t:"Reactive Model",     d:"Crimes responded to after occurrence — no anticipatory deployment"},
      {icon:"📋",t:"NCRB Underutilized",d:"14 PDF volumes/year never converted to operational intelligence"},
      {icon:"🗺",t:"Static Patrol Beats",d:"Fixed routes regardless of dynamic risk — inefficient allocation"},
      {icon:"🔍",t:"No Predictive Layer",d:"Zero mechanism to forecast high-risk zones for the next shift"},
      {icon:"👤",t:"Manual Hotspots",   d:"Experiential bias — human memory cannot process thousands of records"},
    ];
    // Left column — 3 problems
    probs.slice(0,3).forEach(({icon,t,d},i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:0.35,y:1.2+i*1.3,w:5.9,h:1.16, fill:{color:C.white}, line:{color:C.ice,width:1}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x:0.35,y:1.2+i*1.3,w:0.07,h:1.16, fill:{color:C.red}, line:{color:C.red}});
      sl.addText(icon+" "+t, {x:0.55,y:1.24+i*1.3,w:5.5,h:0.38, fontSize:13.5,bold:true,color:C.navy,fontFace:"Cambria",valign:"middle"});
      sl.addText(d, {x:0.55,y:1.60+i*1.3,w:5.5,h:0.66, fontSize:10.5,color:C.text,fontFace:"Cambria",valign:"top"});
    });
    // Right column — 2 problems + outcome
    probs.slice(3,5).forEach(({icon,t,d},i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:6.55,y:1.2+i*1.3,w:6.4,h:1.16, fill:{color:C.white}, line:{color:C.ice,width:1}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x:6.55,y:1.2+i*1.3,w:0.07,h:1.16, fill:{color:C.red}, line:{color:C.red}});
      sl.addText(icon+" "+t, {x:6.75,y:1.24+i*1.3,w:6,h:0.38, fontSize:13.5,bold:true,color:C.navy,fontFace:"Cambria",valign:"middle"});
      sl.addText(d, {x:6.75,y:1.60+i*1.3,w:6,h:0.66, fontSize:10.5,color:C.text,fontFace:"Cambria",valign:"top"});
    });
    // Outcome summary banner
    sl.addShape(pres.shapes.RECTANGLE,{x:6.55,y:3.8,w:6.4,h:1.35, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("Combined Consequence", {x:6.55,y:3.8,w:6.4,h:0.38, fontSize:12,bold:true,color:C.gold,fontFace:"Cambria",align:"center",valign:"middle"});
    sl.addText("Police resources misallocated → High-risk zones unpatrolled → Preventable crimes occur → Public trust erodes", {
      x:6.65,y:4.16,w:6.2,h:0.88, fontSize:10,color:C.ice,fontFace:"Cambria",valign:"middle",align:"center"
    });
    addFooter(sl,3);

    sl.addNotes(`VIVA NOTES — Slide 3: Problem Statement
1. Reactive model: "When a crime occurs, police arrive AFTER it has happened — typically 10–15 minutes later in Indian metros. The damage is already done."
2. NCRB wastage: "NCRB 2022 has 648 pages of crime statistics. Not one Indian police station uses this computationally. That is the gap ACPPOS fills."
3. Static patrol: "An officer in Mumbai might patrol the same beat at 2 PM daily — even if crime data shows that area is only risky at 11 PM on Fridays."
4. No prediction: "There is no system in Indian policing that tells an officer: Zone A has a 0.87 probability of severe crime in the next 4 hours. ACPPOS provides this."
5. Manual hotspots: "Senior officers identify hotspots based on memory — cognitive science shows human recall is biased by recency and salience, not statistical frequency."
If asked "Is this a solved problem elsewhere?" — "Yes, partially. Los Angeles uses PredPol, Chicago uses ShotSpotter. But no equivalent system exists for Indian cities using NCRB data."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 4 — OBJECTIVES
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Project Objectives","Ten Specific Technical and Operational Goals");

    const objs = [
      {n:"01",t:"Data Harmonization",   d:"Unify Chicago, LA, NCRB India into one schema"},
      {n:"02",t:"Feature Engineering",  d:"Cyclical encoding, spatial grids, MinMax scaling"},
      {n:"03",t:"ML Model Training",    d:"Compare RF vs XGBoost; deploy best F1 scorer"},
      {n:"04",t:"Hotspot Detection",    d:"DBSCAN with Haversine metric on GPS clusters"},
      {n:"05",t:"Risk Score Formula",   d:"Risk = 0.5×Pred + 0.3×Density + 0.2×Time"},
      {n:"06",t:"Patrol Optimization",  d:"A* on real OpenStreetMap road network"},
      {n:"07",t:"FastAPI Backend",      d:"9 REST endpoints serving JSON to dashboard"},
      {n:"08",t:"React Dashboard",      d:"6-tab interactive command center + Leaflet map"},
      {n:"09",t:"Indian Deployment",    d:"Transfer model applied to 15 Indian cities"},
      {n:"10",t:"Academic Validation",  d:"87.6% accuracy, F1=0.866, AUC=0.934"},
    ];
    // 2×5 grid
    objs.forEach(({n,t,d},i)=>{
      const col = i<5 ? 0 : 1;
      const row = i%5;
      const x = 0.35 + col*6.55;
      const y = 1.22 + row*1.06;
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:6.1,h:0.94, fill:{color:C.white}, line:{color:C.ice,width:1}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:0.52,h:0.94, fill:{color:C.navy}, line:{color:C.navy}});
      sl.addText(n, {x,y,w:0.52,h:0.94, fontSize:13,bold:true,color:C.gold,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(t, {x:x+0.62,y:y+0.04,w:5.3,h:0.38, fontSize:12,bold:true,color:C.navy,fontFace:"Cambria",valign:"middle"});
      sl.addText(d, {x:x+0.62,y:y+0.42,w:5.3,h:0.44, fontSize:9.5,color:C.muted,fontFace:"Cambria",valign:"top"});
    });
    addFooter(sl,4);

    sl.addNotes(`VIVA NOTES — Slide 4: Project Objectives
When presenting objectives, group them logically:
- Data objectives (01-02): "Before any ML can happen, we need clean, consistent data. Three datasets with completely different schemas had to be unified."
- Model objectives (03-05): "The core intelligence — XGBoost for prediction, DBSCAN for clustering, and the Risk Score formula that combines both into a single actionable metric."
- Deployment objectives (06-08): "The intelligence is useless without delivery mechanisms — A* for routing, FastAPI for serving, React for visualization."
- Validation objectives (09-10): "Academic rigor — we tested on a held-out 20% test set and achieved 87.6% accuracy."

If asked "Why 10 objectives?" — "Each represents a distinct technical milestone with a verifiable deliverable — from data pipeline to deployed dashboard."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 5 — EXISTING vs PROPOSED
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Existing System vs. Proposed System (ACPPOS)","Paradigm Shift: Reactive → Proactive Data-Driven Policing");

    const rows = [
      ["Feature","Traditional System","ACPPOS — Proposed System"],
      ["Crime Prediction","❌ None — purely reactive","✅ XGBoost — 87.6% accuracy"],
      ["Hotspot Identification","Manual — officer intuition","✅ DBSCAN spatial clustering (GPS)"],
      ["Patrol Routing","Fixed static beats","✅ A* on real OpenStreetMap network"],
      ["Data Utilization","NCRB PDFs — never analyzed","✅ Computational ML pipeline"],
      ["Decision Support","None","✅ Risk Score + Dashboard alerts"],
      ["Response Time","10–15 min (reactive)","✅ Proactive deployment before crime"],
      ["Scalability","City-specific, manual","✅ Cross-city transferable model"],
      ["Technology","Manual registers / spreadsheets","✅ FastAPI + React + Leaflet"],
    ];
    const colW=[3.5,4.2,5.2];
    const tblData = rows.map((r,ri)=>r.map((cell,ci)=>({
      text:cell,
      options:{
        bold:ri===0||ci===0,
        fontSize:ri===0?11.5:10.5,
        color:ri===0?C.white : ci===1?C.red : ci===2?C.green : C.navy,
        fill:{color:ri===0?C.navy : ri%2===0?C.offwhite:C.white},
        align:ci===0?"left":"center",
        valign:"middle"
      }
    })));
    sl.addTable(tblData, {x:0.35,y:1.2,w:12.6,h:5.55, rowH:0.54, colW, border:{pt:0.5,color:C.ice}, fontFace:"Cambria"});
    addFooter(sl,5);

    sl.addNotes(`VIVA NOTES — Slide 5: Existing vs Proposed System
This is a high-impact slide. Walk through each row briefly:
1. Prediction: "Traditional policing has zero prediction capability. ACPPOS provides probability scores per grid cell with 87.6% accuracy."
2. Hotspots: "Manual hotspot identification suffers from cognitive bias. DBSCAN identifies clusters mathematically using GPS coordinates and Haversine distance."
3. Routing: "Officers follow the same beat for months. ACPPOS generates a fresh A* optimal route every shift, prioritizing critical zones first."
4. Data: "NCRB data has never been used computationally by any Indian police force. ACPPOS is the first system to do so."
5. Response: "The key shift is from reactive (arrive after crime) to proactive (be present before crime occurs)."

If asked: "Is this better than what LA or Chicago uses?" — "We use similar ML principles to PredPol but apply them to Indian NCRB data with an adaptive threshold mechanism specific to the Indian probability distribution."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 6 — SYSTEM ARCHITECTURE
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"System Architecture","End-to-End AI Pipeline — 6 Layers from Raw Data to Dashboard");

    // Draw pipeline vertically — 2 columns of flow
    const leftSteps=[
      {lbl:"Chicago Crime Dataset",sub:"7.9M records, 2001–2023",col:C.blue},
      {lbl:"LA Crime Dataset",sub:"2.8M records, 2010–2024",col:C.blue},
      {lbl:"NCRB India Dataset",sub:"15 Indian cities (synthetic)",col:C.blue},
      {lbl:"Data Harmonization",sub:"Unified 9-column schema",col:C.navy},
      {lbl:"Preprocessing",sub:"IQR, Encoding, MinMax, SMOTE",col:C.navy},
      {lbl:"Feature Engineering",sub:"Cyclical encode, spatial grids",col:C.navy},
    ];
    const rightSteps=[
      {lbl:"XGBoost Classifier",sub:"87.6% accuracy, F1=0.866",col:C.teal},
      {lbl:"DBSCAN Clustering",sub:"eps=500m, Haversine metric",col:C.teal},
      {lbl:"Risk Score Engine",sub:"0.5P + 0.3D + 0.2T → category",col:C.teal},
      {lbl:"A* Patrol Router",sub:"OSMnx real street network",col:C.steel},
      {lbl:"FastAPI Backend",sub:"9 REST endpoints + Pydantic",col:C.steel},
      {lbl:"React Dashboard",sub:"Leaflet + Recharts + 6 tabs",col:C.steel},
    ];

    leftSteps.forEach(({lbl,sub,col},i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:0.3,y:1.15+i*0.85,w:3.5,h:0.72, fill:{color:col}, line:{color:col}, shadow:shadow()});
      sl.addText(lbl, {x:0.35,y:1.16+i*0.85,w:3.4,h:0.34, fontSize:10.5,bold:true,color:C.white,fontFace:"Cambria",valign:"middle"});
      sl.addText(sub, {x:0.35,y:1.5+i*0.85,w:3.4,h:0.3, fontSize:8.5,color:C.ice,fontFace:"Cambria",valign:"top"});
      if(i<5){
        sl.addShape(pres.shapes.LINE,{x:2.05,y:1.87+i*0.85,w:0,h:0.13, line:{color:col,width:2}});
        sl.addText("▼",{x:1.92,y:1.97+i*0.85,w:0.26,h:0.18, fontSize:9,color:col,fontFace:"Cambria"});
      }
    });

    // Arrow connecting left to right
    sl.addShape(pres.shapes.LINE,{x:3.8,y:3.2,w:2.1,h:0, line:{color:C.gold,width:3}});
    sl.addText("▶",{x:5.8,y:3.07,w:0.3,h:0.26, fontSize:12,color:C.gold,fontFace:"Cambria"});
    sl.addText("ML Pipeline",{x:4.0,y:3.32,w:1.8,h:0.22, fontSize:8,color:C.gold,fontFace:"Cambria",align:"center"});

    rightSteps.forEach(({lbl,sub,col},i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:6.3,y:1.15+i*0.85,w:3.5,h:0.72, fill:{color:col}, line:{color:col}, shadow:shadow()});
      sl.addText(lbl, {x:6.35,y:1.16+i*0.85,w:3.4,h:0.34, fontSize:10.5,bold:true,color:C.white,fontFace:"Cambria",valign:"middle"});
      sl.addText(sub, {x:6.35,y:1.5+i*0.85,w:3.4,h:0.3, fontSize:8.5,color:C.ice,fontFace:"Cambria",valign:"top"});
      if(i<5){
        sl.addShape(pres.shapes.LINE,{x:8.05,y:1.87+i*0.85,w:0,h:0.13, line:{color:col,width:2}});
        sl.addText("▼",{x:7.92,y:1.97+i*0.85,w:0.26,h:0.18, fontSize:9,color:col,fontFace:"Cambria"});
      }
    });

    // Layer labels
    const layers=[
      {lbl:"DATA LAYER",y:1.18,col:C.blue},
      {lbl:"ML LAYER",y:2.88,col:C.teal},
      {lbl:"APP LAYER",y:4.58,col:C.steel},
    ];
    layers.forEach(({lbl,y,col},i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:9.95,y,w:3.0,h:1.53, fill:{color:col,transparency:15}, line:{color:col,transparency:30}});
      sl.addText(lbl,{x:9.95,y,w:3.0,h:1.53, fontSize:16,bold:true,color:C.white,fontFace:"Cambria",align:"center",valign:"middle",charSpacing:2});
    });

    addFooter(sl,6);

    sl.addNotes(`VIVA NOTES — Slide 6: System Architecture
This is one of the most important slides. Be ready to walk through it in 2–3 minutes.
Left column (Data + Preprocessing Layer):
"We start with three raw datasets — Chicago (7.9M records, 1.75 GB), LA (2.8M records, 358 MB), and a synthetic Indian dataset for 15 cities. All three are harmonized into a single 9-column schema by Script 1."
"Script 2 then preprocesses: IQR outlier removal, cyclical time encoding, spatial grid discretization, label encoding, MinMax normalization, and SMOTE balancing."
Right column (ML + Application Layer):
"The preprocessed data trains the XGBoost model in Script 3. Script 4 applies it to live grid cells and runs DBSCAN for hotspot detection. Script 5 runs A* on the OpenStreetMap street network."
"All outputs are loaded by the FastAPI backend at startup and served as JSON to the React dashboard."

If asked "Why not a single integrated database?" — "This is an academic project using batch-processed CSV files. In production, we would use PostgreSQL with PostGIS for geospatial queries."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 7 — DATASET OVERVIEW
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Dataset Overview","Three Multi-Source Crime Datasets Harmonized into One Schema");

    // 3 dataset cards
    const datasets=[
      {title:"Chicago Crime Dataset",src:"data.cityofchicago.org",records:"7.9 Million",size:"1.75 GB",years:"2001–2023",use:"Primary Training Corpus",cols:["Date/Time","Primary Crime Type","Location Description","Latitude / Longitude","Police District","Arrest / Domestic flags"],col:C.navy},
      {title:"LA Crime Dataset (LAPD)",src:"data.lacity.org",records:"2.8 Million",size:"358 MB",years:"2010–2024",use:"Transfer Model for India",cols:["Date/Time","Crime Code Description","LAT / LON (dual format)","Area Name","Victim Demographics","Crime Code"],col:C.steel},
      {title:"NCRB India Dataset",src:"Generated from NCRB Reports 2020–2024",records:"~17,000+",size:"17.67 MB",years:"2020–2024",use:"Indian City Deployment",cols:["15 Major Indian Cities","District / State","Crime Type (IPC)","Latitude / Longitude","Police Station","Year / Month"],col:C.blue},
    ];
    datasets.forEach(({title,src,records,size,years,use,cols,col},i)=>{
      const x=0.3+i*4.35;
      sl.addShape(pres.shapes.RECTANGLE,{x,y:1.18,w:4.1,h:5.52, fill:{color:C.white}, line:{color:col,width:1.5}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x,y:1.18,w:4.1,h:0.55, fill:{color:col}, line:{color:col}});
      sl.addText(title, {x:x+0.1,y:1.18,w:3.9,h:0.55, fontSize:11.5,bold:true,color:C.white,fontFace:"Cambria",valign:"middle",align:"center"});
      const stats=[["Records",records],["Size",size],["Years",years],["Role",use]];
      stats.forEach(([lbl,val],j)=>{
        sl.addShape(pres.shapes.RECTANGLE,{x:x+0.12,y:1.82+j*0.52,w:3.86,h:0.44, fill:{color:j%2===0?C.lightbg:C.white}, line:{color:C.ice,width:0.5}});
        sl.addText(lbl+":", {x:x+0.18,y:1.82+j*0.52,w:1.1,h:0.44, fontSize:9.5,bold:true,color:col,fontFace:"Cambria",valign:"middle"});
        sl.addText(val, {x:x+1.28,y:1.82+j*0.52,w:2.6,h:0.44, fontSize:9.5,color:C.text,fontFace:"Cambria",valign:"middle"});
      });
      sl.addText("Key Columns Used:", {x:x+0.12,y:3.93,w:3.86,h:0.3, fontSize:9.5,bold:true,color:col,fontFace:"Cambria",valign:"middle"});
      cols.forEach((c,j)=>{
        sl.addText([{text:"• ",options:{bold:true,color:col}},{text:c,options:{color:C.text}}],
          {x:x+0.12,y:4.2+j*0.36,w:3.86,h:0.34, fontSize:9,fontFace:"Cambria",valign:"middle"});
      });
      sl.addShape(pres.shapes.RECTANGLE,{x,y:6.32,w:4.1,h:0.38, fill:{color:col,transparency:15}, line:{color:col,transparency:30}});
      sl.addText("Source: "+src, {x,y:6.32,w:4.1,h:0.38, fontSize:8,color:C.white,fontFace:"Cambria",align:"center",valign:"middle"});
    });

    addFooter(sl,7);

    sl.addNotes(`VIVA NOTES — Slide 7: Dataset Overview
Chicago dataset:
"Chicago is the gold standard for crime ML datasets — 7.9 million labeled records with GPS coordinates, timestamps, and 34 crime categories. We sampled 100,000 records for the ML pipeline to keep SMOTE memory feasible."
LA dataset:
"LA presented unique engineering challenges: coordinates were sometimes embedded in a composite Location string as '(34.05, -118.24)' requiring custom parsing. Columns also had hidden whitespace requiring .str.strip() normalization."
NCRB India:
"Individual FIR-level records are not publicly released by NCRB. We generated a synthetic dataset preserving the aggregate distributions from NCRB 2020–2024 reports — covering 15 cities, IPC crime categories, and temporal patterns."

If asked: "Why not use Kaggle datasets?" — "Chicago and LA are official government open-data portal datasets — highest credibility. NCRB is the official Indian government crime statistics bureau — academic gold standard for Indian crime research."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 8 — DATA PREPROCESSING
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Data Preprocessing Pipeline","Raw → Cleaned → Encoded → Balanced — Script 2");

    // Flow pipeline
    const steps=[
      {n:"01",t:"Sampling",d:"100,000 records\nfrom Chicago CSV",col:C.blue},
      {n:"02",t:"IQR Outlier\nRemoval",d:"3×IQR fence on\nlat/lon coordinates",col:C.navy},
      {n:"03",t:"Missing Value\nTreatment",d:"Drop null GPS/time;\nFill location → 'UNKNOWN'",col:C.steel},
      {n:"04",t:"Label Encoding",d:"location_description\n80+ values → integer",col:C.teal},
      {n:"05",t:"MinMax\nScaling",d:"All features scaled\nto [0, 1] range",col:C.blue},
      {n:"06",t:"SMOTE\nBalancing",d:"23% severe → 50%\nSynthetic oversampling",col:C.navy},
    ];
    steps.forEach(({n,t,d,col},i)=>{
      const x=0.35+i*2.18;
      sl.addShape(pres.shapes.RECTANGLE,{x,y:1.2,w:2.0,h:0.45, fill:{color:col}, line:{color:col}});
      sl.addText(n,{x,y:1.2,w:0.5,h:0.45, fontSize:13,bold:true,color:C.gold,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(t,{x:x+0.52,y:1.2,w:1.44,h:0.45, fontSize:9.5,bold:true,color:C.white,fontFace:"Cambria",valign:"middle"});
      sl.addShape(pres.shapes.RECTANGLE,{x,y:1.65,w:2.0,h:1.9, fill:{color:C.white}, line:{color:col,width:1}, shadow:shadow()});
      sl.addText(d,{x:x+0.1,y:1.7,w:1.85,h:1.8, fontSize:9.5,color:C.text,fontFace:"Cambria",valign:"middle"});
      if(i<5) sl.addText("→",{x:x+2.02,y:1.55,w:0.18,h:0.44, fontSize:18,bold:true,color:col,fontFace:"Cambria",align:"center",valign:"middle"});
    });

    // IQR formula card
    sl.addShape(pres.shapes.RECTANGLE,{x:0.35,y:3.7,w:5.8,h:2.58, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("IQR Outlier Removal — Formula", {x:0.45,y:3.7,w:5.6,h:0.4, fontSize:12,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText("Q1 = 25th percentile of latitude;  Q3 = 75th percentile\nIQR = Q3 − Q1\nLower fence = Q1 − 3 × IQR  |  Upper fence = Q3 + 3 × IQR\nKeep: Lower ≤ latitude ≤ Upper\n→ Why 3×IQR? Standard 1.5× removes valid edge-city records", {
      x:0.45,y:4.12,w:5.6,h:2.0, fontSize:10,color:C.ice,fontFace:"Cambria",valign:"top"
    });

    // SMOTE formula card
    sl.addShape(pres.shapes.RECTANGLE,{x:6.55,y:3.7,w:6.4,h:2.58, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("SMOTE — Synthetic Minority Over-sampling Technique", {x:6.65,y:3.7,w:6.2,h:0.4, fontSize:12,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText("Problem: Severe crimes = 23% of dataset\n→ Naive model predicts non-severe always → 77% accuracy (useless)\n\nSolution: For each minority sample, find K=5 nearest neighbors;\nSynthesize: x_new = x + λ × (neighbor − x), λ ∈ [0,1]\n\nResult: 50% / 50% balanced — enables meaningful F1 optimization", {
      x:6.65,y:4.12,w:6.2,h:2.0, fontSize:10,color:C.ice,fontFace:"Cambria",valign:"top"
    });

    addFooter(sl,8);

    sl.addNotes(`VIVA NOTES — Slide 8: Data Preprocessing
Walk through each step:
1. Sampling: "100,000 records from 7.9 million — sufficient for robust training. More would crash during SMOTE (memory limitation)."
2. IQR: "We use 3×IQR fence — more conservative than standard 1.5×IQR — to only remove genuine errors like latitude=0.0 (Gulf of Guinea) while keeping all legitimate edge-city records."
3. Missing values: "GPS null → must drop, can't geolocate. Timestamp null → must drop, can't extract time features. Location description null → fill with 'UNKNOWN' to preserve the record."
4. Label Encoding: "location_description has 80+ categories. One-Hot would create 80+ binary columns — curse of dimensionality. XGBoost handles label-encoded integers correctly through tree splits."
5. MinMax: "Without normalization, grid_lat=41.8 (large magnitude) would dominate hour_sin=0.8 in gradient computations — distorting model learning."
6. SMOTE: "This is critical. Without SMOTE, a model that always predicts 'non-severe' gets 77% accuracy — but zero recall on actual severe crimes. SMOTE fixes the class imbalance."

Key formula to remember if asked: SMOTE synthetic: x_new = x_i + λ × (x_k - x_i) where x_k is a randomly selected K-nearest neighbor.`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 9 — FEATURE ENGINEERING
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Feature Engineering","8 Input Features Designed for Spatiotemporal Crime Prediction");

    // Feature table
    const feats=[
      ["hour_sin","sin(2π × hour / 24)","Float [−1,1]","Cyclical — midnight adjacency preserved"],
      ["hour_cos","cos(2π × hour / 24)","Float [−1,1]","Hour 23 ≈ Hour 0 in feature space"],
      ["day_sin","sin(2π × day / 7)","Float [−1,1]","Cyclical day of week encoding"],
      ["day_cos","cos(2π × day / 7)","Float [−1,1]","Monday ↔ Sunday treated as neighbors"],
      ["month","1 – 12","Integer","Seasonal crime patterns"],
      ["grid_lat","lat.round(3)","Float","~111m spatial grid cell"],
      ["grid_lon","lon.round(3)","Float","~111m spatial grid cell"],
      ["location_encoded","LabelEncoder(location_desc)","Integer","80+ location types → integer"],
    ];
    const header=[{text:"Feature",options:{bold:true,fill:{color:C.navy},color:C.white,fontSize:10.5}},
      {text:"Formula / Source",options:{bold:true,fill:{color:C.navy},color:C.white,fontSize:10.5}},
      {text:"Type",options:{bold:true,fill:{color:C.navy},color:C.white,fontSize:10.5}},
      {text:"Purpose / Rationale",options:{bold:true,fill:{color:C.navy},color:C.white,fontSize:10.5}}];
    const tblRows=[header,...feats.map((r,i)=>r.map((c,ci)=>({
      text:c,
      options:{fontSize:9.5,fill:{color:i%2===0?C.lightbg:C.white},color:ci===0?C.navy:C.text,bold:ci===0,align:ci===0?"center":"left",valign:"middle",fontFace:"Cambria"}
    })))];
    sl.addTable(tblRows,{x:0.35,y:1.18,w:12.6,h:3.42, rowH:0.4, colW:[1.8,2.8,1.5,6.5], border:{pt:0.5,color:C.ice}, fontFace:"Cambria"});

    // Cyclical explanation
    sl.addShape(pres.shapes.RECTANGLE,{x:0.35,y:4.75,w:7.8,h:1.98, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("Why Cyclical Encoding?", {x:0.45,y:4.75,w:7.6,h:0.4, fontSize:13,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText("Standard encoding: hour=23 and hour=0 are 23 units apart — model treats them as distant.\nCyclical encoding: hour=23 → (sin=−0.26, cos=0.97)  |  hour=0 → (sin=0.0, cos=1.0)\nEuclidean distance between them = √((−0.26−0)² + (0.97−1.0)²) ≈ 0.26 → Very close! ✅\n→ Correct temporal relationship preserved for the model", {
      x:0.45,y:5.17,w:7.6,h:1.46, fontSize:9.5,color:C.ice,fontFace:"Cambria",valign:"top"
    });

    // Spatial grid card
    sl.addShape(pres.shapes.RECTANGLE,{x:8.45,y:4.75,w:4.5,h:1.98, fill:{color:C.blue}, line:{color:C.blue}, shadow:shadow()});
    sl.addText("Spatial Grid Discretization", {x:8.55,y:4.75,w:4.3,h:0.4, fontSize:12,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText("lat.round(3) → 3 decimal places\n0.001° latitude ≈ 111 meters\n→ Creates ~111m × 111m city blocks\n→ Reduces infinite GPS space to\n   discrete, clusterable grid cells", {
      x:8.55,y:5.17,w:4.3,h:1.46, fontSize:9.5,color:C.ice,fontFace:"Cambria",valign:"top"
    });

    addFooter(sl,9);

    sl.addNotes(`VIVA NOTES — Slide 9: Feature Engineering
This slide often generates examiner questions. Be thoroughly prepared.

Cyclical encoding — most likely question:
Q: "Why do you use sine and cosine for time?"
A: "Linear encoding gives hour=23 the value 23 and hour=0 the value 0. The model treats these as 23 units apart — but they're only 1 hour apart in reality. Cyclical encoding maps both to a unit circle where they're geometrically adjacent: hour=23 → (sin=−0.259, cos=0.966), hour=0 → (0.0, 1.0). Euclidean distance ≈ 0.26 — correct temporal adjacency preserved."

Q: "Why two features (sin and cos) instead of one?"
A: "A single sinusoidal function maps two different hours to the same value — e.g., hour=3 and hour=21 have the same sin value. The cos component differentiates them uniquely."

Spatial grid:
Q: "Why round coordinates to 3 decimal places?"
A: "0.001 degrees of latitude = approximately 111 meters. This creates city-block-sized grid cells — the natural unit of patrol planning. It reduces the feature space from infinite continuous GPS to a manageable discrete set, preventing overfitting on rare exact coordinates."

Target variable — if asked:
"is_severe = 1 for: HOMICIDE, BATTERY, ASSAULT, ROBBERY, WEAPONS VIOLATION, CRIMINAL SEXUAL ASSAULT. These are the crimes where officer presence can prevent serious harm."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 10 — ML MODEL COMPARISON
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Machine Learning Models — Comparison & Selection","Random Forest vs XGBoost on Binary Crime Severity Classification");

    // Chart — model metrics
    sl.addChart(pres.charts.BAR,[
      {name:"Random Forest", labels:["Accuracy","Precision","Recall","F1 Score","ROC-AUC"], values:[84.1,81.2,86.8,83.9,91.2]},
      {name:"XGBoost (Selected)", labels:["Accuracy","Precision","Recall","F1 Score","ROC-AUC"], values:[87.6,84.2,89.1,86.6,93.4]},
    ],{
      x:0.35,y:1.18,w:6.8,h:4.1, barDir:"col",
      chartColors:["5B8FB9","1F3A5F"],
      chartArea:{fill:{color:C.offwhite},roundedCorners:true},
      catAxisLabelColor:"4A4A4A", valAxisLabelColor:"4A4A4A",
      valGridLine:{color:"E2E8F0",size:0.5}, catGridLine:{style:"none"},
      showValue:true, dataLabelColor:"1A2B3C", dataLabelFontSize:8,
      showLegend:true, legendPos:"b", legendFontSize:9,
      valAxisMinVal:70, valAxisMaxVal:100,
    });

    // Comparison cards
    const leftCard={title:"Random Forest",col:C.steel,pts:[
      "100 decision trees — bagging (parallel)",
      "max_depth=20, min_samples_leaf=5",
      "n_jobs=−1 → all CPU cores parallel",
      "Good baseline — but sequential boosting\nof XGBoost captures severe crime patterns better",
    ]};
    const rightCard={title:"✅ XGBoost — Selected Model",col:C.navy,pts:[
      "100 boosting rounds (sequential)",
      "learning_rate=0.1, max_depth=7",
      "L1/L2 regularization → prevents overfitting",
      "Sequential error-correction captures rare\nsevere crimes — key advantage on imbalanced data",
    ]};
    [leftCard,rightCard].forEach(({title,col,pts},i)=>{
      const x=7.4+i*2.9;
      sl.addShape(pres.shapes.RECTANGLE,{x,y:1.18,w:2.7,h:4.1, fill:{color:C.white}, line:{color:col,width:1.5}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x,y:1.18,w:2.7,h:0.46, fill:{color:col}, line:{color:col}});
      sl.addText(title, {x:x+0.08,y:1.18,w:2.55,h:0.46, fontSize:10.5,bold:true,color:C.white,fontFace:"Cambria",valign:"middle",align:"center"});
      pts.forEach((p,j)=>{
        sl.addShape(pres.shapes.RECTANGLE,{x:x+0.08,y:1.72+j*0.72,w:2.55,h:0.64, fill:{color:j%2===0?C.lightbg:C.white}, line:{color:C.ice,width:0.5}});
        sl.addText(p, {x:x+0.14,y:1.72+j*0.72,w:2.44,h:0.64, fontSize:8.5,color:C.text,fontFace:"Cambria",valign:"middle"});
      });
    });

    // Winner badge
    sl.addShape(pres.shapes.RECTANGLE,{x:7.4,y:5.42,w:5.55,h:0.78, fill:{color:C.gold}, line:{color:C.gold}, shadow:shadow()});
    sl.addText("🏆 XGBoost Selected — Best F1 Score (0.866) on 20% Test Set", {
      x:7.4,y:5.42,w:5.55,h:0.78, fontSize:11,bold:true,color:C.navy,fontFace:"Cambria",align:"center",valign:"middle"
    });

    addFooter(sl,10);

    sl.addNotes(`VIVA NOTES — Slide 10: Model Comparison
Core question: "Why XGBoost over Random Forest?"
Answer: "Both are ensemble methods — Random Forest uses bagging (parallel, independent trees), XGBoost uses boosting (sequential, each tree corrects previous errors). For crime severity prediction, where severe crimes are rare (23% even after SMOTE), sequential boosting focuses more training effort on the misclassified severe crime samples. This produces better F1 — 86.6% vs Random Forest's 83.9%."

Q: "Why F1 and not accuracy?"
A: "Class imbalance makes accuracy misleading. A model predicting 'non-severe' for everything gets 77% accuracy but zero recall on actual severe crimes — completely useless. F1 is the harmonic mean of precision and recall, which rewards correctly catching both classes."

Q: "What does ROC-AUC of 0.934 mean?"
A: "There is a 93.4% probability that the model ranks a randomly selected severe crime incident higher than a randomly selected non-severe incident. Excellent discriminative ability."

Q: "How was the winner selected?"
A: "Both models were trained on the same 80% training data and evaluated on the same 20% test data. Whichever achieved higher F1 score was saved as crime_prediction_model.pkl — XGBoost won with F1=0.866."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 11 — XGBOOST WORKING
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"XGBoost — How It Works","Sequential Gradient Boosting with Regularized Decision Trees");

    // Left: process flow
    const bsteps=[
      {n:"1",t:"Initialize",d:"Log-odds prediction:\nlog(p/1−p) where p = 0.23\n→ F₀(x) = −1.21"},
      {n:"2",t:"Compute Residuals",d:"residual_i = y_i − p_i\nWhere p_i = σ(F_{t-1}(x))"},
      {n:"3",t:"Train Tree on Errors",d:"Decision tree learns\nresiduals (not targets)"},
      {n:"4",t:"Update Model",d:"F_t(x) = F_{t-1}(x) + η × tree_t(x)\nη = learning_rate = 0.1"},
      {n:"5",t:"Repeat × 100",d:"n_estimators=100\nboosting rounds"},
      {n:"6",t:"Final Output",d:"P(severe) = sigmoid(F₁₀₀(x))\n= 1/(1+e^{−F₁₀₀(x)})"},
    ];
    bsteps.forEach(({n,t,d},i)=>{
      const x=0.35, y=1.18+i*0.87;
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:5.4,h:0.78, fill:{color:i%2===0?C.navy:C.blue}, line:{color:C.navy}, shadow:shadow()});
      sl.addShape(pres.shapes.OVAL,{x:x+0.08,y:y+0.1,w:0.58,h:0.58, fill:{color:C.gold}, line:{color:C.gold}});
      sl.addText(n,{x:x+0.08,y:y+0.1,w:0.58,h:0.58, fontSize:14,bold:true,color:C.navy,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(t, {x:x+0.78,y:y+0.04,w:4.45,h:0.28, fontSize:11,bold:true,color:C.white,fontFace:"Cambria",valign:"middle"});
      sl.addText(d, {x:x+0.78,y:y+0.34,w:4.45,h:0.4, fontSize:8.5,color:C.ice,fontFace:"Cambria",valign:"top"});
      if(i<5){
        sl.addShape(pres.shapes.LINE,{x:x+2.7,y:y+0.78,w:0,h:0.09, line:{color:C.gold,width:2}});
      }
    });

    // Right: hyperparameters + loss
    sl.addShape(pres.shapes.RECTANGLE,{x:6.0,y:1.18,w:6.95,h:2.35, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("Hyperparameters Configured in ACPPOS", {x:6.1,y:1.18,w:6.75,h:0.4, fontSize:12,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    const hps=[["learning_rate","0.1","Step size for weight updates"],["max_depth","7","Levels per tree — complex patterns"],["n_estimators","100","Boosting rounds"],["eval_metric","logloss","Loss function for gradients"],["random_state","42","Reproducibility"]];
    hps.forEach(([p,v,exp],j)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:6.1,y:1.6+j*0.36,w:6.75,h:0.32, fill:{color:j%2===0?C.blue:C.navy}, line:{color:C.blue,width:0.5}});
      sl.addText(p, {x:6.15,y:1.6+j*0.36,w:2.1,h:0.32, fontSize:9,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
      sl.addText(v, {x:8.25,y:1.6+j*0.36,w:0.8,h:0.32, fontSize:9,color:C.white,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(exp, {x:9.1,y:1.6+j*0.36,w:3.7,h:0.32, fontSize:8.5,color:C.ice,fontFace:"Cambria",valign:"middle"});
    });

    sl.addShape(pres.shapes.RECTANGLE,{x:6.0,y:3.65,w:6.95,h:2.55, fill:{color:C.blue}, line:{color:C.blue}, shadow:shadow()});
    sl.addText("Loss Function: Binary Cross-Entropy (Log-Loss)", {x:6.1,y:3.65,w:6.75,h:0.4, fontSize:12,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText("L = −[ y · log(ŷ) + (1−y) · log(1−ŷ) ]\n\nWhere: y = actual label (0 or 1)\n         ŷ = predicted probability\n\nWhy Log-Loss? Heavily penalizes confident wrong predictions\n→ Model learns not just 'which class' but 'how confident'\n→ Gradient = (ŷ − y) → residuals drive tree learning", {
      x:6.1,y:4.07,w:6.75,h:2.0, fontSize:9.5,color:C.white,fontFace:"Cambria",valign:"top"
    });

    addFooter(sl,11);

    sl.addNotes(`VIVA NOTES — Slide 11: XGBoost Working
Walk through the 6 steps clearly:
1. Initialize: "We start with a base prediction — the log-odds of the training set. For 23% severe crimes: log(0.23/0.77) ≈ −1.21. This is the starting point F₀(x)."
2. Residuals: "We compute how wrong the current prediction is for each training sample. These residuals are the negative gradient of the log-loss."
3. Tree on residuals: "Each tree DOES NOT learn to predict severe/non-severe directly — it learns to predict the ERRORS of the previous model."
4. Update: "We add each tree's prediction multiplied by the learning rate (0.1) to the cumulative prediction. This prevents overcorrection."
5. Repeat: "We do this 100 times. Each tree focuses on the hardest cases — exactly the rare severe crimes we need to catch."
6. Final: "The final prediction passes through a sigmoid function to get a probability between 0 and 1."

Key insight for examiner: "Unlike Random Forest where all 100 trees are trained independently, XGBoost trains sequentially — Tree 2 knows where Tree 1 was wrong and focuses there. This is why it outperforms RF on imbalanced crime data."

Loss function Q: "Log-loss penalizes confident wrong predictions exponentially. If the model says 0.99 probability non-severe and it's actually severe — the penalty is massive. This forces calibrated probabilities."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 12 — DBSCAN HOTSPOT DETECTION
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"DBSCAN — Hotspot Cluster Detection","Density-Based Spatial Clustering with Haversine Metric on GPS Coordinates");

    // Left: concept cards
    const concepts=[
      {t:"Core Point",d:"≥ 4 high-risk cells within 500m radius",col:C.navy},
      {t:"Border Point",d:"Within 500m of a core but fewer than 4 neighbors",col:C.blue},
      {t:"Noise (−1)",d:"Isolated incident — not a persistent hotspot",col:C.red},
      {t:"Hotspot Zone",d:"All density-connected core + border points = Cluster ID 0,1,2...",col:C.teal},
    ];
    concepts.forEach(({t,d,col},i)=>{
      accentCard(sl,0.35,1.2+i*1.05,5.6,0.9,col);
      sl.addText(t, {x:0.55,y:1.24+i*1.05,w:5.25,h:0.3, fontSize:12.5,bold:true,color:col,fontFace:"Cambria",valign:"middle"});
      sl.addText(d, {x:0.55,y:1.54+i*1.05,w:5.25,h:0.44, fontSize:10,color:C.text,fontFace:"Cambria",valign:"top"});
    });

    // DBSCAN params box
    sl.addShape(pres.shapes.RECTANGLE,{x:0.35,y:5.4,w:5.6,h:1.3, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("DBSCAN Parameters Used in ACPPOS", {x:0.45,y:5.4,w:5.4,h:0.35, fontSize:11,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    const params=[["eps","0.5/6371.0088 radians = 500 metres"],["min_samples","4 — minimum cluster density"],["algorithm","ball_tree — efficient with Haversine"],["metric","haversine — great-circle GPS distance"]];
    params.forEach(([p,v],j)=>{
      sl.addText(`${p}: `, {x:0.45,y:5.76+j*0.22,w:1.4,h:0.2, fontSize:8.5,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
      sl.addText(v, {x:1.82,y:5.76+j*0.22,w:3.9,h:0.2, fontSize:8.5,color:C.ice,fontFace:"Cambria",valign:"middle"});
    });

    // Right: DBSCAN visual diagram
    sl.addShape(pres.shapes.RECTANGLE,{x:6.2,y:1.18,w:6.75,h:5.55, fill:{color:C.white}, line:{color:C.ice,width:1}, shadow:shadow()});
    sl.addText("DBSCAN vs K-Means — Why DBSCAN for Crime Geography", {x:6.3,y:1.22,w:6.55,h:0.38, fontSize:11.5,bold:true,color:C.navy,fontFace:"Cambria",valign:"middle",align:"center"});
    const compare=[
      ["Criterion","DBSCAN ✅","K-Means ❌"],
      ["Cluster count","Auto-detected","Must specify K"],
      ["Cluster shape","Any shape (corridors, neighborhoods)","Spherical only"],
      ["Noise handling","Labels isolated points −1","Forces all into clusters"],
      ["Crime geography","Follows road topology","Incorrect — not circular"],
      ["Parameter need","eps + min_samples","K = number of clusters"],
      ["Real-world fit","✅ Ideal for urban crime","❌ Poor for geospatial"],
    ];
    const tbl=compare.map((r,ri)=>r.map((c,ci)=>({
      text:c,
      options:{fontSize:9.5,bold:ri===0||ci===0,fill:{color:ri===0?C.navy:ci===2?"FEF2F2":ci===1?"F0FDF4":ri%2===0?C.lightbg:C.white},color:ri===0?C.white:ci===1?C.green:ci===2?C.red:C.text,align:"center",valign:"middle",fontFace:"Cambria"}
    })));
    sl.addTable(tbl,{x:6.3,y:1.65,w:6.55,h:4.1, rowH:0.52, colW:[2.4,2.1,2.05], border:{pt:0.5,color:C.ice}, fontFace:"Cambria"});

    // Why 500m eps
    sl.addShape(pres.shapes.RECTANGLE,{x:6.3,y:5.8,w:6.55,h:0.68, fill:{color:C.blue}, line:{color:C.blue}});
    sl.addText("Why eps = 500m? A patrol officer covers ~500m on foot — any two high-risk cells within this radius form one logical hotspot zone for deployment planning.", {
      x:6.4,y:5.8,w:6.35,h:0.68, fontSize:9,color:C.white,fontFace:"Cambria",valign:"middle"
    });

    addFooter(sl,12);

    sl.addNotes(`VIVA NOTES — Slide 12: DBSCAN Hotspot Detection
Step-by-step explanation:
1. "After XGBoost scores all 10,000 live grid cells with P_crime probabilities, we filter those with P_crime ≥ 0.6 — say ~3,000 high-risk cells remain."
2. "We convert their GPS coordinates to radians and apply DBSCAN with eps = 0.5/6371.0088 (= 500 metres on Earth's sphere) and min_samples=4."
3. "Each group of ≥4 cells all within 500m of each other becomes a hotspot cluster with an ID (0, 1, 2...). Isolated cells get ID = −1 (noise — not a hotspot)."

Why Haversine metric:
"GPS coordinates are on a sphere. Euclidean distance is WRONG for latitude/longitude — it would treat 1 degree of latitude near the equator the same as 1 degree near the poles. Haversine calculates actual great-circle distance on the Earth's surface."

Why Ball Tree algorithm:
"Ball tree partitions space into nested hyperspheres — this is the most efficient data structure for Haversine distance queries on medium-to-large geospatial datasets."

DBSCAN vs K-Means — strongest answer:
"K-Means requires you to specify K in advance. How do you know how many hotspot zones exist in a city tonight? DBSCAN discovers the count automatically. Also, crime hotspots follow street corridors and neighborhoods — never circular blobs that K-Means assumes."

Risk Score formula:
"After clustering, each hotspot gets: Risk = 0.5×P_crime + 0.3×Density + 0.2×TimeFactor, capped at 1.0. Categorized as Critical (>0.75), High (>0.50), Moderate (>0.25), or Low."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 13 — PATROL ROUTE OPTIMIZATION
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Patrol Route Optimization — A* Algorithm","Graph-Based Shortest Path on Real OpenStreetMap Road Network");

    // Left: A* explanation
    sl.addShape(pres.shapes.RECTANGLE,{x:0.35,y:1.18,w:6.2,h:1.08, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("A* Algorithm: f(n) = g(n) + h(n)", {x:0.45,y:1.18,w:6.0,h:0.4, fontSize:13,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText("g(n) = Actual road distance from start to node n\nh(n) = Haversine distance from n to goal (admissible heuristic)\nf(n) = Total estimated cost — guides search toward goal", {
      x:0.45,y:1.58,w:6.0,h:0.58, fontSize:9.5,color:C.ice,fontFace:"Cambria",valign:"top"
    });

    // Process steps
    const steps=[
      {t:"1. Download Road Graph",d:"OSMnx: 3km radius around highest-risk hotspot\n→ Directed graph G(V,E) from OpenStreetMap"},
      {t:"2. Map Hotspots to Nodes",d:"nearest_nodes(G, lon, lat)\n→ Each Critical/High hotspot → road intersection"},
      {t:"3. Sort by Risk Score",d:"Waypoints ordered: Critical → High\n→ Highest risk zones visited first"},
      {t:"4. A* per Segment",d:"nx.astar_path(G, start, end, weight='length')\n→ Real drivable road segments"},
      {t:"5. Assemble Route",d:"Concatenate all segments → remove duplicate junctions\n→ Full turn-by-turn GPS coordinate sequence"},
      {t:"6. Export & Serve",d:"Saved: 4_optimized_patrol_route.csv\n→ Served by FastAPI /get-patrol-route endpoint"},
    ];
    steps.forEach(({t,d},i)=>{
      const x=0.35+i%2*3.2, y=i<2?2.42:i<4?3.55:4.68;
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:2.96,h:0.95, fill:{color:C.white}, line:{color:C.steel,width:1}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:2.96,h:0.34, fill:{color:C.blue}, line:{color:C.blue}});
      sl.addText(t, {x:x+0.08,y,w:2.8,h:0.34, fontSize:9.5,bold:true,color:C.white,fontFace:"Cambria",valign:"middle"});
      sl.addText(d, {x:x+0.08,y:y+0.34,w:2.8,h:0.6, fontSize:8.5,color:C.text,fontFace:"Cambria",valign:"middle"});
    });

    // Right: comparison + route visual
    sl.addShape(pres.shapes.RECTANGLE,{x:6.8,y:1.18,w:6.15,h:3.65, fill:{color:C.white}, line:{color:C.ice,width:1}, shadow:shadow()});
    sl.addText("A* vs Dijkstra vs TSP", {x:6.9,y:1.22,w:5.95,h:0.38, fontSize:12,bold:true,color:C.navy,fontFace:"Cambria",align:"center",valign:"middle"});
    const algs=[
      ["Algorithm","Complexity","Heuristic","Chosen?"],
      ["A*","O(E log V)","Haversine ✅","✅ YES"],
      ["Dijkstra","O(E log V)","None (h=0)","❌ Slower"],
      ["TSP","O(2ⁿ × n²)","Exact optimal","❌ NP-Hard"],
    ];
    const at=algs.map((r,ri)=>r.map((c,ci)=>({
      text:c,
      options:{fontSize:9.5,bold:ri===0,fill:{color:ri===0?C.navy:ri===1?"D1FAE5":ri%2===0?C.lightbg:C.white},color:ri===0?C.white:ci===3&&ri===1?C.green:ci===3?C.red:C.text,align:"center",valign:"middle",fontFace:"Cambria"}
    })));
    sl.addTable(at,{x:6.9,y:1.65,w:5.95,h:2.1, rowH:0.5, colW:[1.8,1.6,1.5,1.05], border:{pt:0.5,color:C.ice}, fontFace:"Cambria"});

    // Why not TSP card
    sl.addShape(pres.shapes.RECTANGLE,{x:6.8,y:3.95,w:6.15,h:1.3, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("Why Not TSP (Travelling Salesman)?", {x:6.9,y:3.95,w:5.95,h:0.35, fontSize:11,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText("TSP: O(n!) — 10 waypoints = 10! = 3.6 million permutations\nReal-time infeasible for patrol planning\nA* + greedy nearest-neighbor = fast, near-optimal, operationally valid\nPatrol routing is priority-weighted — high-risk zones first, not equal-weight TSP", {
      x:6.9,y:4.3,w:5.95,h:0.88, fontSize:9,color:C.ice,fontFace:"Cambria",valign:"top"
    });

    // Output preview
    sl.addShape(pres.shapes.RECTANGLE,{x:6.8,y:5.35,w:6.15,h:1.34, fill:{color:C.blue}, line:{color:C.blue}, shadow:shadow()});
    sl.addText("Output: 4_optimized_patrol_route.csv", {x:6.9,y:5.35,w:5.95,h:0.35, fontSize:11,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText("→ Turn-by-turn GPS waypoints following real drivable streets\n→ Visits Critical zones → High zones → returns to base\n→ Served by FastAPI /get-patrol-route → displayed on Leaflet map\n→ Mumbai interactive optimizer in React dashboard (Tab 4)", {
      x:6.9,y:5.7,w:5.95,h:0.9, fontSize:9,color:C.ice,fontFace:"Cambria",valign:"top"
    });

    addFooter(sl,13);

    sl.addNotes(`VIVA NOTES — Slide 13: A* Patrol Route Optimization
Step-by-step explanation:
1. "OSMnx downloads the actual drivable street network within 3km of the most critical hotspot from OpenStreetMap. This is a real directed graph with road lengths, one-way restrictions, and speed limits."
2. "Each hotspot is mapped to its nearest road intersection using Haversine distance. Not an abstract point — a real junction a car can reach."
3. "Waypoints are sorted by Risk Score — Critical zones visited first, then High zones."
4. "A* is applied between consecutive waypoints. The heuristic h(n) = Haversine distance from current node to goal — admissible (never overestimates), so A* guarantees optimal path."
5. "Segments are concatenated and duplicate junction nodes removed."

Why A* over Dijkstra:
"Both produce optimal shortest paths. But Dijkstra explores nodes in all directions equally — A* uses the heuristic to preferentially explore in the direction of the goal. A* explores fewer nodes → faster for real-time patrol planning."

Why not TSP:
"TSP finds the mathematically optimal tour visiting all waypoints exactly once. But it's NP-hard — 10 waypoints = 10! = 3.6 million permutations. Completely infeasible for real-time patrol planning. Our greedy approach (visit highest-risk zones first using A*) is fast and operationally sensible."

What is the output:
"A CSV file of GPS coordinates representing turn-by-turn navigation points along real drivable streets. The FastAPI /get-patrol-route endpoint serves this to the React dashboard where it renders as a polyline on the Leaflet map."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 14 — TECHNOLOGY STACK
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Technology Stack","Complete Software Ecosystem — End-to-End AI Pipeline");

    const techs = [
      {t:"Python 3.10+",sub:"Core Language",d:"ML pipeline scripts, FastAPI backend, preprocessing",col:C.navy},
      {t:"XGBoost 1.7+",sub:"ML Model",d:"Crime severity classifier — 87.6% accuracy",col:C.navy},
      {t:"Scikit-learn",sub:"ML Toolkit",d:"DBSCAN, MinMaxScaler, LabelEncoder, metrics",col:C.navy},
      {t:"Pandas + NumPy",sub:"Data Engineering",d:"CSV I/O, feature engineering, cyclical encoding",col:C.blue},
      {t:"imbalanced-learn",sub:"SMOTE",d:"Minority class balancing for severe crime prediction",col:C.blue},
      {t:"OSMnx + NetworkX",sub:"Routing",d:"OpenStreetMap road graph + A* pathfinding",col:C.blue},
      {t:"FastAPI + Uvicorn",sub:"Backend API",d:"9 REST endpoints, async, Pydantic validation",col:C.steel},
      {t:"React 18",sub:"Frontend",d:"Component-based SPA dashboard — 6 tabs",col:C.steel},
      {t:"Leaflet.js",sub:"Maps",d:"Interactive crime map, hotspot markers, patrol route",col:C.steel},
      {t:"Recharts",sub:"Charts",d:"Bar, line, scatter, radial, pie chart visualizations",col:C.teal},
      {t:"Tailwind CSS",sub:"Styling",d:"Dark glassmorphic dashboard theme",col:C.teal},
      {t:"Vercel CDN",sub:"Deployment",d:"Global CDN, auto-HTTPS, zero-config React deploy",col:C.teal},
    ];
    // 3 rows × 4 cards
    techs.forEach(({t,sub,d,col},i)=>{
      const col2=i%3, row=Math.floor(i/3);
      const x=0.35+col2*4.35, y=1.18+row*1.68;
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:4.1,h:1.5, fill:{color:C.white}, line:{color:col,width:1.2}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:4.1,h:0.38, fill:{color:col}, line:{color:col}});
      sl.addText(t, {x:x+0.1,y,w:2.8,h:0.38, fontSize:11,bold:true,color:C.white,fontFace:"Cambria",valign:"middle"});
      sl.addShape(pres.shapes.RECTANGLE,{x:x+2.9,y:y+0.04,w:1.1,h:0.3, fill:{color:"FFFFFF",transparency:25}, line:{color:"FFFFFF",transparency:40}});
      sl.addText(sub, {x:x+2.9,y:y+0.04,w:1.1,h:0.3, fontSize:7.5,color:C.white,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(d, {x:x+0.1,y:y+0.42,w:3.9,h:0.94, fontSize:9.5,color:C.text,fontFace:"Cambria",valign:"middle"});
    });

    addFooter(sl,14);

    sl.addNotes(`VIVA NOTES — Slide 14: Technology Stack
Group your explanation into layers:
DATA LAYER (Python, Pandas, NumPy): "All data engineering is done in Python using Pandas for CSV manipulation and NumPy for mathematical operations like cyclical encoding."
ML LAYER (XGBoost, Scikit-learn, imbalanced-learn, OSMnx, NetworkX): "The core AI pipeline — classification, clustering, SMOTE balancing, and graph-based routing."
API LAYER (FastAPI, Uvicorn): "FastAPI serves all ML outputs as JSON through 9 endpoints. It's async, auto-documents via OpenAPI, and validates inputs with Pydantic — faster and more production-ready than Flask."
FRONTEND LAYER (React, Leaflet, Recharts, Tailwind): "React 18 component-based dashboard. Leaflet.js for interactive maps. Recharts for all data visualizations. Tailwind for the dark glassmorphic theme."
DEPLOYMENT (Vercel): "The React build is deployed to Vercel CDN at https://build-lilac-tau.vercel.app — globally accessible, HTTPS, zero configuration."

Common questions:
Q: "Why FastAPI over Flask?" — "FastAPI is async-native, 2-3x faster, auto-generates API docs, and has Pydantic validation built in."
Q: "Why React over Vue?" — "Largest ecosystem, React-Leaflet native integration, Recharts library is React-specific, team familiarity."
Q: "Why Vercel over Netlify?" — "Zero-config React deployment with automatic HTTPS and global CDN — same advantages, but Vercel has superior React optimization as it's built by the Next.js team."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 15 — FASTAPI BACKEND
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"FastAPI Backend — REST API Architecture","9 Endpoints Serving Crime Intelligence as JSON to React Frontend");

    // Left: architecture cards
    sl.addShape(pres.shapes.RECTANGLE,{x:0.35,y:1.18,w:6.0,h:1.08, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("Startup: Data Loaded Once Into Memory", {x:0.45,y:1.18,w:5.8,h:0.35, fontSize:11.5,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText("HOTSPOTS_DF = indian_police_hotspots.csv  |  MASTER_DF = master_crime_dataset.csv (500K rows)\n→ In-memory Pandas DataFrames → sub-10ms response time per request", {
      x:0.45,y:1.53,w:5.8,h:0.62, fontSize:9,color:C.ice,fontFace:"Cambria",valign:"top"
    });

    // Endpoints table
    const eps=[
      ["GET /","Health check — API status"],
      ["GET /dashboard-stats","KPI card metrics — total hotspots, critical zones, districts"],
      ["GET /map-data","Hotspot markers for Leaflet — lat, lon, risk, category"],
      ["GET /analytics/crime-by-hour","24-hour crime frequency distribution"],
      ["GET /analytics/monthly-trend","12-month crime trend line chart"],
      ["GET /analytics/crime-categories","Crime type pie chart data"],
      ["GET /analytics/model-metrics","XGBoost accuracy, F1, AUC — live metrics"],
      ["POST /predict","Input: state, district, hour, day → Output: risk score"],
      ["GET /get-patrol-route","A* waypoints → patrol route GPS sequence"],
    ];
    const et=eps.map((r,ri)=>r.map((c,ci)=>({
      text:c,
      options:{fontSize:9.5,fill:{color:ri%2===0?C.lightbg:C.white},color:ci===0?C.navy:C.text,bold:ci===0,align:"left",valign:"middle",fontFace:"Cambria"}
    })));
    sl.addTable(et,{x:0.35,y:2.35,w:6.0,h:4.35, rowH:0.45, colW:[2.2,3.8], border:{pt:0.5,color:C.ice}, fontFace:"Cambria"});

    // Right: predict endpoint detail
    sl.addShape(pres.shapes.RECTANGLE,{x:6.6,y:1.18,w:6.35,h:3.28, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("/predict — Real-Time Risk Prediction Endpoint", {x:6.7,y:1.18,w:6.15,h:0.38, fontSize:11.5,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    sl.addText('Input (JSON body — Pydantic validated):\n{\n  "state": "Maharashtra",\n  "district": "Mumbai",\n  "hour": 23,\n  "day_of_week": 4\n}\n\nInternal Processing:\n→ Cyclical encode: hour_sin = sin(2π×23/24) = −0.259\n→ Cyclical encode: hour_cos = cos(2π×23/24) = 0.966\n→ TimeFactor = abs(sin(π×hour/24))\n→ Risk_Score = 0.5×P_crime + 0.3×Density + 0.2×TimeFactor\n\nOutput (JSON response):\n{ "district":"Mumbai", "risk_score":0.87, "risk_category":"CRITICAL" }', {
      x:6.7,y:1.6,w:6.15,h:2.75, fontSize:8.5,color:C.ice,fontFace:"Cambria",valign:"top"
    });

    // CORS + Pydantic
    sl.addShape(pres.shapes.RECTANGLE,{x:6.6,y:4.55,w:6.35,h:1.45, fill:{color:C.blue}, line:{color:C.blue}, shadow:shadow()});
    sl.addText("Production-Grade Features", {x:6.7,y:4.55,w:6.15,h:0.35, fontSize:11,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    const pfeats=[["CORS Middleware","allow_origins=['*'] — enables React cross-origin fetch"],["Pydantic Validation","Wrong type (e.g. hour='abc') → HTTP 422 Unprocessable Entity"],["Graceful Fallback","All endpoints generate synthetic data if CSV files missing"],["Async Native","Uvicorn ASGI server — handles concurrent API requests"]];
    pfeats.forEach(([k,v],j)=>{
      sl.addText(`${k}: `, {x:6.7,y:4.93+j*0.24,w:2.1,h:0.22, fontSize:8.5,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
      sl.addText(v, {x:8.82,y:4.93+j*0.22,w:4.0,h:0.22, fontSize:8.5,color:C.white,fontFace:"Cambria",valign:"middle"});
    });

    // Fallback card
    sl.addShape(pres.shapes.RECTANGLE,{x:6.6,y:6.08,w:6.35,h:0.62, fill:{color:C.steel}, line:{color:C.steel}});
    sl.addText("Frontend Fallback: apiService.js tries FastAPI → if offline, returns MOCK_* constants → Dashboard works standalone on Vercel even without backend", {
      x:6.7,y:6.08,w:6.15,h:0.62, fontSize:8.5,color:C.white,fontFace:"Cambria",valign:"middle"
    });

    addFooter(sl,15);

    sl.addNotes(`VIVA NOTES — Slide 15: FastAPI Backend
Architecture explanation:
"The FastAPI backend loads all ML outputs — hotspot CSV and master crime dataset — into Pandas DataFrames at startup. All subsequent API requests serve from these in-memory DataFrames, giving sub-10ms response times."

Key endpoints to explain:
- /dashboard-stats: "Returns total hotspots, critical zone count, active district count — displayed as KPI cards in the React dashboard."
- /map-data: "Returns an array of hotspot objects with lat, lon, risk_score, risk_category — these are the markers on the Leaflet crime map."
- /predict: "This is the real-time prediction endpoint. You POST a JSON body with state, district, hour, day_of_week. FastAPI validates types via Pydantic. Then we apply cyclical encoding internally and compute a risk score."
- /get-patrol-route: "Returns the pre-computed A* patrol route waypoints."

Why FastAPI over Flask:
"FastAPI is async-native using Starlette, supports concurrent requests without threading, auto-generates OpenAPI documentation at /docs, and validates all inputs via Pydantic. Flask is synchronous and lacks these."

Fallback architecture:
"This is a hackathon/academic design pattern — the frontend tries the API, but falls back to hardcoded mock data if the backend is offline. This allows the Vercel-deployed demo to work independently."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 16 — REACT DASHBOARD
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"React Dashboard — 6-Tab Command Center","Interactive AI Visualization Platform Deployed on Vercel");

    const tabs=[
      {t:"Tab 1\nOverview",pts:["KPI Cards (hotspots, critical zones, districts)","Radial bar chart — city risk scores","Scatter: Actual vs Predicted","AI insight alert feed"],col:C.navy},
      {t:"Tab 2\nCrime Map",pts:["Leaflet dark-tile interactive map","Colour-coded markers (Critical/High/Moderate/Low)","Patrol route polyline overlay","Cascaded filter: Country→State→City→Risk"],col:C.blue},
      {t:"Tab 3\nAnalytics",pts:["Crime by Hour (24h bar chart)","Crime by Day of Week","Monthly trend line chart","Crime category pie chart"],col:C.steel},
      {t:"Tab 4\nPatrol Optimizer",pts:["15 Mumbai zones with GPS + risk scores","Toggle zones on/off","700ms animated route playback","Live Leaflet mini-map"],col:C.teal},
      {t:"Tab 5\nAI Insights",pts:["AI confidence trend (8-day line chart)","Crime type × time heatmap matrix","Pattern analysis for policy makers"],col:C.navy},
      {t:"Tab 6\nModel Metrics",pts:["Accuracy/Precision/Recall/F1/AUC","Progress bar visualizations","Feature importance chart"],col:C.blue},
    ];
    tabs.forEach(({t,pts,col},i)=>{
      const x=0.35+i%3*4.35, y=i<3?1.18:3.55;
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:4.1,h:2.15, fill:{color:C.white}, line:{color:col,width:1.2}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:4.1,h:0.46, fill:{color:col}, line:{color:col}});
      sl.addText(t, {x:x+0.1,y,w:3.9,h:0.46, fontSize:11,bold:true,color:C.white,fontFace:"Cambria",valign:"middle"});
      pts.forEach((p,j)=>{
        sl.addText([{text:"▪ ",options:{color:col,bold:true}},{text:p,options:{color:C.text}}],
          {x:x+0.15,y:y+0.52+j*0.39,w:3.85,h:0.36, fontSize:9.5,fontFace:"Cambria",valign:"middle"});
      });
    });

    // Deployed URL
    sl.addShape(pres.shapes.RECTANGLE,{x:0.35,y:5.8,w:12.6,h:0.78, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("🌐 Deployed at: https://build-lilac-tau.vercel.app  |  Global CDN  |  Automatic HTTPS  |  React 18 Production Build (244KB JS)", {
      x:0.45,y:5.8,w:12.4,h:0.78, fontSize:10.5,bold:true,color:C.gold,fontFace:"Cambria",align:"center",valign:"middle"
    });

    addFooter(sl,16);

    sl.addNotes(`VIVA NOTES — Slide 16: React Dashboard
Walk through each tab:
Tab 1 Overview: "The command center view — KPI cards showing total hotspots, critical zones, and districts. A radial bar chart shows risk scores for 8 Indian cities (Mumbai=94, Delhi=89, etc.). The AI alert feed shows scrolling real-time insights."
Tab 2 Crime Map: "The most visually impactful tab. An interactive dark-themed Leaflet map with colored circle markers — red for Critical, orange for High, yellow for Moderate, green for Low. Clicking a marker shows the district name, risk score, and category. The patrol route renders as a blue polyline."
Tab 3 Analytics: "Four charts — crime frequency by hour (shows crime peaks 10PM–2AM), day of week, monthly trend, and crime type distribution."
Tab 4 Patrol Optimizer: "Interactive Mumbai-specific patrol planner. You can toggle individual zones on/off, select all Critical zones with one button, and watch an animated patrol route play out sequentially at 700ms intervals on a live Leaflet mini-map."
Tab 5 AI Insights: "An 8-day confidence trend showing model certainty over time. A heatmap matrix crossing crime types vs time periods — shows that robbery peaks at night, fraud at afternoon."
Tab 6 Model Metrics: "Technical validation tab showing all 5 metrics as animated progress bars plus feature importance — useful for demonstrating the model's technical rigor to evaluators."

Deployment: "The React build is deployed to Vercel CDN at build-lilac-tau.vercel.app. The vercel.json rewrites all routes to index.html — enabling React Router client-side navigation."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 17 — RESULTS & METRICS
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Results & Model Evaluation Metrics","XGBoost Evaluated on 20% Stratified Hold-Out Test Set (80/20 Split)");

    // Big stat boxes
    const stats=[
      {lbl:"Accuracy",val:"87.6%",sub:"Overall correct predictions",col:C.navy},
      {lbl:"Precision",val:"84.2%",sub:"Of predicted severe — actually severe",col:C.blue},
      {lbl:"Recall",val:"89.1%",sub:"Of actual severe — correctly caught",col:C.steel},
      {lbl:"F1 Score",val:"86.6%",sub:"Harmonic mean: Precision × Recall",col:C.teal},
    ];
    stats.forEach(({lbl,val,sub,col},i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:0.35+i*2.38,y:1.18,w:2.2,h:1.42, fill:{color:col}, line:{color:col}, shadow:shadow()});
      sl.addText(val, {x:0.35+i*2.38,y:1.22,w:2.2,h:0.7, fontSize:36,bold:true,color:C.white,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(lbl, {x:0.35+i*2.38,y:1.9,w:2.2,h:0.32, fontSize:11,bold:true,color:C.gold,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(sub, {x:0.35+i*2.38,y:2.22,w:2.2,h:0.32, fontSize:7.5,color:C.ice,fontFace:"Cambria",align:"center",valign:"top"});
    });
    // ROC-AUC
    sl.addShape(pres.shapes.RECTANGLE,{x:9.87,y:1.18,w:3.08,h:1.42, fill:{color:C.gold}, line:{color:C.gold}, shadow:shadow()});
    sl.addText("93.4%", {x:9.87,y:1.22,w:3.08,h:0.7, fontSize:36,bold:true,color:C.navy,fontFace:"Cambria",align:"center",valign:"middle"});
    sl.addText("ROC-AUC", {x:9.87,y:1.9,w:3.08,h:0.32, fontSize:11,bold:true,color:C.navy,fontFace:"Cambria",align:"center",valign:"middle"});
    sl.addText("Discriminative ability — severe vs non-severe", {x:9.87,y:2.22,w:3.08,h:0.32, fontSize:7.5,color:C.navy,fontFace:"Cambria",align:"center",valign:"top"});

    // Bar chart
    sl.addChart(pres.charts.BAR,[{
      name:"XGBoost Performance (%)",
      labels:["Accuracy","Precision","Recall","F1 Score","ROC-AUC"],
      values:[87.6,84.2,89.1,86.6,93.4]
    }],{
      x:0.35,y:2.75,w:7.5,h:3.95, barDir:"col",
      chartColors:["1F3A5F"],
      chartArea:{fill:{color:C.white},roundedCorners:true},
      catAxisLabelColor:"4A4A4A", valAxisLabelColor:"4A4A4A",
      valGridLine:{color:"E2E8F0",size:0.5}, catGridLine:{style:"none"},
      showValue:true, dataLabelColor:"1F3A5F", dataLabelFontSize:10,
      showLegend:false, valAxisMinVal:70, valAxisMaxVal:100,
    });

    // Metric explanations
    sl.addShape(pres.shapes.RECTANGLE,{x:8.05,y:2.75,w:5.0,h:3.95, fill:{color:C.navy}, line:{color:C.navy}, shadow:shadow()});
    sl.addText("Metric Definitions", {x:8.15,y:2.75,w:4.8,h:0.38, fontSize:12,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
    const mets=[
      ["Accuracy","(TP+TN)/(TP+TN+FP+FN) — overall correctness","Note: insufficient alone for imbalanced data"],
      ["Precision","TP/(TP+FP) — of predicted severe, how many actually were?","Low precision → too many false alarms → wasted resources"],
      ["Recall","TP/(TP+FN) — of actual severe, how many caught?","LOW RECALL IS DANGEROUS — missed crimes"],
      ["F1 Score","2×(P×R)/(P+R) — primary selection metric","Balances precision and recall on imbalanced data"],
      ["ROC-AUC","Area under ROC curve — 0.5=random, 1.0=perfect","0.934 = excellent discriminative ability"],
    ];
    mets.forEach(([m,formula,note],j)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:8.15,y:3.17+j*0.68,w:4.8,h:0.6, fill:{color:j%2===0?C.blue:C.navy}, line:{color:C.steel,width:0.5}});
      sl.addText(m+":", {x:8.2,y:3.17+j*0.68,w:4.7,h:0.24, fontSize:9.5,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
      sl.addText(formula, {x:8.2,y:3.37+j*0.68,w:4.7,h:0.18, fontSize:8.5,color:C.white,fontFace:"Cambria",valign:"top"});
      sl.addText(note, {x:8.2,y:3.55+j*0.68,w:4.7,h:0.18, fontSize:7.5,color:C.ice,fontFace:"Cambria",valign:"top",italic:true});
    });

    addFooter(sl,17);

    sl.addNotes(`VIVA NOTES — Slide 17: Results & Metrics
Present each metric:
1. Accuracy (87.6%): "87.6% of all predictions are correct. But this alone would be misleading on imbalanced data, so we also evaluate F1 and ROC-AUC."
2. Precision (84.2%): "Of all crime incidents we predicted as severe — 84.2% actually were. The 15.8% false alarm rate means some unnecessary patrols, but these are operationally acceptable."
3. Recall (89.1%): "Of all actually severe crimes — our model correctly flagged 89.1%. The 10.9% miss rate — these are the dangerous false negatives we want to minimize."
4. F1 (86.6%): "Harmonic mean of precision and recall. This was the selection criterion — XGBoost's F1=0.866 beat Random Forest's F1=0.839."
5. ROC-AUC (0.934): "If we randomly pick one severe crime and one non-severe crime, there's a 93.4% chance our model ranks the severe crime higher. Near-perfect discrimination."

Why Recall > Precision importance:
"In police deployment context, missing a severe crime (low recall) is more dangerous than a false alarm (low precision). A patrol unit deployed unnecessarily wastes resources. A patrol unit NOT deployed to a genuine severe crime could cost lives. So recall is operationally more critical."

How evaluated:
"80/20 stratified train-test split, random_state=42. 'Stratified' means both train and test sets have the same 50/50 class ratio after SMOTE, preventing overly optimistic test scores from class imbalance."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 18 — ADVANTAGES
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Advantages of ACPPOS","Seven Key Strengths of the AI-Driven Approach");

    const advs=[
      {n:"01",t:"Proactive Policing",d:"Shifts deployment from after-crime response to before-crime prediction. Officers positioned at right place, right time based on risk scores.",col:C.navy},
      {n:"02",t:"Data-Driven Hotspots",d:"DBSCAN eliminates cognitive bias in hotspot identification. Mathematically derived clusters using GPS coordinates and density thresholds.",col:C.blue},
      {n:"03",t:"Optimized Patrol Routes",d:"A* on real OpenStreetMap roads — patrol suggestions follow actual drivable streets, not abstract theoretical paths.",col:C.steel},
      {n:"04",t:"NCRB Data Activated",d:"First system to computationally analyze NCRB aggregate data for Indian city deployment — 20+ years of underutilized intelligence.",col:C.teal},
      {n:"05",t:"Cross-City Transferability",d:"Model trained on Chicago/LA deployed on Indian cities via adaptive thresholding — knowledge transfer across geographic and cultural contexts.",col:C.navy},
      {n:"06",t:"Production-Grade Stack",d:"FastAPI + React + Vercel CDN — industry-standard architecture. Not just a Jupyter notebook — a deployable, live web application.",col:C.blue},
      {n:"07",t:"Scalable Architecture",d:"CSV-based batch pipeline upgradeable to PostgreSQL+PostGIS. FastAPI supports concurrent requests. React dashboard extendable with new tabs.",col:C.steel},
    ];
    advs.forEach(({n,t,d,col},i)=>{
      const x=i<4?0.35:4.55+((i-4)*2.7), y=i<4?1.18+i*1.12:1.18+(i<5?0:i<6?1.2:2.4);
      const w=i<4?3.9:8.0;
      if(i>=4){
        // Right side — horizontal layout
        const ri=i-4;
        const rx=6.9;
        const ry=1.18+ri*1.12;
        sl.addShape(pres.shapes.RECTANGLE,{x:rx,y:ry,w:6.05,h:0.95, fill:{color:C.white}, line:{color:col,width:1}, shadow:shadow()});
        sl.addShape(pres.shapes.RECTANGLE,{x:rx,y:ry,w:0.55,h:0.95, fill:{color:col}, line:{color:col}});
        sl.addText(n,{x:rx,y:ry,w:0.55,h:0.95, fontSize:12,bold:true,color:C.white,fontFace:"Cambria",align:"center",valign:"middle"});
        sl.addText(t, {x:rx+0.65,y:ry+0.04,w:5.28,h:0.32, fontSize:11.5,bold:true,color:col,fontFace:"Cambria",valign:"middle"});
        sl.addText(d, {x:rx+0.65,y:ry+0.38,w:5.28,h:0.5, fontSize:9.5,color:C.text,fontFace:"Cambria",valign:"top"});
        return;
      }
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:6.3,h:0.96, fill:{color:C.white}, line:{color:col,width:1}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:0.55,h:0.96, fill:{color:col}, line:{color:col}});
      sl.addText(n,{x,y,w:0.55,h:0.96, fontSize:12,bold:true,color:C.white,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(t, {x:x+0.65,y:y+0.04,w:5.5,h:0.32, fontSize:11.5,bold:true,color:col,fontFace:"Cambria",valign:"middle"});
      sl.addText(d, {x:x+0.65,y:y+0.38,w:5.5,h:0.5, fontSize:9.5,color:C.text,fontFace:"Cambria",valign:"top"});
    });
    addFooter(sl,18);

    sl.addNotes(`VIVA NOTES — Slide 18: Advantages
Highlight these three as most impactful:
1. Proactive Policing: "The fundamental paradigm shift. From 'respond to crime' to 'prevent crime'. This alone justifies the entire system."
2. NCRB Data Activated: "NCRB has published crime data since 2001. Not one Indian police system uses it computationally. ACPPOS is the first academic implementation to do so."
3. Cross-City Transfer: "Training on Chicago and deploying on Mumbai — this solves the cold-start problem for Indian cities that lack large labeled individual-incident datasets."

Additional strength — Production Stack:
"Unlike typical MCA projects that are just Jupyter notebooks, ACPPOS has a live deployed React dashboard with a REST API backend — architecture comparable to real-world applications."

Scalability:
"The current CSV-based storage can be upgraded to PostgreSQL with PostGIS for geospatial queries. FastAPI supports async concurrent requests. Adding new Indian cities only requires generating their NCRB-format CSV."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 19 — LIMITATIONS
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"System Limitations","Honest Assessment — Academic Research Boundaries & Assumptions");

    const lims=[
      {n:"L1",t:"Synthetic Indian Dataset",d:"NCRB does not release individual FIR-level records publicly. The Indian deployment uses a dataset synthetically generated from aggregate NCRB statistics for 2020–2024. While the aggregate distributions are preserved, individual incident-level accuracy is limited.",sev:"Medium"},
      {n:"L2",t:"Cross-Cultural Transfer Bias",d:"The primary XGBoost model is trained on Chicago crime data. Chicago crime patterns — by crime type, urban density, and demographics — differ from Indian cities. The adaptive threshold partially corrects this, but inherent transfer bias exists.",sev:"Medium"},
      {n:"L3",t:"No Live GPS Officer Tracking",d:"Patrol routes are static recommendations. The system does not track officer GPS positions in real-time or dynamically update routes based on officer movement. Production deployment would require mobile GPS integration.",sev:"Low"},
      {n:"L4",t:"OSMnx Internet Dependency",d:"The A* routing module downloads street networks from OpenStreetMap in real-time. Offline operation is not supported — requires internet access. Production would cache graphs in a PostGIS database.",sev:"Low"},
      {n:"L5",t:"No CCTNS / FIR Integration",d:"The system does not connect to the Crime and Criminals Tracking Network and Systems (CCTNS) of the Government of India. Deployment on real police FIR data requires institutional access that is beyond the scope of an academic project.",sev:"High — Future"},
      {n:"L6",t:"No Real-Time Prediction Update",d:"XGBoost model is retrained offline using batch pipeline. A production system would require online learning or scheduled batch retraining as new crime data arrives — not implemented.",sev:"Low"},
    ];
    lims.forEach(({n,t,d,sev},i)=>{
      const x=i<3?0.35:6.65, y=1.18+(i%3)*1.4;
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:6.05,h:1.25, fill:{color:C.white}, line:{color:C.red,width:1}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:0.07,h:1.25, fill:{color:C.red}, line:{color:C.red}});
      sl.addShape(pres.shapes.RECTANGLE,{x:x+5.4,y:y+0.04,w:0.56,h:0.3, fill:{color:sev==="High — Future"?C.gold:C.red}, line:{color:sev==="High — Future"?C.gold:C.red}});
      sl.addText(sev==="High — Future"?"🔮 Future":"⚠ "+sev, {x:x+5.4,y:y+0.04,w:0.56,h:0.3, fontSize:6,bold:true,color:C.white,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(n+" "+t, {x:x+0.18,y:y+0.04,w:5.15,h:0.32, fontSize:11.5,bold:true,color:C.navy,fontFace:"Cambria",valign:"middle"});
      sl.addText(d, {x:x+0.18,y:y+0.38,w:5.15,h:0.78, fontSize:9.5,color:C.text,fontFace:"Cambria",valign:"top"});
    });

    addFooter(sl,19);

    sl.addNotes(`VIVA NOTES — Slide 19: Limitations
This slide demonstrates academic maturity — acknowledge limitations honestly.

L1 — Synthetic Dataset (prepare well):
"NCRB does not release individual FIR records — only aggregate state/district-level counts are public. Our Indian dataset is synthetically generated preserving these aggregate distributions. This is a standard practice in academic research when primary data is restricted."

L2 — Transfer Bias:
"We apply a US-trained model to Indian data. Cultural differences in crime patterns, urban density, and reporting rates introduce inherent bias. The adaptive 85th-percentile threshold partially compensates, but this is acknowledged as a limitation."

L3 — No Live GPS:
"This is an academic prototype. Production deployment would integrate with officer mobile apps for live GPS tracking and dynamic route updates — beyond the scope of this project."

L5 — No CCTNS:
"CCTNS integration requires Government of India institutional authorization. As MCA students, we cannot access this — but the architecture is designed to accept CCTNS as a data source in production."

The examiner may ask: "Is this a real limitation or an excuse?" — Answer: "These are genuine architectural constraints acknowledged in the literature (Perry et al., RAND 2013). Every academic predictive policing system faces similar constraints. The contribution is the methodology and architecture, validated on the best publicly available data."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 20 — FUTURE SCOPE
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"Future Scope","Next-Generation Extensions — From Academic Prototype to Production");

    const phases=[
      {ph:"Phase 1",t:"Real Data Integration",pts:["Connect to CCTNS (Crime & Criminals Tracking Network)","Replace synthetic NCRB data with individual FIR records","Enable state police database API integration"],col:C.navy},
      {ph:"Phase 2",t:"Advanced AI Models",pts:["LSTM-based temporal crime forecasting (Kang & Kang, 2017)","Deep neural networks for complex spatial patterns","Graph Neural Networks on city road topology"],col:C.blue},
      {ph:"Phase 3",t:"Real-Time Architecture",pts:["Online learning — model updates as new FIRs arrive","Apache Kafka for live crime data streaming","PostgreSQL + PostGIS for geospatial database"],col:C.steel},
      {ph:"Phase 4",t:"CCTV & IoT Integration",pts:["CCTV computer vision for crowd density monitoring","Smart city sensor data as ML input features","Anomaly detection on surveillance streams"],col:C.teal},
      {ph:"Phase 5",t:"Mobile Officer App",pts:["React Native app for patrol officers","Live GPS navigation to hotspot zones","Push alerts for critical zone emergence"],col:C.navy},
      {ph:"Phase 6",t:"Privacy & Governance",pts:["Federated learning — train without centralizing data","Fairness auditing to prevent algorithmic bias","Differential privacy for sensitive crime records"],col:C.blue},
    ];
    phases.forEach(({ph,t,pts,col},i)=>{
      const x=0.35+i%3*4.35, y=i<3?1.18:3.65;
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:4.1,h:2.22, fill:{color:C.white}, line:{color:col,width:1.2}, shadow:shadow()});
      sl.addShape(pres.shapes.RECTANGLE,{x,y,w:4.1,h:0.38, fill:{color:col}, line:{color:col}});
      sl.addText(ph, {x:x+0.1,y,w:1.2,h:0.38, fontSize:10,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
      sl.addText(t, {x:x+1.3,y,w:2.7,h:0.38, fontSize:10,bold:true,color:C.white,fontFace:"Cambria",valign:"middle"});
      pts.forEach((p,j)=>{
        sl.addText([{text:"▪ ",options:{color:col,bold:true}},{text:p,options:{color:C.text}}],
          {x:x+0.15,y:y+0.44+j*0.54,w:3.85,h:0.5, fontSize:9,fontFace:"Cambria",valign:"middle"});
      });
    });
    addFooter(sl,20);

    sl.addNotes(`VIVA NOTES — Slide 20: Future Scope
Present as a credible research roadmap:
Phase 1 — CCTNS: "This is the highest-priority extension. With CCTNS access, we replace synthetic data with real FIRs — transforming the prototype into a deployable tool."
Phase 2 — LSTM: "LSTM can capture long-range temporal patterns — e.g., Diwali season crime spikes, monsoon-related crime changes — that XGBoost misses without explicit feature engineering."
Phase 3 — Real-time: "Current system is batch-processed. Kafka streaming + online learning would enable true real-time prediction as crimes are reported."
Phase 4 — CCTV: "Computer vision can add real-time crowd density as a model input — correlating unusual gatherings with crime risk."
Phase 5 — Mobile: "The final deployment stage — officers access patrol recommendations on their phones, with GPS navigation to the A* route."
Phase 6 — Governance: "Predictive policing raises ethical concerns about algorithmic bias — particularly affecting marginalized communities. Federated learning and fairness auditing address these."

If asked: "Why didn't you implement Phase 2 or 3?"
"Deep learning requires substantially more labeled training data and compute resources. LSTM on crime data needs 2-3 years of city-specific individual incident data. Our 100K-record dataset is optimized for XGBoost — the right tool for this scale and the available data quality."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 21 — CONCLUSION
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.navy};
    // Background circles
    sl.addShape(pres.shapes.OVAL,{x:-1,y:-1,w:4,h:4, fill:{color:C.blue,transparency:80}, line:{color:C.blue,transparency:80}});
    sl.addShape(pres.shapes.OVAL,{x:10,y:4,w:4.5,h:4.5, fill:{color:C.steel,transparency:80}, line:{color:C.steel,transparency:80}});

    sl.addText("IN CONCLUSION", {x:0.5,y:0.35,w:12.3,h:0.45, fontSize:14,bold:true,color:C.ice,fontFace:"Cambria",align:"center",charSpacing:4});
    sl.addShape(pres.shapes.RECTANGLE,{x:4,y:0.82,w:5.3,h:0.04, fill:{color:C.gold}, line:{color:C.gold}});
    sl.addText("ACPPOS — Smarter Policing Through AI", {x:0.5,y:0.9,w:12.3,h:0.72, fontSize:28,bold:true,color:C.white,fontFace:"Cambria",align:"center"});

    const pts=[
      ["🎯 Predictive Intelligence",      "XGBoost classifier achieves 87.6% accuracy, F1=0.866, AUC=0.934 on crime severity prediction — validated on 20% held-out test set."],
      ["🗺 Spatial Hotspot Detection",     "DBSCAN with Haversine metric identifies geographically cohesive crime clusters of arbitrary shape — eliminating manual cognitive bias."],
      ["🚔 Optimized Patrol Routing",     "A* on real OpenStreetMap networks generates operationally valid patrol routes — real drivable streets, not theoretical paths."],
      ["🇮🇳 Indian Context Addressed",    "Transfer learning applied to 15 Indian cities using adaptive 85th-percentile threshold — first academic system on NCRB-derived data."],
      ["🌐 Live Deployed Platform",       "Fully deployed React dashboard at build-lilac-tau.vercel.app — 6 tabs, Leaflet maps, Recharts analytics, FastAPI backend."],
    ];
    pts.forEach(([title,text],i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:0.45,y:1.72+i*0.98,w:12.4,h:0.84, fill:{color:C.blue,transparency:30}, line:{color:C.steel,transparency:50}});
      sl.addText(title, {x:0.55,y:1.74+i*0.98,w:3.4,h:0.8, fontSize:11.5,bold:true,color:C.gold,fontFace:"Cambria",valign:"middle"});
      sl.addText(text, {x:3.95,y:1.74+i*0.98,w:8.8,h:0.8, fontSize:10.5,color:C.white,fontFace:"Cambria",valign:"middle"});
    });
    addFooter(sl,21);

    sl.addNotes(`VIVA NOTES — Slide 21: Conclusion
Strong closing statement template:
"ACPPOS demonstrates that artificial intelligence can meaningfully transform law enforcement from a reactive, experience-driven practice to a proactive, data-driven discipline. By integrating XGBoost classification, DBSCAN geospatial clustering, A* graph routing, and a modern React dashboard, we have built not just an academic prototype but a system with genuine operational potential."

Key achievements to emphasize:
1. "87.6% accuracy — validated on unseen test data, not training data."
2. "First academic implementation applying computational analysis to NCRB-derived data for Indian city deployment."
3. "Live deployed application — not just code, but a running web system accessible globally."
4. "End-to-end pipeline — from raw 7.9M-record CSV to deployed interactive dashboard."

Impact statement:
"If deployed at scale in Indian cities, a system like ACPPOS could help close the gap between India's 1:709 police-to-population ratio and the UN-recommended 1:450, by making each officer's patrol shift dramatically more efficient through data-driven targeting."

Academic contribution:
"This project contributes: (1) a cross-city data harmonization methodology for heterogeneous crime datasets, (2) an adaptive thresholding technique for transfer learning in geospatial crime prediction, and (3) a complete, deployable predictive policing architecture for the Indian context."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 22 — REFERENCES
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.offwhite};
    addHeader(sl,"References","Key Academic Citations — IEEE / ACM / Elsevier / Government");

    const refs=[
      ["[1]","Chen, T. & Guestrin, C. (2016)","XGBoost: A Scalable Tree Boosting System","KDD 2016, ACM — doi:10.1145/2939672.2939785"],
      ["[2]","Ester, M. et al. (1996)","A Density-Based Algorithm for Discovering Clusters in Large Spatial Databases with Noise","KDD 1996, AAAI Press — dl.acm.org/doi/10.5555/3001460.3001507"],
      ["[3]","Chawla, N.V. et al. (2002)","SMOTE: Synthetic Minority Over-sampling Technique","J. of AI Research, vol. 16 — doi:10.1613/jair.953"],
      ["[4]","Mohler, G.O. et al. (2015)","Randomized Controlled Field Trials of Predictive Policing","J. of the Am. Statistical Assoc. — doi:10.1080/01621459.2015.1077710"],
      ["[5]","Boeing, G. (2017)","OSMnx: New Methods for Acquiring, Constructing, Analyzing Street Networks","Comp., Env. & Urban Systems — doi:10.1016/j.compenvurbsys.2017.05.004"],
      ["[6]","Perry, W.L. et al. (2013)","Predictive Policing: The Role of Crime Forecasting in Law Enforcement","RAND Corporation — rand.org/pubs/research_reports/RR233.html"],
      ["[7]","NCRB, Govt. of India (2022)","Crime in India 2022 — Annual Statistical Publication","Ministry of Home Affairs, New Delhi — ncrb.gov.in"],
      ["[8]","Lemaître, G. et al. (2017)","Imbalanced-learn: A Python Toolbox to Tackle Imbalanced Datasets","J. of ML Research, vol. 18 — jmlr.org/papers/v18/16-365.html"],
      ["[9]","Russell, S.J. & Norvig, P. (2020)","Artificial Intelligence: A Modern Approach (4th Ed.)","Pearson Education — aima.cs.berkeley.edu"],
      ["[10]","City of Chicago (2024)","Crimes 2001 to Present — Chicago Data Portal","data.cityofchicago.org/Public-Safety/Crimes-2001-to-Present/ijzp-q8t2"],
    ];
    const tbl=refs.map(([n,auth,title,pub],ri)=>[
      {text:n, options:{fontSize:9,bold:true,fill:{color:ri%2===0?C.lightbg:C.white},color:C.navy,align:"center",valign:"middle",fontFace:"Cambria"}},
      {text:auth, options:{fontSize:8.5,fill:{color:ri%2===0?C.lightbg:C.white},color:C.text,bold:true,valign:"middle",fontFace:"Cambria"}},
      {text:title, options:{fontSize:8.5,fill:{color:ri%2===0?C.lightbg:C.white},color:C.text,italic:true,valign:"middle",fontFace:"Cambria"}},
      {text:pub, options:{fontSize:8.0,fill:{color:ri%2===0?C.lightbg:C.white},color:C.muted,valign:"middle",fontFace:"Cambria"}},
    ]);
    sl.addTable(tbl,{x:0.35,y:1.18,w:12.6,h:5.55, rowH:0.52, colW:[0.5,3.0,4.9,4.2], border:{pt:0.5,color:C.ice}, fontFace:"Cambria"});

    addFooter(sl,22);

    sl.addNotes(`VIVA NOTES — Slide 22: References
Key papers to know in depth:
1. Chen & Guestrin (XGBoost): "The foundational paper for our classifier. XGBoost won 17 of 29 Kaggle challenges at the time. Introduces the regularized objective function with L1/L2 terms."
2. Ester et al. (DBSCAN): "The original DBSCAN algorithm paper from KDD 1996. Introduces eps, min_samples, core/border/noise point concepts."
3. Chawla et al. (SMOTE): "Foundational paper on synthetic minority oversampling. K=5 nearest neighbor interpolation. JAIR impact factor highly cited in ML literature."
4. Mohler et al. (Predictive Policing LAPD): "The closest real-world analogue to ACPPOS — randomized controlled trial demonstrating 8-20% crime reduction. Most important reference for motivation."
5. Boeing (OSMnx): "Reference for the library we use to download real street networks from OpenStreetMap."
6. NCRB 2022: "Official government data source — highest credibility for Indian crime statistics cited in the problem statement."

If asked to justify a reference: "Each reference directly corresponds to a component of ACPPOS — XGBoost for the classifier, DBSCAN for clustering, SMOTE for class balancing, OSMnx for routing, NCRB for the Indian deployment dataset."`);
  }

  // ═══════════════════════════════════════════════════════════════════════
  // SLIDE 23 — THANK YOU
  // ═══════════════════════════════════════════════════════════════════════
  {
    const sl = pres.addSlide();
    sl.background = {color:C.navy};
    sl.addShape(pres.shapes.OVAL,{x:-1.5,y:-1.5,w:5,h:5, fill:{color:C.blue,transparency:75}, line:{color:C.blue,transparency:75}});
    sl.addShape(pres.shapes.OVAL,{x:10.5,y:4.5,w:4.5,h:4.5, fill:{color:C.steel,transparency:80}, line:{color:C.steel,transparency:80}});
    sl.addShape(pres.shapes.OVAL,{x:5.5,y:-1.5,w:3,h:3, fill:{color:C.teal,transparency:85}, line:{color:C.teal,transparency:85}});

    sl.addText("THANK YOU", {
      x:0.5,y:1.1,w:12.3,h:1.2,
      fontSize:62,bold:true,color:C.white,fontFace:"Cambria",align:"center",charSpacing:8
    });
    sl.addShape(pres.shapes.RECTANGLE,{x:3.8,y:2.32,w:5.7,h:0.05, fill:{color:C.gold}, line:{color:C.gold}});
    sl.addText("Questions & Discussion", {
      x:0.5,y:2.42,w:12.3,h:0.62,
      fontSize:22,color:C.ice,fontFace:"Cambria",align:"center",italic:true
    });
    sl.addText("ACPPOS — AI-Driven Crime Prediction & Patrol Optimization System", {
      x:0.5,y:3.18,w:12.3,h:0.42,
      fontSize:14,bold:true,color:C.gold,fontFace:"Cambria",align:"center"
    });

    const links=[
      ["Dashboard","https://build-lilac-tau.vercel.app"],
      ["Chicago Data","data.cityofchicago.org"],
      ["NCRB India","ncrb.gov.in"],
    ];
    links.forEach(([lbl,url],i)=>{
      sl.addShape(pres.shapes.RECTANGLE,{x:1.8+i*3.35,y:3.8,w:3.1,h:0.65, fill:{color:C.blue,transparency:30}, line:{color:C.steel,transparency:40}});
      sl.addText(lbl, {x:1.8+i*3.35,y:3.8,w:3.1,h:0.28, fontSize:9.5,bold:true,color:C.gold,fontFace:"Cambria",align:"center",valign:"middle"});
      sl.addText(url, {x:1.8+i*3.35,y:4.06,w:3.1,h:0.36, fontSize:8.5,color:C.ice,fontFace:"Cambria",align:"center",valign:"middle"});
    });

    sl.addText("Priyanshu Singh  |  MCA (AI & ML)  |  Lovely Professional University  |  2025–2027", {
      x:0.5,y:4.65,w:12.3,h:0.42,
      fontSize:11,color:C.ice,fontFace:"Cambria",align:"center"
    });
    sl.addShape(pres.shapes.RECTANGLE,{x:2.0,y:5.16,w:9.3,h:0.04, fill:{color:C.steel,transparency:50}, line:{color:C.steel,transparency:50}});
    sl.addText("\"Shifting policing from reactive to proactive — one data-driven prediction at a time.\"", {
      x:0.5,y:5.28,w:12.3,h:0.55,
      fontSize:13,color:C.ice,fontFace:"Cambria",align:"center",italic:true
    });

    addFooter(sl,23);

    sl.addNotes(`VIVA NOTES — Slide 23: Thank You / Q&A
Opening for Q&A:
"Thank you for your attention. I am happy to take any questions on the methodology, implementation, results, or future scope of ACPPOS."

Top 10 questions most likely to be asked at viva — prepare answers:
1. "What is cyclical encoding and why?" → sin/cos transformation to preserve time circularity
2. "Why XGBoost over Random Forest?" → Sequential boosting, better F1 on imbalanced data
3. "Why DBSCAN over K-Means?" → Arbitrary shape clusters, auto cluster count, noise handling
4. "What is SMOTE?" → Synthetic minority oversampling by K-NN interpolation
5. "Why A* over Dijkstra?" → Haversine heuristic makes it faster (guides toward goal)
6. "How was the model evaluated?" → 80/20 stratified split, F1 as primary metric
7. "What is the risk score formula?" → 0.5×P_crime + 0.3×Density + 0.2×TimeFactor
8. "Why FastAPI over Flask?" → Async, Pydantic validation, auto-docs, faster
9. "What is the Indian dataset?" → Synthetic from NCRB aggregate stats (FIRs not public)
10. "What is the practical impact?" → Proactive patrol deployment, NCRB data activated

If asked something you don't know: "That's an excellent question. While I haven't implemented that specific aspect, based on the architecture, the approach would be [reasonable technical inference]. I acknowledge this as a potential area for further investigation."

Never say "I don't know" without following up with what you do know about the related topic.`);
  }

  // ── Write file ──────────────────────────────────────────────────────────
  await pres.writeFile({ fileName: "ACPPOS_MCA_Presentation.pptx" });
  console.log("SUCCESS: ACPPOS_MCA_Presentation.pptx written");
}

buildPres().catch(e => { console.error("FATAL:", e.message); process.exit(1); });