// Service-business demo pages: one self-contained page per row into public/demos/<slug>/index.html
// Run: node demos/gen-service.mjs        (reads demos/services.json, writes into ./public)
// Same visual language as the restaurant demos; no invented services or prices.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'public');

const heroImg = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1000&h=1400&fit=crop&dpr=1`;
const img = (id, w = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&dpr=1`;
const ar = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

const CSS = String.raw`:root{
  --ink:#171310; --ink-2:#221b16; --cream:__CREAM__; --card:__CARD__;
  --amber:__ACC__; --amber-soft:#f7e3c0; --red:__ACC2__; --muted:#7c6e61;
  --line:__LINE__; --wa:#25d366;
  --r:18px; --pad:18px;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth; -webkit-text-size-adjust:100%}
body{
  margin:0; background:var(--cream); color:var(--ink);
  font-family:Cairo,"SF Arabic","Segoe UI",Tahoma,sans-serif;
  line-height:1.7; font-size:16px;
  padding-bottom:calc(96px + env(safe-area-inset-bottom));
}
img{display:block; max-width:100%}
a{color:inherit; text-decoration:none}
h1,h2,h3{margin:0; line-height:1.25; font-weight:900; letter-spacing:-.2px}
.wrap{max-width:960px; margin-inline:auto; padding-inline:var(--pad)}

/* ---------- header ---------- */
.topbar{
  position:sticky; top:0; z-index:40;
  background:__BAR__; backdrop-filter:blur(10px); -webkit-backdrop-filter:blur(10px);
  border-bottom:1px solid __BARLINE__;
  transition:box-shadow .25s ease, background .25s ease;
}
.topbar.scrolled{box-shadow:0 6px 22px rgba(0,0,0,.28); background:__BAR__}
.topbar-in{display:flex; align-items:center; gap:10px; min-height:56px}
.brand{display:flex; align-items:center; gap:9px; color:#fff}
.brand svg{width:26px; height:26px; flex:none}
.brand b{font-size:17px; font-weight:900; letter-spacing:0}
.brand small{display:block; font-size:10.5px; font-weight:400; color:#c9b8a3; line-height:1; margin-top:2px}
.call-btn{
  margin-inline-start:auto; display:inline-flex; align-items:center; gap:7px;
  background:__CALLBG__; color:var(--amber); border:1px solid __CALLLINE__;
  padding:8px 13px; border-radius:999px; font-size:13px; font-weight:700;
}
.call-btn svg{width:15px; height:15px}

/* ---------- hero ---------- */
.hero{
  position:relative; color:#fff;
  min-height:min(92svh,720px); display:flex; align-items:flex-end;
  background:__INK__; overflow:hidden;
}
.hero .bg{
  position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:0;
  filter:saturate(1.1) contrast(1.07) brightness(.97);
}
.hero::after{
  content:""; position:absolute; inset:0; z-index:1; pointer-events:none;
  background:linear-gradient(180deg, rgba(15,11,9,.66) 0%, rgba(15,11,9,.18) 22%, rgba(15,11,9,.55) 40%, rgba(15,11,9,.86) 58%, rgba(15,11,9,.96) 76%, __INK__ 100%);
}
.hero-in{position:relative; z-index:2; width:100%; padding:40px var(--pad) 26px; text-shadow:0 1px 14px rgba(0,0,0,.45)}
.kicker{
  display:inline-flex; align-items:center; gap:7px; font-size:12px; font-weight:700;
  color:#f5c979; background:rgba(15,11,9,.55); border:1px solid rgba(232,163,61,.45);
  backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px);
  padding:5px 11px; border-radius:999px; margin-bottom:14px;
}
.kicker .dot{width:6px; height:6px; border-radius:50%; background:var(--amber); box-shadow:0 0 0 3px rgba(232,163,61,.22)}
.hero h1{font-size:clamp(40px,13vw,68px); line-height:1.02; letter-spacing:-1.6px; text-shadow:0 4px 26px rgba(0,0,0,.6)}
.hero h1.lg{font-size:clamp(31px,9.6vw,52px); letter-spacing:-1px}
.hero h1.xl{font-size:clamp(25px,7.6vw,40px); letter-spacing:-.8px}
.hero h1 span{color:var(--amber)}
.hero h1.lat{text-align:right; letter-spacing:-.8px; line-height:1.06}
.hero p.tag{margin:14px 0 0; font-size:16px; line-height:1.65; color:#f0e7db; max-width:30ch}
.hero-cta{display:flex; gap:10px; margin-top:24px; flex-wrap:wrap}
.btn{
  display:inline-flex; align-items:center; justify-content:center; gap:8px;
  min-height:48px; padding:0 20px; border-radius:999px; font-weight:700; font-size:15px;
  border:1px solid transparent; cursor:pointer;
}
.btn svg{width:18px; height:18px}
.btn-wa{background:var(--wa); color:#07301b; box-shadow:0 10px 24px rgba(37,211,102,.28)}
.btn-ghost{background:rgba(255,255,255,.08); color:#fff; border-color:rgba(255,255,255,.26)}
.hero-facts{display:flex; gap:14px; margin-top:26px; font-size:12.5px; font-weight:600; color:#f2eade; flex-wrap:wrap;
  padding:12px 15px; border:1px solid rgba(255,255,255,.16); border-radius:14px;
  background:rgba(255,255,255,.07); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px)}
.hero-facts span{display:inline-flex; align-items:center; gap:6px}
.hero-facts span + span{padding-inline-start:14px; border-inline-start:1px solid rgba(255,255,255,.16)}
.hero-facts svg{width:14px; height:14px; color:var(--amber)}

@media (prefers-reduced-motion: no-preference){
  .hero .bg{animation:heroZoom 2.2s cubic-bezier(.2,.7,.2,1) both}
  @keyframes heroZoom{from{transform:scale(1.09)}to{transform:scale(1)}}
  section.reveal{opacity:0; transform:translateY(18px);
    transition:opacity .8s ease, transform .8s cubic-bezier(.2,.7,.2,1)}
  section.reveal.in{opacity:1; transform:none}
}

/* ---------- sections ---------- */
section{padding:52px 0}
.sec-head{position:relative; margin-bottom:26px; padding-bottom:14px}
.sec-head::after{content:""; position:absolute; inset-inline-start:0; bottom:0; width:54px; height:3px; border-radius:2px; background:var(--amber)}
.sec-head .eyebrow{font-size:11.5px; font-weight:700; letter-spacing:.14em; color:var(--red); text-transform:uppercase}
.sec-head h2{font-size:clamp(25px,6.8vw,36px); margin-top:7px; letter-spacing:-.6px}
.sec-head p{margin:8px 0 0; color:var(--muted); font-size:14.5px; max-width:46ch}

/* ---------- menu ---------- */
.tabs{display:flex; gap:8px; overflow-x:auto; padding-bottom:4px; margin-bottom:18px; scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tab{
  flex:none; border:1px solid var(--line); background:#fff; color:#4a3f35;
  padding:9px 17px; border-radius:999px; font:inherit; font-size:14px; font-weight:700; cursor:pointer;
  transition:.2s;
}
.tab[aria-selected="true"]{background:var(--ink); color:#fff; border-color:var(--ink)}
.panel[hidden]{display:none}
.menu-list{display:grid; gap:0; margin:0; padding:0; list-style:none}
.item{
  display:grid; grid-template-columns:minmax(0,1fr) auto; gap:0 12px;
  padding:16px 0; border-bottom:1px solid var(--line);
}
.item:last-child{border-bottom:none}
.item-main{min-width:0}
.item h3{font-size:16px; font-weight:800; display:flex; align-items:baseline; gap:8px}
.dots{flex:1; min-width:16px; border-bottom:1.5px dotted var(--line); transform:translateY(-4px)}
.item p{margin:6px 0 0; font-size:13px; color:var(--muted); line-height:1.6; max-width:44ch}
.badge{
  font-size:10px; font-weight:700; color:var(--red); background:__BADGEBG__;
  border:1px solid __BADGELINE__; padding:1px 7px; border-radius:999px; letter-spacing:0;
}
.price{
  flex:none; font-weight:900; font-size:16.5px; color:var(--ink); white-space:nowrap;
  font-variant-numeric:tabular-nums; align-self:start;
}
.price small{font-size:11px; font-weight:400; color:var(--muted); margin-inline-start:3px}
.menu-note{
  margin-top:16px; font-size:12.5px; color:var(--muted); background:__NOTEBG__;
  border:1px dashed var(--line); border-radius:12px; padding:11px 14px;
}

/* ---------- gallery ---------- */
.gallery{display:grid; grid-template-columns:repeat(2,1fr); gap:10px}
.shot{margin:0; position:relative; border-radius:14px; overflow:hidden; background:#e9dfd1; aspect-ratio:1/1}
.shot img{width:100%; height:100%; object-fit:cover; transition:transform .5s ease}
.shot:first-child{grid-column:1/-1; aspect-ratio:16/10}
.shot figcaption{
  position:absolute; inset-inline:0; bottom:0; padding:26px 12px 9px;
  font-size:12px; font-weight:700; color:#fff;
  background:linear-gradient(180deg,transparent,rgba(10,7,5,.78));
}

/* ---------- hours ---------- */
.hours{background:var(--ink); color:#f3ebe0; border-radius:0}
.hours .wrap{display:grid; gap:18px}
.hours h2{font-size:clamp(24px,6.6vw,32px)}
.hours .eyebrow{color:var(--amber)}
.hours-card{
  background:rgba(255,255,255,.045); border:1px solid rgba(232,163,61,.22);
  border-radius:var(--r); padding:6px 16px;
}
.hrow{display:flex; justify-content:space-between; gap:12px; padding:12px 0; font-size:14.5px}
.hrow + .hrow{border-top:1px solid rgba(255,255,255,.08)}
.hrow b{font-weight:700}
.hrow span{color:#c9b8a3; font-variant-numeric:tabular-nums}
.status{
  display:inline-flex; align-items:center; gap:7px; font-size:12.5px; font-weight:700;
  padding:6px 12px; border-radius:999px; margin-top:4px; width:fit-content;
}
.status.open{color:#9ef0bd; background:rgba(37,211,102,.12); border:1px solid rgba(37,211,102,.35)}
.status.closed{color:#ffb4a8; background:rgba(177,55,44,.16); border:1px solid rgba(177,55,44,.4)}
.status .dot{width:7px; height:7px; border-radius:50%; background:currentColor}

/* ---------- location ---------- */
.loc{display:grid; gap:14px}
.loc-card{
  background:var(--card); border:1px solid var(--line); border-radius:var(--r); padding:18px;
  display:grid; gap:14px;
}
.loc-line{display:flex; gap:11px; align-items:flex-start; font-size:14px}
.loc-line svg{width:19px; height:19px; color:var(--red); flex:none; margin-top:3px}
.loc-line b{display:block; font-size:14.5px}
.loc-line span{color:var(--muted); font-size:13px}
.loc-actions{display:flex; gap:9px; flex-wrap:wrap}
.btn-outline{border-color:var(--ink); color:var(--ink); background:transparent; min-height:44px; font-size:14px}
.btn-dark{background:var(--ink); color:#fff; min-height:44px; font-size:14px}

/* ---------- footer ---------- */
footer{background:__FOOTBG__; color:#a2937f; padding:34px 0 30px; font-size:13px}
.foot-in{display:grid; gap:14px; justify-items:center; text-align:center}
.foot-brand{display:flex; align-items:center; gap:8px; color:#fff; font-weight:900; font-size:16px}
.foot-brand svg{width:22px; height:22px; color:var(--amber)}
.socials{display:flex; gap:10px}
.socials a{
  width:40px; height:40px; border-radius:50%; display:grid; place-items:center;
  background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.1);
}
.socials svg{width:17px; height:17px; color:#e8dcc9}
.foot-note{font-size:11.5px; color:#6f6255; line-height:1.6}

/* ---------- sticky whatsapp ---------- */
.fab{
  position:fixed; inset-inline:14px; bottom:calc(14px + env(safe-area-inset-bottom)); z-index:60;
  display:flex; align-items:center; justify-content:center; gap:9px;
  height:56px; border-radius:999px; background:var(--wa); color:#06301a;
  font-weight:900; font-size:16px; box-shadow:0 12px 30px rgba(0,0,0,.3), 0 0 0 1px rgba(0,0,0,.05);
  transition:transform .18s ease, box-shadow .18s ease;
}
.fab svg{width:22px; height:22px}
.fab:active{transform:scale(.98)}
.fab::before{
  content:""; position:absolute; inset:0; border-radius:inherit;
  box-shadow:0 0 0 0 rgba(37,211,102,.55); animation:pulse 2.6s ease-out infinite;
}
@keyframes pulse{
  0%{box-shadow:0 0 0 0 rgba(37,211,102,.5)}
  70%{box-shadow:0 0 0 16px rgba(37,211,102,0)}
  100%{box-shadow:0 0 0 0 rgba(37,211,102,0)}
}
@media (prefers-reduced-motion:reduce){
  .fab::before{animation:none}
  html{scroll-behavior:auto}
}

/* ---------- larger screens ---------- */
@media (min-width:720px){
  body{padding-bottom:0}
  .fab{inset-inline:auto; inset-inline-start:24px; width:auto; padding:0 26px; bottom:24px}
  .gallery{grid-template-columns:repeat(3,1fr)}
  .shot:first-child{grid-column:span 2; aspect-ratio:16/11}
  .menu-list{grid-template-columns:1fr 1fr; gap:12px}
  .hero-in{padding-bottom:34px}
  .hero h1{font-size:clamp(56px,5.4vw,76px)}
  .hero h1.lg{font-size:clamp(44px,4.2vw,60px)}
  .hero h1.xl{font-size:clamp(36px,3.4vw,50px)}
  .hero p.tag{font-size:17px; max-width:34ch}
}`;

const ICON = {
  CLOCK: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  TRUCK: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 7h11v8H3z"/><path d="M14 10h4l3 3v2h-7z"/><circle cx="7" cy="17" r="1.6"/><circle cx="17" cy="17" r="1.6"/></svg>',
  STAR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m12 3 2.6 5.4 5.9.8-4.3 4.2 1 5.9L12 16.5 6.8 19.3l1-5.9L3.5 9.2l5.9-.8L12 3Z"/></svg>',
  PHONE: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.2.4 2.4.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.4 0 .8-.2 1l-2.3 2.2Z"/></svg>',
  PIN: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  WA: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.2 1.2-1.7 1.2-.5.1-1 .1-1.7-.1-1.9-.7-3.9-2.3-5.1-4.5-.4-.7-.6-1.4-.5-2 0-.5.4-1 .7-1.2.2-.2.4-.2.6-.2h.4c.2 0 .4 0 .5.4l.7 1.7c.1.2 0 .4-.1.5l-.4.5c-.1.2-.2.3 0 .5.4.7 1.6 1.9 2.5 2.3.2.1.3.1.5-.1l.6-.7c.1-.2.3-.2.5-.1l1.6.8c.2.1.3.2.3.3.1.2 0 .8-.1 1.1Z"/></svg>',
  FLAME: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2c.6 3.2-.6 4.6-2 6.2C8.3 10.2 7 11.8 7 14.2 7 17.4 9.2 20 12.2 20c3.2 0 5.4-2.4 5.4-5.4 0-1.9-.9-3.4-2-4.6-.6 1-1.3 1.6-2 1.9.5-2.6-.3-5.6-1.6-7.4-.5-.7-1-1.3-1-2.5Z" fill="#e8a33d"/><path d="M12 20c-1.7 0-3-1.3-3-3 0-1.9 1.4-2.8 2.2-4.2.5.9 1.1 1.4 1.8 2.1.7.7 1 .7 1 2.1 0 1.7-1.3 3-2 3Z" fill="#b1372c"/></svg>',
  IG: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>',
  TT: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3h-2.6v11.2a2.4 2.4 0 1 1-1.9-2.3V9.2A5 5 0 1 0 16.5 14V8.4c.9.8 2 1.3 3.3 1.3V7.1a3.3 3.3 0 0 1-3.3-3.3Z"/></svg>',
  FB: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-2.9h-2.8V9.3c0-.8.2-1.4 1.5-1.4h1.4V5.3c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.1H8v2.9h2.5v7h3Z"/></svg>',
};


const ICON2 = {
  SCISSOR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.6 20 18M8.2 16.4 20 6"/></svg>',
  TOOTH: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4c2.2 0 2.6 1.2 4.4 1.2 1.8 0 2.8 1.3 2.8 3.2 0 2.4-1 3.4-1.4 5.6-.3 1.7-.3 4.4-1.8 4.4-1.4 0-1.4-2.4-1.8-3.8-.2-.8-.6-1.3-1.2-1.3s-1 .5-1.2 1.3c-.4 1.4-.4 3.8-1.8 3.8-1.5 0-1.5-2.7-1.8-4.4C8.8 11.8 7.8 10.8 7.8 8.4c0-1.9 1-3.2 2.8-3.2C11.4 5.2 11.8 4 12 4Z"/></svg>',
  CAR: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 15h18M5 15l1.6-5.2A2 2 0 0 1 8.5 8h7a2 2 0 0 1 1.9 1.8L19 15"/><circle cx="7.5" cy="17.5" r="1.6"/><circle cx="16.5" cy="17.5" r="1.6"/></svg>',
};

const FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Crect width='24' height='24' rx='5' fill='%23120e0b'/%3E%3Cpath d='M12 4c.6 2.6-.5 3.7-1.7 5C9.2 10.2 8.2 11.5 8.2 13.4 8.2 16 10 18 12.2 18c2.6 0 4.4-2 4.4-4.4 0-1.6-.7-2.8-1.6-3.8-.5.8-1 1.3-1.6 1.6.4-2.1-.2-4.6-1.4-6.1Z' fill='%23e8a33d'/%3E%3C/svg%3E";

const PALETTES = [
  { ink: "#171210", cream: "#fbf6ee", card: "#fffdf9", line: "#e7dccb", accent: "#e8a33d", accent2: "#b1372c" },
  { ink: "#241a13", cream: "#faf7f2", card: "#fffefb", line: "#e8e0d4", accent: "#b0703f", accent2: "#3f6b52",
    bar: "rgba(36,26,19,.88)", barline: "rgba(176,112,63,.2)", callbg: "rgba(176,112,63,.14)",
    callline: "rgba(176,112,63,.38)", badgebg: "#f3ece3", badgeline: "#e4d8c9", notebg: "#f4efe7", footbg: "#1a130e" },
  { ink: "#1a1410", cream: "#fdf8f0", card: "#fffdf8", line: "#ece1d1", accent: "#d9762f", accent2: "#2f6b4f",
    bar: "rgba(26,20,16,.86)", barline: "rgba(217,118,47,.22)", callbg: "rgba(217,118,47,.14)",
    callline: "rgba(217,118,47,.4)", badgebg: "#fdeee2", badgeline: "#f6d8bf", notebg: "#f7efe4", footbg: "#14100d" },
  { ink: "#0f2a30", cream: "#f7f6f2", card: "#fffefb", line: "#dfe3df", accent: "#2b8a8a", accent2: "#c8843f",
    bar: "rgba(15,42,48,.86)", barline: "rgba(43,138,138,.25)", callbg: "rgba(43,138,138,.14)",
    callline: "rgba(43,138,138,.4)", badgebg: "#eaf4f2", badgeline: "#cfe4e0", notebg: "#eef2ef", footbg: "#0b2026" },
  { ink: "#1c1526", cream: "#f8f6f9", card: "#fffdfe", line: "#e6dfe8", accent: "#9c5f8f", accent2: "#c07b4a",
    bar: "rgba(28,21,38,.86)", barline: "rgba(156,95,143,.25)", callbg: "rgba(156,95,143,.16)",
    callline: "rgba(156,95,143,.4)", badgebg: "#f6edf4", badgeline: "#e8d5e4", notebg: "#f3eef3", footbg: "#150f1c" },
  { ink: "#141414", cream: "#fbf8f4", card: "#fffdfb", line: "#e9e2d8", accent: "#c9a227", accent2: "#7a4b2a",
    bar: "rgba(20,20,20,.87)", barline: "rgba(201,162,39,.24)", callbg: "rgba(201,162,39,.14)",
    callline: "rgba(201,162,39,.4)", badgebg: "#f8f0da", badgeline: "#ecdfba", notebg: "#f5f1e8", footbg: "#101010" },
];

// ---------------------------------------------------------------- kinds
const KINDS = {
  care: {
    label: "خدمات", svcTitle: "الخدمات", svcIcon: "SCISSOR",
    tagline: (area) => `حلاقة وعناية في ${area}`,
    photos: ["9992819", "32329615", "8867400", "7922651", "5368632"],
    facts: (area) => ["مواعيد بترتيب مسبق", "في " + area, "أسعار عند الطلب"],
    note: "الصفحة دي عرض تجريبي لشكل الموقع — الخدمات والأسعار بتتأكد من المكان نفسه.",
  },
  clinic: {
    label: "العيادة", svcTitle: "الخدمات", svcIcon: "TOOTH",
    tagline: (area) => `عيادة في ${area}`,
    photos: ["5622235", "4269265", "19879741", "33394245"],
    facts: (area) => ["حجز مسبق", "في " + area, "أسعار عند الطلب"],
    note: "الصفحة دي عرض تجريبي لشكل الموقع — الخدمات والأسعار والمواعيد بتتأكد من العيادة.",
  },
  auto: {
    label: "خدمة سيارات", svcTitle: "الخدمات", svcIcon: "CAR",
    tagline: (area) => `غسيل وعناية بالسيارات في ${area}`,
    photos: ["29922284", "17029940", "37809565", "31389821", "8478259"],
    facts: (area) => ["داخل " + area, "أسعار عند الطلب", "تحتاج حجز؟ كلمنا"],
    note: "الصفحة دي عرض تجريبي لشكل الموقع — الخدمات والأسعار بتتأكد من المغسلة.",
  },
};


const EXTRA_CSS = `
.svc-wrap{margin-top:18px}
.svc-card{background:var(--card); border:1px solid var(--line); border-radius:var(--r); padding:22px 18px; text-align:center}
.svc-card .big{font-size:22px; font-weight:900; margin-bottom:6px}
.svc-card p{margin:0 auto; max-width:32ch; color:var(--muted); font-size:15px}
.svc-btns{display:flex; flex-direction:column; gap:10px; margin-top:16px}
.svc-ask svg{width:20px; height:20px; flex:0 0 auto}
.svc-ask{display:flex; align-items:center; justify-content:center; gap:8px; padding:14px 18px; border-radius:999px;
  white-space:nowrap; background:var(--wa); color:#08210f; font-weight:900; font-size:15px}
@media (min-width:560px){.svc-btns{flex-direction:row; justify-content:center}}
.svc-ask.call{background:var(--card); border:1px solid var(--line); color:var(--ink)}
.hours-row{display:flex; justify-content:space-between; gap:12px; padding:10px 0; border-bottom:1px dashed var(--line); font-size:15px}
.hours-row:last-child{border-bottom:0}
.hours-row b{font-weight:700}
.dir-card{background:var(--card); border:1px solid var(--line); border-radius:var(--r); padding:20px 18px}
.dir-card .area{font-weight:900; font-size:18px; margin-bottom:4px}
.dir-card p{margin:0 0 14px; color:var(--muted); font-size:15px}
.dir-btn{display:inline-flex; align-items:center; gap:8px; padding:12px 18px; border-radius:999px;
  border:1px solid var(--line); background:var(--cream); font-weight:900; font-size:15px}
.price-on-req{color:var(--muted); font-weight:700; font-size:14px}
`;


const waLink = (phone, brand) =>
  `https://wa.me/${phone}?text=${encodeURIComponent("أهلاً، عايز أستفسر عن خدمات " + brand)}`;
const telLink = (phone) => `tel:+${phone}`;
const phonePretty = (p) => p.replace(/^20/, "0").replace(/(\d{4})(\d{3})(\d{4})/, "$1 $2 $3");

function build(r) {
  const k = KINDS[r.kind];
  const pal = PALETTES[r.pal % PALETTES.length];
  const area = r.city;
  const isLatin = /[A-Za-z]/.test(r.brand) && !/[\u0600-\u06FF]/.test(r.brand);
  const photos = r.photos && r.photos.length ? r.photos : k.photos;
  const hero = photos[0];
  const hasPhone = /^20\d{10}$/.test(String(r.phone || "").trim());
  const wa = hasPhone ? waLink(r.phone, r.brand) : "";
  const tel = hasPhone ? telLink(r.phone) : "";
  const phoneDisp = hasPhone ? phonePretty(r.phone) : "";
  const svc = Array.isArray(r.services) ? r.services.filter((s) => s && s.name) : [];
  const anyPrice = svc.some((s) => typeof s.price === "number");
  const hours = Array.isArray(r.hours) ? r.hours.filter((h) => h && h.day) : [];

  const css = CSS
    .replace(/__INK__/g, pal.ink).replace(/__CREAM__/g, pal.cream).replace(/__CARD__/g, pal.card)
    .replace(/__ACC__/g, pal.accent).replace(/__ACC2__/g, pal.accent2).replace(/__LINE__/g, pal.line)
    .replace(/__BAR__/g, pal.bar || "rgba(18,14,11,.86)")
    .replace(/__BARLINE__/g, pal.barline || "rgba(232,163,61,.18)")
    .replace(/__CALLBG__/g, pal.callbg || "rgba(232,163,61,.14)")
    .replace(/__CALLLINE__/g, pal.callline || "rgba(232,163,61,.4)")
    .replace(/__BADGEBG__/g, pal.badgebg || "#fdece9")
    .replace(/__BADGELINE__/g, pal.badgeline || "#f6d3cd")
    .replace(/__NOTEBG__/g, pal.notebg || "#f6efe3")
    .replace(/__FOOTBG__/g, pal.footbg || "#100d0b");

  const facts = k.facts(area).map((t, i) =>
    `<span>${i === 0 ? ICON.CLOCK : i === 1 ? ICON.PIN : ICON.STAR}${t}</span>`).join("\n        ");

  const svcRows = svc.map((s) => {
    const price = typeof s.price === "number"
      ? `<div class="price">${ar(s.price)}<small>ج.م</small></div>`
      : `<div class="price price-on-req">عند الطلب</div>`;
    return `          <li class="item"><div class="item-main"><h3>${s.name}${s.note ? ` <span class="badge">${s.note}</span>` : ""}<span class="dots"></span></h3>${s.desc ? `<p>${s.desc}</p>` : ""}</div>${price}</li>`;
  }).join("\n");

  const svcBlock = svc.length
    ? `<ul class="menu-list">\n${svcRows}\n      </ul>
      ${anyPrice ? "" : `<p class="menu-note"><b>الأسعار عند الطلب</b> — مفيش أسعار منشورة للمكان ده، فبنكتب «عند الطلب» بدل ما نخترع رقم.</p>`}`
    : `<div class="svc-card">
        <div class="big">الأسعار عند الطلب</div>
        <p>مفيش قائمة خدمات وأسعار منشورة للمكان ده. بنحط الحقيقة مش أرقام مخترعة — كلمنا ونبعتلك الخدمات والأسعار الرسمية.</p>
        ${hasPhone ? `<div class="svc-btns"><a class="svc-ask" href="${wa}" target="_blank" rel="noopener">${ICON.WA} اسأل على واتساب</a>
        <a class="svc-ask call" href="${tel}">${ICON.PHONE} اتصل</a></div>` : `<p style="margin-top:14px"><b>الأرقام والخدمات بتتأكد من المكان مباشرة.</b></p>`}
      </div>`;

  const hoursBlock = hours.length
    ? hours.map((h) => `<div class="hours-row"><b>${h.day}</b><span>${h.time || "كلمنا للتأكيد"}</span></div>`).join("\n        ")
    : `<div class="hours-row"><b>المواعيد</b><span>كلمنا نتأكدلك ميعاد النهاردة</span></div>
        <div class="hours-row"><b>الحجز</b><span>${hasPhone ? "واتساب أو تليفون" : "من المكان مباشرة"}</span></div>`;

  const mapUrl = `https://maps.google.com/?q=${encodeURIComponent(r.brand + " " + area)}`;

  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${r.brand} | ${r.business_type} في ${area}</title>
<meta name="description" content="${r.brand} — ${k.tagline(area)}${hasPhone ? " كلمنا على واتساب." : ""}">
<meta name="theme-color" content="${pal.ink}">
<meta property="og:type" content="website">
<meta property="og:title" content="${r.brand} | ${r.business_type}">
<meta property="og:description" content="${k.tagline(area)}">
<meta property="og:image" content="${img(hero, 1200)}">
<link rel="icon" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://images.pexels.com">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;700;900&display=swap" rel="stylesheet">
<link rel="preload" as="image" href="${img(hero, 1200)}" fetchpriority="high">
<style>${css}${EXTRA_CSS}</style>
</head>
<body>

<header class="topbar" id="topbar">
  <div class="wrap topbar-in">
    <a class="brand" href="#top" aria-label="${r.brand} - الرئيسية">
      ${ICON2[k.svcIcon]}
      <span><b>${r.brand}</b><small>${r.business_type}</small></span>
    </a>
    ${hasPhone ? `<a class="call-btn" href="${tel}" aria-label="اتصل">${ICON.PHONE} اتصل</a>` : ""}
  </div>
</header>

<main id="top">
  <section class="hero">
    <img class="bg" src="${heroImg(hero)}" alt="${r.business_type} في ${r.brand}" width="800" height="1200" fetchpriority="high" decoding="async">
    <div class="wrap hero-in">
      <span class="kicker"><span class="dot"></span> ${r.business_type} · ${area}</span>
      <h1 class="${r.brand.length > 15 ? "xl" : r.brand.length > 11 ? "lg" : ""}${isLatin ? " lat" : ""}"${isLatin ? ' dir="ltr"' : ""}>${r.brand}</h1>
      <p class="tag">${k.tagline(area)}</p>
      <div class="hero-cta">
        ${hasPhone ? `<a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${ICON.WA} كلمنا واتساب</a>
        <a class="btn btn-ghost" href="#services">الخدمات والأسعار</a>` : `<a class="btn btn-wa" href="#services">الخدمات والأسعار</a>`}
      </div>
      <div class="hero-facts">
        ${facts}
      </div>
    </div>
  </section>

  <section id="services">
    <div class="wrap">
      <div class="sec-head">
        <div class="eyebrow">${k.label}</div>
        <h2>${k.svcTitle} والأسعار</h2>
        <p>${svc.length ? "الخدمات المتاحة، والسعر جنب كل خدمة." : "الخدمات المتاحة — والأسعار بنبعتها بالطلب."}</p>
      </div>
      <div class="svc-wrap">
      ${svcBlock}
      </div>
    </div>
  </section>

  <section class="hours" id="hours">
    <div class="wrap">
      <div>
        <div class="sec-head">
          <div class="eyebrow">مواعيد العمل</div>
          <h2>${hours.length ? "المواعيد" : "المواعيد بالتواصل"}</h2>
        </div>
      </div>
      <div class="hours-card">
        ${hoursBlock}
      </div>
    </div>
  </section>

  <section id="location">
    <div class="wrap">
      <div class="sec-head">
        <div class="eyebrow">مكاننا</div>
        <h2>تعالى فين؟</h2>
      </div>
      <div class="loc">
        <div class="loc-card">
          <div class="loc-line">${ICON.PIN}<div><b>${r.brand}</b><span>${area}</span></div></div>
          ${hasPhone ? `<div class="loc-line">${ICON.PHONE}<div><b dir="ltr">${phoneDisp}</b><span>واتساب وتليفون</span></div></div>` : ""}
          <div class="loc-actions">
            <a class="btn btn-dark" href="${mapUrl}" target="_blank" rel="noopener">الاتجاهات على الخريطة</a>
            ${hasPhone ? `<a class="btn btn-outline" href="${tel}">اتصل بينا</a>` : ""}
          </div>
        </div>
      </div>
    </div>
  </section>
</main>

<footer>
  <div class="wrap foot-in">
    <div class="foot-brand">${ICON2[k.svcIcon]} ${r.brand}</div>
    <div class="socials">
      ${hasPhone ? `<a href="${wa}" target="_blank" rel="noopener" aria-label="واتساب">${ICON.WA}</a>` : ""}
    </div>
    <div class="foot-note">
      ${area}${hasPhone ? " · " + phoneDisp : ""}<br>
      ${k.note}
    </div>
  </div>
</footer>

${hasPhone ? `<div class="fab"><a class="btn btn-wa" href="${wa}" target="_blank" rel="noopener">${ICON.WA} واتساب</a></div>` : ""}

<script>
(function(){
  var tb=document.getElementById('topbar');
  addEventListener('scroll',function(){ tb&&tb.classList.toggle('scrolled',scrollY>40); },{passive:true});
  try{
    var els=document.querySelectorAll('section');
    if('IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
      els.forEach(function(s){io.observe(s);});
    }
  }catch(e){}
})();
</script>
</body>
</html>
`;
}

const ROWS = JSON.parse(fs.readFileSync(path.join(ROOT, "demos", "services.json"), "utf8"));
fs.mkdirSync(path.join(OUT, "demos"), { recursive: true });
let n = 0;
for (const r of ROWS) {
  const dir = path.join(OUT, "demos", r.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), build(r), "utf8");
  n++;
}
console.log(`generated ${n} service demos into ${OUT}/demos`);

// also list the service demos on the demos index page (gen.mjs writes the restaurant list)
const IDX = path.join(OUT, 'demos', 'index.html');
if (fs.existsSync(IDX)) {
  const items = ROWS.map((r) => `<li><a href="demos/${r.slug}/">${r.brand}</a> — ${r.business_type} · ${r.city}</li>`).join('\n');
  let html = fs.readFileSync(IDX, 'utf8');
  if (!html.includes('id="services"')) {
    html = html.replace('</body>', `<h2 id="services" style="margin-top:2.5em">ديمو الأنشطة والخدمات</h2><ul>\n${items}\n</ul>\n</body>`);
    fs.writeFileSync(IDX, html, 'utf8');
    console.log(`listed ${ROWS.length} service demos on the demos index`);
  }
}
