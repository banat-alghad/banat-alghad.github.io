/* ============================================================
   تجربة الرحلة — آلية متابعة تنفيذ الخطة التشغيلية
   عرض سردي بالتمرير. كل الأرقام تُحسب من مصدر البيانات (eff / metrics)،
   ولا توجد هنا حقول إدخال: الإدارة في مساحة #admin المستقلة.
   ============================================================ */
{
const X = window.XP = {};
const G = window.gsap, ST = window.ScrollTrigger;
if (G && ST) G.registerPlugin(ST);
// تجاهل تغيّر ارتفاع الشاشة حين يظهر شريط عنوان الجوال ويختفي (كان يعيد حساب المشاهد المثبتة فتقفز الصفحة)
if (ST) ST.config({ ignoreMobileResize: true });
const RM = matchMedia("(prefers-reduced-motion: reduce)");
const MO = () => !RM.matches && !!(G && ST);
const WIDE = () => innerWidth >= 900;
/* نسخة الاستضافة العامة: تُخفى روابط مساحة فريق العمل (يفعّلها وسم meta في index.html) */
const PUBLIC = !!document.querySelector('meta[name="ghad-public"]');
const showAdmin = () => !PUBLIC && canWrite();
const xp = document.getElementById("xp"), story = document.getElementById("story"), nav = document.getElementById("xnav"), app = document.getElementById("app"), tourEl = document.getElementById("xtour");

const SC = [
  { id: "home", t: "الافتتاحية", s: "الافتتاحية", i: "home" },
  { id: "numbers", t: "الخطة بلغة الأرقام", s: "الأرقام", i: "gauge" },
  { id: "goals", t: "من الهدف إلى البرنامج", s: "الأهداف", i: "atlas" },
  { id: "follow", t: "كيف نتابع؟", s: "المتابعة", i: "cycle" },
  { id: "programs", t: "عالم البرامج التشغيلية", s: "البرامج", i: "wall" },
  { id: "year", t: "ذاكرة العام", s: "ذاكرة العام", i: "timeline" },
  { id: "fingerprint", t: "بصمة الأداء المدرسي", s: "البصمة", i: "finger" },
  { id: "evidence", t: "أطلس الشواهد", s: "الشواهد", i: "folder" },
  { id: "improve", t: "من النتائج إلى التحسين", s: "التحسين", i: "route" },
  { id: "closing", t: "الختام", s: "الختام", i: "seal" }
];
X.scenes = SC.map(s => ({ id: s.id, t: s.t, i: s.i }));

/* مراحل المتابعة — صياغة مقترحة تنتظر اعتماد مديرة المدرسة */
const FLOW = [
  { t: "التخطيط", i: "plan", a: "تثبيت البرامج وأهدافها ومؤشراتها ومستهدفاتها ومسؤولاتها كما وردت في بطاقات الخطة", r: "فريق الخطة التشغيلية", tl: "بطاقات البرامج في الخطة · سجل الأساس الرقمي", o: "سجل أساس موثق لكل برنامج" },
  { t: "التنفيذ", i: "play", a: "تنفيذ البرنامج وفق إجراءاته وموارده ومواعيده المحددة في بطاقته", r: "مسؤولة البرنامج والجهات المساندة", tl: "الخطة الزمنية · المتطلبات والموارد", o: "برنامج منفذ قابل للتوثيق" },
  { t: "الرصد والمتابعة", i: "monitor", a: "تحديث الحالة وإرفاق الشواهد في مواعيد المتابعة دون الكتابة فوق السجل السابق", r: "مسؤولات البرامج", tl: "سجل المتابعة المؤرخ · أطلس الشواهد", o: "سجل متابعة مؤرخ ومحفوظ" },
  { t: "القياس والتحليل", i: "gauge", a: "تسجيل نسب تحقق المؤشرات، ومقارنة الفعلي بالمستهدف عند تطابق الوحدة والتعريف فقط", r: "فريق الخطة التشغيلية", tl: "مؤشرات الخطة · أدوات قياس الأثر", o: "قراءة أداء قابلة للتحقق" },
  { t: "المراجعة", i: "seal", a: "مراجعة صحة القياسات وكفاية الأدلة، ثم اعتماد النتائج ونشرها", r: "مديرة المدرسة وفريق الخطة", tl: "محاضر الاجتماعات · سجل الاعتماد", o: "نتائج معتمدة ومنشورة" },
  { t: "التحسين المستمر", i: "cycle", a: "تحويل النتائج إلى إجراء تطويري بمسؤولة وموعد، ثم إعادة القياس وقرار الإغلاق أو الاستمرار", r: "فريق الخطة ومسؤولة البرنامج", tl: "غرفة القرار · إعادة القياس", o: "أثر محدّث وممارسة مستدامة" }
];
const CLOSE_TXT = "نخطط بوعي، ونتابع بمنهجية، ونقيس لنرتقي، ونطوّر لنصنع أثرًا مستدامًا.";

let admin = false, built = false, sig = "", cur = "home", storyN = null, savedY = 0, firstRoute = true, introDone = false, pendingFrom = null, tourI = null, gal = null, ioList = [];

/* ===== أدوات ===== */
const W = (t, c = "xw") => esc(t).split(/\s+/).filter(Boolean).map((w, i) => `<span class="${c}" style="--i:${i}"><span>${w}</span></span>`).join(" ");
const NR = `<span class="x-nr">لم يسجل بعد</span>`;
const PEND = t => `<span class="x-pend">${esc(t || "يُستكمل")}</span>`;
const stK = s => EXEC.has(s) ? "ex" : s === "confirm" ? "cf" : s === "unset" ? "un" : s === "hidden" ? "hd" : "pl";
const chip = s => `<span class="x-stt ${stK(s)}"><i></i>${esc(STATUS[s] || s)}</span>`;
const accEv = e => (isEvaluator() ? e.ev : e.ev.filter(x => x.review === "accepted")).filter(() => tourI === null || TOUR[tourI][0] !== "evidence" || e.approved);
const today = TODAY_H ? hd(TODAY_H) : null;
const fmtN = (v, d = 0) => AR(d ? (Math.round(v * 10 ** d) / 10 ** d).toFixed(d).replace(/\.0+$/, "") : Math.round(v));
const svgEl = (w, h, cls, inner) => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`;
function observe(els, fn, opt) { const o = new IntersectionObserver(es => es.forEach(e => fn(e.target, e.isIntersecting, e)), opt); els.forEach(el => o.observe(el)); ioList.push(o); return o; }

function snapshot() {
  const m = metrics(P), E = new Map(m.E.map(([p, e]) => [p.n, e]));
  const acc = P.filter(p => accEv(E.get(p.n)).length).length;
  const dom = DOMAINS.map(d => ({ d, n: P.filter(p => p.domain === d).length, ex: P.filter(p => p.domain === d && EXEC.has(E.get(p.n).status)).length }));
  const leads = new Set(P.map(p => leadName(p.lead))).size;
  return { m, E, acc, dom, leads };
}

/* ===== «أثر يتشكّل»: طبقات حريرية وكلمات شبحية لكل مشهد ===== */
const DOM_T = { "نواتج التعلم": "t1", "الإدارة المدرسية": "t2", "البيئة المدرسية": "t3", "التعليم والتعلم": "t4" };
const DOM_W = { "نواتج التعلم": "نواتج", "الإدارة المدرسية": "إدارة", "البيئة المدرسية": "بيئة", "التعليم والتعلم": "تعلّم" };
/* خلفية المشهد: حقول لونية ضبابية بسرعات مختلفة + كلمة أو رقم كبير شفاف */
const bg = (cls, ghost) => `<div class="x-bg ${cls}" aria-hidden="true"><i class="silk s1" data-speed=".55"></i><i class="silk s2" data-speed=".25"></i><i class="silk s3" data-speed=".8"></i>${ghost ? `<span class="x-ghost" data-speed=".4">${ghost}</span>` : ""}</div>`;
/* غلاف البرنامج: تكوين طباعي من مجاله ورقمه وأيقونته، بلا أشكال هندسية */
function coverArt(p) {
  const v = p.n % 3, a = (p.n * 37) % 55 + 15, b = (p.n * 53) % 45 + 35, c = (p.n * 29) % 50 + 25;
  return `<div class="x-art ${DOM_T[p.domain] || "t1"} v${v}" style="--a:${a}%;--b:${b}%;--c:${c}%" aria-hidden="true"><i class="f1"></i><i class="f2"></i><i class="f3"></i><span class="x-art-w">${esc(DOM_W[p.domain] || "")}</span><span class="x-art-no">${AR(p.n)}</span><span class="x-art-ic">${ic(p.icon)}</span></div>`;
}
function glimpses(D) {
  const L = [...P.filter(p => D.E.get(p.n).kpiPct != null), ...P.filter(p => D.E.get(p.n).kpiPct == null && EXEC.has(D.E.get(p.n).status))].slice(0, 12);
  return L.map((p, i) => { const e = D.E.get(p.n); return `<div class="x-gl-card" data-i="${i}">${coverArt(p)}<div class="x-gl-b"><small>برنامج ${AR(p.n)} · ${esc(p.domain)}</small><b>${esc(p.name)}</b><span>${e.kpiPct != null ? `<em>${pct(e.kpiPct)}</em> نسبة التحقق المسجلة` : esc(STATUS[e.status] || "")}</span></div></div>`; }).join("");
}
function sHome(D) {
  const { m } = D;
  const facts = [[m.N, "برنامجًا تشغيليًا", 0], [m.executed, `منفذًا من ${AR(m.N)} وفق سجل المتابعة`, 0], ...(m.avg != null ? [[m.avg, `٪ متوسط ${AR(m.rec)} مؤشرًا مسجلًا`, 1]] : []), [DOMAINS.length, "مجالات للخطة", 0]];
  return `<section class="x-s x-open" data-scene="home" aria-label="الافتتاحية">
  ${bg("b-open", "أثر")}
  <div class="x-open-in">
    <p class="x-open-k"><img src="assets/logo.jpg" alt="شعار مدارس بنات الغد الأهلية">شركة مدارس بنات الغد الأهلية <i>·</i> القسم الابتدائي <i>·</i> ١٤٤٨هـ</p>
    <h1 class="x-open-h" aria-label="${esc(PLAN.title)}"><span class="l1">${W("آلية متابعة تنفيذ")}</span><span class="l2">${W("الخطة التشغيلية")}</span></h1>
    <p class="x-open-m">${W("من التخطيط", "xw m")} <span class="x-open-arrow" aria-hidden="true"></span> ${W("إلى الأثر", "xw m e")}</p>
    <p class="x-open-d">المنظومة الرقمية لإدارة الأداء وقياس الإنجاز والتحسين المستمر.</p>
    <div class="x-open-cta"><a class="x-btn" href="#numbers">ابدئي استكشاف الرحلة</a><button class="x-btn ghost" data-x="tour">${ic("play")}الجولة الإشرافية</button></div>
  </div>
  <div class="x-glimpse" aria-hidden="true">${glimpses(D)}</div>
  <ol class="x-open-facts" aria-label="أرقام من سجل المتابعة">${facts.map(([v, t, d], i) => `<li style="--i:${i}"><b data-count="${v}" data-dec="${d}">${fmtN(v, d)}</b><span>${t}</span></li>`).join("")}</ol>
  <a class="x-cue" href="#numbers" aria-label="انتقلي إلى المشهد التالي"><span class="x-cue-line"><i></i></span><span>مرّري للاستكشاف</span></a>
</section>`;
}

/* ===== المشهد ٢: الخطة بلغة الأرقام ===== */
function sNumbers(D) {
  const { m } = D, N = m.N;
  const mat = P.map((p, i) => `<i class="${stK(D.E.get(p.n).status)}" style="--i:${i}" title="${esc(p.name)}"></i>`).join("");
  const kpis = m.E.filter(([, e]) => e.kpiPct != null).sort((a, b) => b[1].kpiPct - a[1].kpiPct);
  const bars = kpis.map(([p, e], i) => `<li style="--i:${i};--v:${e.kpiPct}"><i></i><b>${pct(e.kpiPct)}</b><span>${esc(p.name)}</span></li>`).join("");
  const cov = m.cov ?? 0, C = 2 * Math.PI * 120;
  const panels = [
    { k: "programs", v: N, d: 0, u: "", h: "برنامجًا تشغيليًا", p: `تتوزع على ${AR(DOMAINS.length)} مجالات، وتقودها ${AR(D.leads)} جهة ومسؤولة.`,
      viz: `<ul class="x-dom">${D.dom.map((x, i) => `<li style="--i:${i};--w:${(x.n / N * 100).toFixed(1)}"><span>${esc(x.d)}</span><i></i><b>${AR(x.n)}</b></li>`).join("")}</ul>` },
    { k: "exec", v: m.executed, d: 0, u: `<small>من ${AR(N)}</small>`, h: "برنامجًا منفذًا وفق سجل المتابعة", p: `نسبة تنفيذ البرامج <b>${pct(m.execPct)}</b>. الحالات التي تحتاج تأكيدًا تُعرض منفصلة ولا تُحسب منفذة، وحلول الموعد ليس دليل تنفيذ ولا تأخر.`,
      viz: `<div class="x-mat">${mat}</div><ul class="x-key"><li><i class="ex"></i>منفذ ${AR(m.executed)}</li><li><i class="cf"></i>يحتاج تأكيدًا ${AR(m.confirm)}</li><li><i class="un"></i>غير محدد ${AR(m.unset)}</li>${N - m.executed - m.confirm - m.unset > 0 ? `<li><i class="pl"></i>أخرى ${AR(N - m.executed - m.confirm - m.unset)}</li>` : ""}</ul>` },
    { k: "kpi", v: m.avg ?? 0, d: 1, u: "٪", h: "متوسط تحقق المؤشرات المسجلة", p: m.rec ? `محسوب من ${AR(m.rec)} مؤشرًا لها نسبة مسجلة فقط؛ القيم غير المسجلة لا تدخل صفرًا في المتوسط.` : "لا توجد نسب تحقق مسجلة بعد.",
      viz: m.rec ? `<ol class="x-bars">${bars}</ol>` : `<p class="x-nr big">لم يسجل بعد</p>` },
    { k: "cov", v: cov, d: 1, u: "٪", h: "اكتمال بيانات القياس", p: `${AR(m.rec)} من ${AR(N)} برنامجًا لها نسبة تحقق مسجلة. وبرامج لها شاهد مقبول: <b>${AR(D.acc)} من ${AR(N)}</b>.`,
      viz: `<svg class="x-arc" viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="120" class="bg"/><circle cx="150" cy="150" r="120" class="fg" style="--c:${C.toFixed(1)};--o:${(C * (1 - cov / 100)).toFixed(1)}"/><circle cx="150" cy="150" r="92" class="bg2"/><circle cx="150" cy="150" r="92" class="fg2" style="--c:${(2 * Math.PI * 92).toFixed(1)};--o:${(2 * Math.PI * 92 * (1 - D.acc / N)).toFixed(1)}"/><text x="150" y="146" text-anchor="middle">${AR(m.rec)} / ${AR(N)}</text><text x="150" y="176" text-anchor="middle" class="s">قياس · شاهد ${AR(D.acc)}</text></svg>` }
  ];
  return `<section class="x-s x-num" data-scene="numbers" aria-labelledby="h-num">
    ${bg("b-num", AR(N))}
    <div class="x-num-stage">
      <header class="x-num-head"><h2 id="h-num">الخطة بلغة الأرقام</h2><ol class="x-num-steps" aria-hidden="true">${panels.map((p, i) => `<li data-i="${i}"></li>`).join("")}</ol></header>
      ${panels.map((p, i) => `<article class="x-num-p" data-k="${p.k}" data-i="${i}">
        <div class="x-num-fig"><span class="x-big" data-count="${p.v}" data-dec="${p.d}">${fmtN(p.v, p.d)}</span><span class="x-big-u">${p.u}</span></div>
        <div class="x-num-txt"><h3>${p.h}</h3><p>${p.p}</p></div>
        <div class="x-num-viz">${p.viz}</div>
      </article>`).join("")}
    </div>
  </section>`;
}

/* ===== المشهد ٣: من الهدف إلى البرنامج (فصول متتابعة) ===== */
function sGoals(D) {
  const GL = goalsList();
  return `<section class="x-s x-goals" data-scene="goals" aria-labelledby="h-goals">
    <header class="x-goals-head"><p class="x-k">من الهدف إلى البرنامج</p><h2 id="h-goals">${W("كل برنامج يبدأ من هدف")}</h2>
      <p>${AR(GL.length)} أهداف استراتيجية، كل هدف فصل مستقل تتفرع منه برامجه. العلاقات كما وردت في بطاقات الخطة، ولا تُعرض علاقة غير موثقة.</p>
      <nav class="x-goals-jump" aria-label="الانتقال إلى فصل">${GL.map((g, i) => `<a href="#goals" data-x="goal" data-g="${i}"><b>${AR(String(i + 1).padStart(2, "0"))}</b><span>${esc(g.t)}</span></a>`).join("")}</nav></header>
    ${GL.map((g, gi) => {
      const ex = g.ps.filter(p => EXEC.has(D.E.get(p.n).status)).length, rec = g.ps.filter(p => D.E.get(p.n).kpiPct != null).length;
      return `<div class="x-goal tone${gi % 4}" data-g="${gi}">
      <div class="x-goal-bg" aria-hidden="true"><i class="silk"></i><span class="x-ghost">${AR(String(gi + 1).padStart(2, "0"))}</span></div>
      <div class="x-goal-pin"><div class="x-goal-pin-in">
        <p class="x-goal-ch">الفصل ${AR(gi + 1)} من ${AR(GL.length)} · الهدف الاستراتيجي</p>
        <h3 class="x-goal-t">${W(g.t)}</h3>
        ${g.vars.size > 1 ? `<p class="x-goal-var">يرد في البطاقات بصيغ: ${[...g.vars].map(esc).join(" / ")}</p>` : ""}
        <dl class="x-goal-sum"><div><dt>برامج</dt><dd>${AR(g.ps.length)}</dd></div><div><dt>منفذة</dt><dd>${AR(ex)}</dd></div><div><dt>مؤشرات مسجلة</dt><dd>${AR(rec)}</dd></div></dl>
        <div class="x-goal-live" aria-live="polite"></div>
      </div></div>
      <ol class="x-goal-list">${g.ps.map((p, j) => { const e = D.E.get(p.n); return `<li class="x-st" data-p="${p.n}" style="--j:${j}">
        <p class="x-st-goal"><span>الهدف التشغيلي</span>${esc(p.goal)}</p>
        <div class="x-st-b"><span class="x-st-no">${AR(p.n)}</span>
          <h4><a href="#p-${p.n}" data-from="st">${esc(p.name)}</a></h4>
          <p class="x-st-meta">${esc(leadName(p.lead))} · ${chip(e.status)}</p>
          <div class="x-st-kpi"><span>المؤشر</span><p>${esc(p.kpi)}</p><b>${e.kpiPct != null ? `نسبة التحقق المسجلة ${pct(e.kpiPct)}` : NR}</b></div>
        </div></li>`; }).join("")}</ol>
    </div>`; }).join("")}
  </section>`;
}
function goalLive(li) {
  const p = byN(li.dataset.p), e = eff(p), box = li.closest(".x-goal").querySelector(".x-goal-live");
  box.innerHTML = `<p class="x-k">قيد الاستكشاف · برنامج ${AR(p.n)}</p><b>${esc(p.name)}</b><p class="x-gl-kpi">${esc(p.kpi)}</p>
    <div class="x-gl-v">${e.kpiPct != null ? `<span class="x-gl-pct" style="--v:${e.kpiPct}"><i></i></span><strong>${pct(e.kpiPct)}</strong>` : NR}</div>
    <p class="x-gl-t">المستهدف في الخطة: ${esc(p.target0 || "—")}</p>`;
}

/* ===== المشهد ٤: كيف نتابع؟ ===== */
const sFollow = () => `<section class="x-s x-follow" data-scene="follow" aria-labelledby="h-follow">
  ${bg("b-follow", "متابعة")}
  <header class="x-follow-head"><p class="x-k">آلية المتابعة</p><h2 id="h-follow">${W("كيف نتابع؟")}</h2>
    <p>ست مراحل متصلة، كل مرحلة تُسلّم مخرجها للتي بعدها.</p><p class="x-note">صياغة مقترحة للآلية، تنتظر اعتماد مديرة المدرسة. الإيقاع: ${esc(PLAN.cadence)}</p></header>
  <div class="x-flow">
    <svg class="x-flow-path" aria-hidden="true"><path class="bg"/><path class="fg"/></svg>
    ${FLOW.map((f, i) => `<article class="x-stage ${i % 2 ? "b" : "a"}" data-i="${i}">
      <div class="x-stage-node" aria-hidden="true">${ic(f.i)}</div>
      <div class="x-stage-card">
        <span class="x-stage-n" aria-hidden="true">${AR(i + 1)}</span>
        <h3><small>المرحلة ${AR(i + 1)}</small>${esc(f.t)}</h3>
        <dl><div><dt>الإجراءات</dt><dd>${esc(f.a)}</dd></div><div><dt>الأدوار</dt><dd>${esc(f.r)}</dd></div><div><dt>الأدوات</dt><dd>${esc(f.tl)}</dd></div><div><dt>النتيجة المنتظرة</dt><dd>${esc(f.o)}</dd></div></dl>
      </div></article>`).join("")}
    <p class="x-flow-loop">${ic("cycle")}تعود الدورة إلى التخطيط بنتائج محدّثة</p>
  </div>
</section>`;

/* ===== المشهد ٥: عالم البرامج ===== */
function cover(p, D) {
  const e = D.E.get(p.n);
  return `<a class="x-cv" href="#p-${p.n}" data-n="${p.n}" data-dom="${esc(p.domain)}" aria-label="${esc(p.name)} — ${esc(STATUS[e.status] || "")}">
    <div class="x-cv-art">${coverArt(p)}</div>
    <div class="x-cv-b"><span class="x-cv-d">برنامج ${AR(p.n)} · ${esc(p.domain)}</span><h3>${esc(p.name)}</h3><p>${esc(leadName(p.lead))}</p>
    <div class="x-cv-f">${chip(e.status)}<span class="x-cv-k">${e.kpiPct != null ? `<b>${pct(e.kpiPct)}</b> تحقق المؤشر` : "المؤشر: لم يسجل بعد"}</span></div></div></a>`;
}
const sPrograms = D => `<section class="x-s x-gal" data-scene="programs" aria-labelledby="h-gal">
  <div class="x-gal-pin">${bg("b-gal", "")}
    <header class="x-gal-head">
      <div><p class="x-k">معرض رقمي</p><h2 id="h-gal">${W("عالم البرامج التشغيلية")}</h2></div>
      <p>${AR(P.length)} غلافًا رقميًا، لكل برنامج رمز ورقم ومسؤولة وحالة مسجلة. اختاري غلافًا لفتح رحلته الكاملة.</p>
      <div class="x-gal-ctl"><div class="x-gal-dom" role="group" aria-label="الانتقال إلى مجال">${DOMAINS.map(d => `<button data-x="dom" data-d="${esc(d)}">${esc(d)}</button>`).join("")}</div>
      <span class="x-gal-count" aria-live="polite"><b>١</b> / ${AR(P.length)}</span>
      <div class="x-gal-arrows"><button data-x="galPrev" aria-label="البرنامج السابق">${ic("chev")}</button><button data-x="galNext" aria-label="البرنامج التالي">${ic("chevL")}</button></div></div>
    </header>
    <div class="x-gal-track" tabindex="0" aria-label="معرض البرامج، استخدمي الأسهم للتنقل">${P.map(p => cover(p, D)).join("")}<div class="x-gal-end"><p>${AR(P.length)}</p><span>برنامجًا تشغيليًا · نهاية المعرض</span><a class="x-link" href="#year">تابعي إلى ذاكرة العام</a></div></div>
    <div class="x-gal-bar" aria-hidden="true"><i></i></div>
  </div>
</section>`;

/* ===== المشهد ٦: ذاكرة العام ===== */
const KIND = { start: "انطلاق", end: "نهاية المدة", day: "يوم محدد", follow: "موعد متابعة" };
function yearData() {
  const months = []; for (let k = 0; k < 11; k++) { const mm = 3 + k; months.push({ m: ((mm - 1) % 12) + 1, y: mm > 12 ? 1449 : 1448, ev: [] }); }
  const idx = s => { const h = parseH(s); if (!h) return -1; const k = (h.y - 1448) * 12 + h.m - 3; return k >= 0 && k < 11 ? k : -1; };
  for (const p of P) {
    const single = p.start === p.end, add = (d, kind) => { const i = idx(d); if (i >= 0) months[i].ev.push({ h: parseH(d), kind, p }); };
    add(p.start, single ? "day" : "start"); if (!single) add(p.end, "end");
    for (const f of p.follow || []) if (f !== p.start && f !== p.end) add(f, "follow");
  }
  months.forEach(m => { const days = new Map(); m.ev.sort((a, b) => a.h.d - b.h.d).forEach(e => { if (!days.has(e.h.d)) days.set(e.h.d, []); days.get(e.h.d).push(e); }); m.days = [...days.entries()]; });
  return months;
}
const SEM2 = parseH("٩/٨/١٤٤٨");
const posOf = h => { const k = (h.y - 1448) * 12 + h.m - 3; return (k + (h.d - 1) / 30) / 11 * 100; };
function monthHtml(mo) {
  const semi = (mo.y > 1448 || mo.m >= 8) ? "الفصل الدراسي الثاني" : "الفصل الدراسي الأول";
  return `<div class="x-mo-h"><p class="x-k">${semi}</p><h3>${esc(HM[mo.m - 1])}</h3><span>${AR(mo.y)}هـ</span></div>
  <div class="x-mo-ev">${mo.days.length ? mo.days.map(([d, L]) => `<div class="x-day"><b>${AR(d)}</b><ul>${L.map(e => `<li class="${e.kind}"><a href="#p-${e.p.n}">${esc(e.p.name)}</a><small>${KIND[e.kind]}</small></li>`).join("")}</ul></div>`).join("") : `<p class="x-mo-empty">لا توجد مواعيد مسجلة في بطاقات البرامج لهذا الشهر.</p>`}</div>`;
}
function sYear() {
  const Y = yearData(); X._Y = Y;
  const marks = Y.map((m, i) => `<li style="--x:${(i / 11 * 100).toFixed(2)}"><span>${esc(HM[m.m - 1])}</span></li>`).join("");
  const tpos = TODAY_H && TODAY_H.y >= 1448 ? posOf(TODAY_H) : null;
  return `<section class="x-s x-year" data-scene="year" aria-labelledby="h-year" style="--n:${Y.length}">
  ${bg("b-year", "١٤٤٨")}
  <header class="x-year-head"><p class="x-k">ذاكرة العام</p><h2 id="h-year">${W("عام دراسي في مواعيده")}</h2><p>المواعيد كما وردت في بطاقات البرامج وسجل المتابعة بالتاريخ الهجري الأصلي: انطلاق البرنامج، ومواعيد المتابعة، والأيام المحددة، ونهاية المدة. نهاية المدة لا تعني التنفيذ ولا التأخر.</p></header>
  <div class="x-year-stage" aria-hidden="true">
    <div class="x-year-view"></div>
    <div class="x-year-rail"><ol>${marks}</ol>${SEM2 ? `<span class="x-sem" style="--x:${posOf(SEM2).toFixed(2)}">بداية الفصل الثاني ٩/٨/١٤٤٨هـ</span>` : ""}${tpos != null && tpos <= 100 ? `<span class="x-today" style="--x:${tpos.toFixed(2)}">اليوم ${esc(longH(TODAY_H))}</span>` : ""}<i class="x-year-cur"></i></div>
  </div>
  <div class="x-year-flow">${Y.map(m => `<article class="x-mo">${monthHtml(m)}</article>`).join("")}</div>
  <p class="x-note x-year-src">موضع «بداية الفصل الثاني» من بطاقة البرنامج ٣١ (ف٢ – الأسبوع ١).</p>
</section>`;
}

/* ===== المشهد ٧: بصمة الأداء — إنفوغرافيك تحريري ===== */
function sPrint(D) {
  const { m } = D, N = m.N, other = N - m.executed - m.confirm - m.unset;
  const domAvg = DOMAINS.map(d => { const L = P.filter(p => p.domain === d), R = L.map(p => D.E.get(p.n).kpiPct).filter(v => v != null); return { d, n: L.length, ex: L.filter(p => EXEC.has(D.E.get(p.n).status)).length, rec: R.length, avg: R.length ? R.reduce((a, b) => a + b, 0) / R.length : null }; });
  const NUM = (v, d = 0, cls = "") => `<b class="x-bn ${cls}" data-count="${v}" data-dec="${d}">${fmtN(v, d)}</b>`;
  const Z = v => v ? NUM(v) : `<b class="x-bn z">لا يوجد</b>`;
  const spec = P.map((p, i) => { const e = D.E.get(p.n), k = stK(e.status); return `<button class="x-fp-p ${k}" data-n="${p.n}" style="--i:${i};--v:${e.kpiPct ?? 0}" aria-label="${esc(p.name)}: ${esc(STATUS[e.status] || "")}، ${e.kpiPct != null ? "نسبة التحقق " + pct(e.kpiPct) : "لم يسجل بعد"}"><i class="${e.kpiPct != null ? "v" : "nv"}"></i><span>${AR(p.n)}</span></button>`; }).join("");
  return `<section class="x-s x-print" data-scene="fingerprint" aria-labelledby="h-print">
    ${bg("b-print", "٪")}
    <header class="x-print-head"><p class="x-k">بصمة الأداء المدرسي</p><h2 id="h-print">${W("بصمة لا تشبه غيرها")}</h2>
      <p>قراءة واحدة لأداء الخطة من سجل المتابعة: التنفيذ، وتحقق المؤشرات، واكتمال القياس، والتوثيق. ما لم يُسجل يُعرض «لم يسجل بعد» ولا يدخل صفرًا.</p></header>
    <div class="x-bento">
      <article class="bt b-hero"><p class="x-k">المؤشر الرئيس</p>
        <div class="x-hero-n">${m.avg != null ? `${NUM(m.avg, 1, "xl")}<span class="u">٪</span>` : `<b class="x-bn xl nr">لم يسجل بعد</b>`}</div>
        <h3>متوسط تحقق المؤشرات المسجلة</h3><p>${m.rec ? `محسوب من ${AR(m.rec)} مؤشرًا لها نسبة مسجلة من ${AR(N)}. لا يُعد نسبة إنجاز الخطة ولا درجة تقويم.` : "لا توجد نسب تحقق مسجلة بعد."}</p></article>
      <article class="bt b-exec"><p class="x-k">تنفيذ البرامج</p><div class="x-mid-n">${NUM(m.executed)}<span>من ${AR(N)}</span></div><p>برنامجًا منفذًا وفق سجل المتابعة · ${pct(m.execPct)}</p>
        <div class="x-stack" role="img" aria-label="منفذ ${AR(m.executed)}، يحتاج تأكيدًا ${AR(m.confirm)}، غير محدد ${AR(m.unset)}"><i class="ex" style="--w:${m.executed}"></i><i class="cf" style="--w:${m.confirm}"></i><i class="un" style="--w:${m.unset}"></i>${other > 0 ? `<i class="pl" style="--w:${other}"></i>` : ""}</div>
        <ul class="x-stack-k"><li><i class="ex"></i>منفذ ${AR(m.executed)}</li><li><i class="cf"></i>يحتاج تأكيدًا ${AR(m.confirm)}</li><li><i class="un"></i>غير محدد ${AR(m.unset)}</li>${other > 0 ? `<li><i class="pl"></i>أخرى ${AR(other)}</li>` : ""}</ul></article>
      <article class="bt b-cov"><p class="x-k">اكتمال القياس</p><div class="x-mid-n">${NUM(m.rec)}<span>من ${AR(N)}</span></div><p>برنامجًا لها نسبة تحقق مسجلة. ${AR(N - m.rec)} بانتظار القياس.</p></article>
      <article class="bt b-ev"><p class="x-k">التوثيق والاعتماد</p><div class="x-pair"><div>${Z(D.acc)}<span>برنامج بشاهد مقبول</span></div><div>${Z(m.approved)}<span>برنامج معتمد من المديرة</span></div></div></article>
      <article class="bt b-dom"><p class="x-k">المجالات الأربعة</p><ul>${domAvg.map(x => `<li><b>${esc(x.d)}</b><span class="d1">${AR(x.ex)} منفذ من ${AR(x.n)}</span><span class="d2">${x.avg != null ? `متوسط ${pct(x.avg)} · ${AR(x.rec)} مؤشر` : `<span class="x-nr">لم يسجل بعد</span>`}</span></li>`).join("")}</ul></article>
      <article class="bt b-spec"><div class="b-spec-h"><p class="x-k">طيف البرامج الـ${AR(N)}</p><p>طول الشريط نسبة تحقق مؤشره المسجلة، والشريط المنقط القصير «لم يسجل بعد». اختاري برنامجًا.</p></div>
        <div class="x-spec" role="group" aria-label="البرامج ونسب تحققها">${spec}</div>
        <div class="x-fp-card" aria-live="polite"><p class="x-k">اختاري أي شريط</p><b>${AR(m.rec)} من ${AR(N)}</b><span>برنامجًا لها نسبة تحقق مسجلة</span></div></article>
    </div>
  </section>`;
}
function fpPick(n) {
  const p = byN(n), e = eff(p), box = xp.querySelector(".x-fp-card"); if (!box) return;
  xp.querySelectorAll(".x-fp-p").forEach(g => { g.classList.toggle("on", +g.dataset.n === +n); g.setAttribute("aria-pressed", +g.dataset.n === +n); });
  box.innerHTML = `<p class="x-k">برنامج ${AR(p.n)} · ${esc(p.domain)}</p><b class="nm">${esc(p.name)}</b>${chip(e.status)}
    <p class="x-fp-kpi">${esc(p.kpi)}</p><div class="x-fp-v">${e.kpiPct != null ? `<strong>${pct(e.kpiPct)}</strong><span>نسبة التحقق المسجلة</span>` : NR}</div>
    <p class="x-fp-s">${accEv(e).length ? `${AR(accEv(e).length)} شاهد مقبول` : "لا شاهد مقبول بعد"} · ${e.approved ? "معتمد" : "لم يُعتمد بعد"}</p><a class="x-link" href="#p-${p.n}">افتحي رحلة البرنامج</a>`;
}

/* ===== المشهد ٨: أطلس الشواهد ===== */
function sEvidence(D) {
  const items = []; P.forEach(p => accEv(D.E.get(p.n)).forEach(x => items.push({ x, p })));
  const missing = P.filter(p => !accEv(D.E.get(p.n)).length);
  const tile = ({ x, p }, i) => `<button class="x-ev s${i % 7}" data-x="ev" data-id="${esc(x.id)}" data-n="${p.n}">
    <span class="x-ev-pv">${isImg(x) && x.url ? `<img src="${esc(safeUrl(x.url))}" alt="" loading="lazy">` : `<span class="x-ev-doc">${ic(x.kind === "link" ? "link" : "file")}<em>${esc(x.type || "وثيقة")}</em></span>`}</span>
    <span class="x-ev-b"><b>${esc(x.title)}</b><small>${esc(p.name)} · ${esc(x.date || "دون تاريخ")}</small></span></button>`;
  return `<section class="x-s x-evid" data-scene="evidence" aria-labelledby="h-ev">
    ${bg("b-ev", "توثيق")}
    <header class="x-ev-head"><p class="x-k">أطلس الشواهد</p><h2 id="h-ev">${W("ما يثبته التوثيق")}</h2>
      <div class="x-ev-count"><span class="x-big sm" data-count="${items.length}">${AR(items.length)}</span><p>شاهدًا مقبولًا ${tourI !== null && TOUR[tourI][0] === "evidence" ? "لبرامج معتمدة" : ""}<br><small>تُعرض الشواهد المقبولة فقط. الأفكار المقترحة ليست شواهد.</small></p></div></header>
    ${items.length ? `<div class="x-ev-grid">${items.map(tile).join("")}</div>` : `<div class="x-ev-none"><p class="x-ev-none-h">لم يُقبل أي شاهد بعد.</p><p>تُرفع الشواهد وتُراجع في مساحة فريق العمل، ثم تظهر هنا تلقائيًا.</p></div>`}
    <div class="x-ev-wait"><div class="x-ev-wait-h"><h3>بانتظار الاستكمال</h3><p>${AR(missing.length)} برنامجًا لم يُرفق لها شاهد مقبول بعد. اختاري برنامجًا لرؤية الشواهد المتوقعة حسب بطاقته.</p>
      <div class="x-ev-exp" aria-live="polite"></div></div>
      <div class="x-ev-cols">${DOMAINS.map(d => { const L = missing.filter(p => p.domain === d); return L.length ? `<div><h4>${esc(d)}<span>${AR(L.length)}</span></h4><ul>${L.map(p => `<li><button data-x="exp" data-n="${p.n}"><i>${AR(p.n)}</i>${esc(p.name)}</button></li>`).join("")}</ul></div>` : ""; }).join("")}</div>
    </div>
  </section>`;
}
function expShow(n) {
  const p = byN(n), box = xp.querySelector(".x-ev-exp"); if (!box) return;
  xp.querySelectorAll('[data-x="exp"]').forEach(b => b.setAttribute("aria-pressed", +b.dataset.n === +n));
  box.innerHTML = `<p class="x-k">متوقع حسب بطاقة البرنامج — لم يُرفق بعد</p><b>${esc(p.name)}</b><p>${p.evid ? esc(p.evid) : PEND()}</p><a class="x-link" href="#p-${p.n}">رحلة البرنامج</a>`;
}

/* ===== المشهد ٩: من النتائج إلى التحسين ===== */
const DONE_ST = new Set(["in_progress", "remeasure", "closed", "continued"]);
function sImprove(D) {
  const { m } = D, recs = m.E.filter(([, e]) => e.kpiPct != null), below = recs.filter(([, e]) => e.kpiPct < 100).sort((a, b) => a[1].kpiPct - b[1].kpiPct);
  const decs = S.list("dec"), done = decs.filter(d => DONE_ST.has(d.status)), prop = decs.filter(d => !DONE_ST.has(d.status));
  const noEv = P.length - D.acc;
  const opp = [[m.N - m.rec, "مؤشرًا بلا قياس مسجل", "استكمال القياس"], [m.confirm, "حالة تحتاج تأكيدًا", "تأكيد الحالة بشاهد"], [noEv, "برنامجًا بلا شاهد مقبول", "التوثيق"], [below.length, "مؤشرًا مسجلًا دون ١٠٠٪", "رفع التحقق"]].filter(o => o[0] > 0);
  const remeasured = decs.filter(d => ["remeasure", "closed", "continued"].includes(d.status));
  const BIG = v => `<p class="x-ch-big${v ? "" : " z"}">${v ? AR(v) : "لا يوجد"}</p>`, CNT = v => `<span class="${v ? "" : "z"}">${v ? AR(v) : "لا يوجد"}</span>`;
  const node = (i, t, body) => `<li class="x-ch-n" data-i="${i}"><span class="x-ch-dot" aria-hidden="true"></span><h3>${t}</h3>${body}</li>`;
  const decLi = d => `<li><b>${esc(d.action)}</b><small>${esc(byN(d.pn)?.name || "")}${d.owner ? " · " + esc(d.owner) : ""} · ${esc(DEC_ST[d.status] || d.status)}</small>${d.result ? `<p>${esc(d.result)}</p>` : ""}</li>`;
  const ideas = P.filter(p => p.idea);
  return `<section class="x-s x-imp" data-scene="improve" aria-labelledby="h-imp">
    ${bg("b-imp", "تحسين")}
    <header class="x-imp-head"><p class="x-k">من النتائج إلى التحسين</p><h2 id="h-imp">${W("النتيجة بداية قرار")}</h2><p>كيف تتحول نتيجة المؤشر إلى فرصة تطوير، ثم إجراء، ثم إعادة قياس. الأرقام من سجل المتابعة الحالي.</p></header>
    <div class="x-chain"><svg class="x-ch-path" aria-hidden="true"><path class="bg"/><path class="fg"/><circle class="pulse" r="7"/></svg><ol>
      ${node(0, "نتيجة المؤشر", `${BIG(m.rec)}<p>مؤشرًا لها نسبة مسجلة${m.avg != null ? `، بمتوسط ${pct(m.avg)}` : ""}.</p>${below.length ? `<ul class="x-ch-l">${below.slice(0, 5).map(([p, e]) => `<li><a href="#p-${p.n}">${esc(p.name)}</a><b>${pct(e.kpiPct)}</b></li>`).join("")}</ul>` : ""}`)}
      ${node(1, "فرصة تطوير", `<ul class="x-ch-o">${opp.map(o => `<li><b>${AR(o[0])}</b><span>${o[1]}</span><em>${o[2]}</em></li>`).join("")}</ul><p class="x-note">فرص مستخلصة من البيانات، لا قرارات.</p>`)}
      ${node(2, "إجراء تحسين", `${BIG(decs.length)}<p>${decs.length ? `إجراءً مسجلًا: ${AR(done.length)} منفذ أو قيد التنفيذ، و${AR(prop.length)} مقترح.` : "لم يُسجل إجراء تحسين بعد في غرفة القرار."}</p>`)}
      ${node(3, "إعادة القياس", `${BIG(remeasured.length)}<p>${remeasured.length ? "إجراءً وصل إلى إعادة القياس أو قرار الإغلاق أو الاستمرار." : "لا توجد إعادة قياس مسجلة بعد."}</p>`)}
    </ol></div>
    <div class="x-lanes">
      <div class="x-lane done"><h3>إجراءات منفذة أو قيد التنفيذ ${CNT(done.length)}</h3>${done.length ? `<ul>${done.map(decLi).join("")}</ul>` : `<p class="x-lane-e">لا توجد إجراءات منفذة مسجلة بعد.</p>`}</div>
      <div class="x-lane prop"><h3>إجراءات مقترحة ${CNT(prop.length)}</h3>${prop.length ? `<ul>${prop.map(decLi).join("")}</ul>` : `<p class="x-lane-e">لا توجد إجراءات مقترحة مسجلة بعد.</p>`}</div>
    </div>
    <div class="x-ideas"><p class="x-ideas-h"><b>أفكار تطويرية مقترحة</b> من بطاقات البرامج · ليست إجراءات منفذة ولا شواهد</p>
      <div class="x-tick" tabindex="0" aria-label="شريط الأفكار المقترحة"><ul>${ideas.map(p => `<li><span>${AR(p.n)}</span>${esc(p.idea)}</li>`).join("")}</ul><ul aria-hidden="true">${ideas.map(p => `<li><span>${AR(p.n)}</span>${esc(p.idea)}</li>`).join("")}</ul></div></div>
  </section>`;
}

/* ===== المشهد ١٠: الختام ===== */
function sClosing(D) {
  const wr = showAdmin();
  return `<section class="x-s x-close" data-scene="closing" aria-labelledby="h-close">
    <div class="x-close-pin">
      ${bg("b-close", "أثر مستدام")}
      <h2 id="h-close" class="x-close-q">${esc(CLOSE_TXT).split(" ").map((w, i) => `<span style="--i:${i}">${w}</span>`).join(" ")}</h2>
      <div class="x-close-sig"><img src="assets/logo.jpg" alt="شعار مدارس بنات الغد الأهلية"><div><b>شركة مدارس بنات الغد الأهلية</b><span>القسم الابتدائي | العام الدراسي ١٤٤٨هـ</span><span>مديرة المدرسة: ${esc(PLAN.principal)}</span></div></div>
    </div>
    <footer class="x-foot"><span>آلية متابعة تنفيذ الخطة التشغيلية · من التخطيط إلى الأثر</span>
      <span>${S.mode === "db" ? "البيانات من قاعدة بيانات المنظومة" : S.mode === "local" ? "وضع محلي: البيانات محفوظة في هذا المتصفح فقط" : ""}</span>
      ${wr ? `<a href="#admin" class="x-link">مساحة فريق العمل</a>` : ""}<a href="#home" class="x-link">العودة إلى البداية</a></footer>
  </section>`;
}

/* ===== صفحة البرنامج السردية ===== */
function storyHtml(p) {
  const e = eff(p), ev = accEv(e), decs = S.list("dec").filter(d => +d.pn === p.n), gap = gapOf(e);
  const prev = byN(p.n - 1), next = byN(p.n + 1);
  const s0 = hd(p.start), s1 = hd(p.end), span = Math.max(1, s1 - s0);
  const fol = (p.follow || []).map(f => ({ f, x: s1 === s0 ? 50 : (hd(f) - s0) / span * 100, past: today != null && hd(f) <= today }));
  const C = 2 * Math.PI * 86;
  const row = (k, v) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
  const done = decs.filter(d => DONE_ST.has(d.status)), prop = decs.filter(d => !DONE_ST.has(d.status));
  const imp = e.impact && (e.impact.tool || e.impact.result) ? e.impact : null;
  return `<div class="x-sbar"><button class="x-sclose" data-x="close">${ic("x")}<span>العودة إلى الرحلة</span></button><span class="x-sbar-t">برنامج ${AR(p.n)} من ${AR(P.length)}</span><i class="x-sprog"></i></div>
  <header class="x-sh">
    <div class="x-sh-art">${coverArt(p)}</div>
    <div class="x-sh-t"><p class="x-k">برنامج ${AR(p.n)} · ${esc(p.domain)}${p.sub && p.sub !== p.domain ? " · " + esc(p.sub) : ""}</p>
      <h2 id="storyTitle">${W(p.name)}</h2>${p.aka && p.aka.length ? `<p class="x-sh-aka">يرد أيضًا باسم: ${p.aka.map(esc).join("، ")}</p>` : ""}${p.merged ? `<p class="x-sh-aka">برنامج مدمج: ${p.merged.map(esc).join(" + ")}</p>` : ""}
      <div class="x-sh-m">${chip(e.status)}<span>${esc(p.lead)}</span><span>${esc(p.start)} — ${esc(p.end)}</span></div></div>
  </header>
  <div class="x-sc">
    <section class="x-sp x-why"><p class="x-k">الغاية</p><p class="x-why-s">${esc(p.strategic)}</p><blockquote>${esc(p.goal)}</blockquote><p class="x-why-tg">الفئة المستهدفة: ${esc(p.tg || "—")}</p></section>
    <section class="x-sp x-ind"><div class="x-ind-t"><p class="x-k">المؤشر</p><h3>${esc(p.kpi)}</h3><p>المستهدف في الخطة: <b>${esc(p.target0 || "—")}</b></p>
        ${e.progress != null ? `<p>نسبة التقدم المسجلة: <b>${pct(e.progress)}</b> <small>(مستقلة عن نسبة التحقق)</small></p>` : ""}
        ${gap != null ? `<p>المستهدف ${AR(e.target)} ${esc(e.unit)} · الفعلي ${AR(e.actual)} ${esc(e.unit)} · الفجوة <b>${AR(gap > 0 ? "+" + gap : gap)}</b></p>` : e.actual != null ? `<p>الفعلي المقاس ${AR(e.actual)} ${esc(e.unit || "")}. لا تُحسب فجوة دون تطابق الوحدة والتعريف.</p>` : ""}
        ${e.kpiNote ? `<p class="x-note">${esc(e.kpiNote)}</p>` : ""}</div>
      <div class="x-ind-r">${e.kpiPct != null ? `<svg viewBox="0 0 220 220" class="x-ring" aria-hidden="true"><circle cx="110" cy="110" r="86" class="bg"/><circle cx="110" cy="110" r="86" class="fg" style="--c:${C.toFixed(1)};--o:${(C * (1 - Math.min(100, e.kpiPct) / 100)).toFixed(1)}"/></svg><strong>${pct(e.kpiPct)}</strong><span>نسبة تحقق المؤشر المسجلة</span>` : `<svg viewBox="0 0 220 220" class="x-ring none" aria-hidden="true"><circle cx="110" cy="110" r="86" class="bg"/></svg><strong class="nr">لم يسجل بعد</strong><span>لا تُحسب صفرًا</span>`}</div></section>
    <section class="x-sp x-how"><p class="x-k">الإجراءات والموارد</p>
      <div class="x-how-p">${e.procedures ? `<p class="x-pre">${esc(e.procedures)}</p>` : `<p>${PEND(`تُنقل الإجراءات كما وردت في صفحة الخطة ${AR(p.page)} — يُستكمل`)}</p>`}</div>
      <dl class="x-how-d">${row("المتطلبات", esc(p.req || "") || PEND())}${row("المكان", esc(p.place || "") || PEND())}${row("التمويل", p.fund ? esc(p.fund) : PEND())}${row("المسؤولة", esc(p.lead))}${row("المساندة", esc(p.support || "") || PEND())}${row("طبيعة التنفيذ", esc(p.flow || "—") + " · " + esc(p.span || ""))}</dl></section>
    <section class="x-sp x-run"><p class="x-k">مسار التنفيذ</p><h3>${esc(STATUS[e.status] || e.status)}<small>المصدر: ${esc(e.src)}</small></h3>
      <div class="x-run-line"><i class="x-run-bar"></i>${fol.map((f, i) => `<span class="x-run-pt ${f.past ? "past" : ""}" style="--x:${Math.max(0, Math.min(100, f.x)).toFixed(1)};--i:${i}"><b>${esc(f.f)}</b><small>${f.past ? "حلّ الموعد" : "موعد قادم"}</small></span>`).join("")}</div>
      <p class="x-note">مواعيد المتابعة من بطاقة البرنامج. حلول الموعد لا يُعد دليلًا على التنفيذ ولا على التأخر.</p></section>
    <section class="x-sp x-sev"><p class="x-k">الشواهد</p>${ev.length ? `<div class="x-sev-g">${ev.map(x => `<button class="x-ev" data-x="ev" data-id="${esc(x.id)}" data-n="${p.n}"><span class="x-ev-pv">${isImg(x) && x.url ? `<img src="${esc(safeUrl(x.url))}" alt="" loading="lazy">` : `<span class="x-ev-doc">${ic("file")}<em>${esc(x.type || "")}</em></span>`}</span><span class="x-ev-b"><b>${esc(x.title)}</b><small>${esc(x.date || "")}</small></span></button>`).join("")}</div>` : `<p class="x-sev-none">لا يوجد شاهد مقبول بعد.</p>`}
      <div class="x-exp"><p class="x-k">الشواهد المتوقعة حسب بطاقة البرنامج</p><p>${p.evid ? esc(p.evid) : PEND()}</p></div></section>
    <section class="x-sp x-imp2"><p class="x-k">قياس الأثر</p>${imp ? `<dl class="x-how-d">${[["tool", "أداة القياس"], ["sample", "العينة"], ["baseline", "خط الأساس"], ["post", "القياس البعدي"], ["result", "النتيجة"], ["conclusion", "الاستنتاج"], ["limits", "حدود القياس"]].map(([k, t]) => row(t, imp[k] ? esc(imp[k]) : PEND())).join("")}</dl>` : `<p>${PEND("لم يُسجل قياس أثر بعد")}</p><p class="x-note">التنفيذ وحده ليس أثرًا مثبتًا.</p>`}</section>
    <section class="x-sp x-up"><p class="x-k">التحسين</p>
      <div class="x-lanes sm"><div class="x-lane done"><h3>منفذة أو قيد التنفيذ <span>${AR(done.length)}</span></h3>${done.length ? `<ul>${done.map(d => `<li><b>${esc(d.action)}</b><small>${esc(DEC_ST[d.status])}${d.due ? " · مراجعة " + esc(d.due) : ""}</small>${d.result ? `<p>${esc(d.result)}</p>` : ""}</li>`).join("")}</ul>` : `<p class="x-lane-e">لا يوجد</p>`}</div>
      <div class="x-lane prop"><h3>مقترحة <span>${AR(prop.length)}</span></h3>${prop.length ? `<ul>${prop.map(d => `<li><b>${esc(d.action)}</b><small>${esc(DEC_ST[d.status])}</small></li>`).join("")}</ul>` : `<p class="x-lane-e">لا يوجد</p>`}</div></div>
      ${p.idea ? `<div class="x-idea"><p class="x-k">فكرة تطويرية مقترحة — ليست إجراءً منفذًا</p><p>${esc(p.idea)}</p></div>` : ""}</section>
    <section class="x-sp x-rev"><p class="x-k">المراجعة والاعتماد</p>${e.approved ? `<p class="x-seal">${ic("seal")}معتمد من مديرة المدرسة${e.appr && e.appr.at ? " · " + esc(stamp(e.appr.at)) : ""}</p>` : `<p>${PEND("لم يُعتمد بعد")}</p>`}
      ${p.notes && p.notes.length ? `<div class="x-notes"><p class="x-k">ملاحظات للمراجعة</p><ul>${p.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul></div>` : ""}
      <p class="x-note">بطاقة البرنامج في الخطة: صفحة ${AR(p.page)}.</p></section>
  </div>
  <nav class="x-snav" aria-label="التنقل بين البرامج">${prev ? `<a href="#p-${prev.n}" class="pv"><small>السابق</small>${esc(prev.name)}</a>` : "<span></span>"}<button class="x-btn ghost" data-x="close">العودة إلى الرحلة</button>${next ? `<a href="#p-${next.n}" class="nx"><small>التالي</small>${esc(next.name)}</a>` : "<span></span>"}</nav>
  ${showAdmin() ? `<p class="x-sadmin"><a href="#admin-p-${p.n}">تحديث بيانات البرنامج في مساحة فريق العمل</a></p>` : ""}`;
}
function storyReveal() {
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { root: story, threshold: .18 });
  story.querySelectorAll(".x-sp, .x-sh").forEach(s => io.observe(s));
  const bar = story.querySelector(".x-sprog");
  story.onscroll = () => { if (bar) bar.style.transform = `scaleX(${story.scrollTop / Math.max(1, story.scrollHeight - story.clientHeight)})`; };
  requestAnimationFrame(() => story.querySelector(".x-sh")?.classList.add("in"));
}
function openStory(n, from) {
  const p = byN(n); if (!p) return;
  if (storyN == null) savedY = scrollY;
  const art = from && from.querySelector && from.querySelector(".x-cv-art");
  const show = () => {
    if (art) art.style.viewTransitionName = "";
    story.innerHTML = storyHtml(p); story.hidden = false; story.scrollTop = 0; storyN = n;
    document.documentElement.classList.add("x-lock"); document.title = p.name + " | آلية متابعة تنفيذ الخطة التشغيلية";
    const h = story.querySelector(".x-sh-art"); if (art && h) h.style.viewTransitionName = "x-hero";
    storyReveal(); story.focus({ preventScroll: true });
  };
  if (art && document.startViewTransition && MO()) { art.style.viewTransitionName = "x-hero"; const t = document.startViewTransition(show); t.finished.finally(() => { const h = story.querySelector(".x-sh-art"); if (h) h.style.viewTransitionName = ""; }); }
  else show();
  if (tourI !== null) renderTour();
}
function closeStory() {
  if (storyN == null) return; const n = storyN;
  const cv = xp.querySelector(`.x-cv[data-n="${n}"]`), art = cv && cv.querySelector(".x-cv-art"), h = story.querySelector(".x-sh-art");
  const hide = () => {
    if (h) h.style.viewTransitionName = ""; story.hidden = true; story.innerHTML = ""; storyN = null;
    document.documentElement.classList.remove("x-lock"); scrollTo(0, savedY); document.title = PLAN.title;
    if (art) art.style.viewTransitionName = "x-hero";
  };
  const done = () => { if (art) art.style.viewTransitionName = ""; (cv || xp).focus?.({ preventScroll: true }); };
  if (h && art && document.startViewTransition && MO() && Math.abs(cv.getBoundingClientRect().left) < innerWidth * 2) { h.style.viewTransitionName = "x-hero"; document.startViewTransition(hide).finished.finally(done); }
  else { hide(); done(); }
}

/* ===== البناء ===== */
function navHtml() {
  document.getElementById("xnavLinks").innerHTML = SC.map(s => `<a href="#${s.id}" data-sc="${s.id}">${esc(s.s)}</a>`).join("");
  document.getElementById("xIndexList").innerHTML = SC.map((s, i) => `<li><a href="#${s.id}" data-sc="${s.id}"><i>${AR(i + 1)}</i><span>${esc(s.t)}</span></a></li>`).join("");
  document.getElementById("xAdminLink2").hidden = !showAdmin();
}
function build() {
  const D = snapshot();
  killAll();
  xp.innerHTML = sHome(D) + sNumbers(D) + sGoals(D) + sFollow() + sPrograms(D) + sYear() + sPrint(D) + sEvidence(D) + sImprove(D) + sClosing(D);
  xp.classList.toggle("x-static", !MO());
  navHtml(); built = true;
  setup();
}
function killAll() { if (ST) ST.getAll().forEach(t => t.kill()); if (G) G.globalTimeline.getChildren(true, true, false).forEach(t => t.kill()); ioList.forEach(o => o.disconnect()); ioList = []; gal = null; }
function sigNow() { try { return JSON.stringify([S.mode, S.me.level, S.me.preview, S.data, tourI !== null && TOUR[tourI][0]]); } catch (e) { return String(Math.random()); } }

/* ===== الحركة ===== */
function setup() {
  const mo = MO();
  /* المشهد الحالي وشريط التقدم */
  observe([...xp.querySelectorAll("[data-scene]")], (el, on) => { if (on) setCur(el.dataset.scene); }, { rootMargin: "-50% 0px -50% 0px" });
  /* الافتتاحية: طبقات تتجمع، ولمحات من البرامج تتبدل، وأرقام فعلية تتصاعد */
  const open = xp.querySelector(".x-open");
  if (!introDone) { open.classList.add("intro"); introDone = true; requestAnimationFrame(() => requestAnimationFrame(() => open.classList.add("go"))); } else open.classList.add("go");
  setupGlimpse(mo, open);
  open.querySelectorAll(".x-open-facts b").forEach((b, i) => setTimeout(() => countUp(b), mo ? 1500 + i * 160 : 0));
  if (mo) {
    const sl = [...open.querySelectorAll(".silk, .x-glimpse")].map((el, i) => ({ x: G.quickTo(el, "x", { duration: 1.6, ease: "power3" }), y: G.quickTo(el, "y", { duration: 1.6, ease: "power3" }), k: 10 + (i % 4) * 9 }));
    open.addEventListener("pointermove", e => { const r = open.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5; sl.forEach(l => { l.x(dx * l.k); l.y(dy * l.k); }); });
    G.to(open.querySelector(".x-open-in"), { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: { trigger: open, start: "25% top", end: "bottom top", scrub: true } });
    G.to(open.querySelector(".x-glimpse"), { yPercent: -40, ease: "none", scrollTrigger: { trigger: open, start: "top top", end: "bottom top", scrub: true } });
  }
  /* طبقات الخلفية تتحرك بسرعات متفاوتة */
  if (mo) xp.querySelectorAll(".x-bg [data-speed]").forEach(el => { const k = 1 - +el.dataset.speed, sec = el.closest("section, .x-gal-pin");
    G.fromTo(el, { yPercent: -60 * k }, { yPercent: 60 * k, ease: "none", scrollTrigger: { trigger: sec, start: "top bottom", end: "bottom top", scrub: true } }); });
  setupNumbers(mo); setupGoals(mo); setupFollow(mo); setupGallery(mo); setupYear(mo); setupPrint(mo); setupEvidence(mo); setupImprove(mo); setupClosing(mo);
  /* عناوين المشاهد: كشف الكلمات */
  observe([...xp.querySelectorAll("h2")], (el, on) => { if (on) el.classList.add("in"); }, { threshold: .3 });
  if (ST) ST.refresh();
}
let glT = null;
function setupGlimpse(mo, open) {
  clearInterval(glT); const cs = [...open.querySelectorAll(".x-gl-card")]; if (!cs.length) return;
  const slots = Math.min(3, cs.length); let k = 0;
  const show = () => { cs.forEach(c => c.classList.remove("s0", "s1", "s2")); for (let j = 0; j < slots; j++) cs[(k + j) % cs.length].classList.add("s" + j); };
  show(); if (!mo || cs.length <= slots) return;
  glT = setInterval(() => { if (admin || storyN != null || scrollY > innerHeight) return; k = (k + 1) % cs.length; show(); }, 3400);
}
function countUp(el) {
  const to = +el.dataset.count, d = +el.dataset.dec || 0;
  if (!MO()) { el.textContent = fmtN(to, d); return; }
  const o = { v: 0 }; G.to(o, { v: to, duration: 1.5, ease: "power3.out", onUpdate: () => { el.textContent = fmtN(o.v, d); } });
}
function setupNumbers(mo) {
  const sec = xp.querySelector(".x-num"), stage = sec.querySelector(".x-num-stage"), ps = [...sec.querySelectorAll(".x-num-p")], steps = [...sec.querySelectorAll(".x-num-steps li")];
  let act = -1;
  const activate = i => { if (i === act) return; act = i; ps.forEach((p, j) => { p.classList.toggle("on", j === i); p.classList.toggle("past", j < i); }); steps.forEach((s, j) => s.classList.toggle("on", j <= i)); countUp(ps[i].querySelector(".x-big")); };
  if (!mo) { ps.forEach(p => p.classList.add("on")); return; }
  stage.classList.add("pinned");
  ST.create({ trigger: stage, start: "top top", end: () => "+=" + innerHeight * (ps.length - .2), pin: true, anticipatePin: 1, onUpdate: s => activate(Math.min(ps.length - 1, Math.floor(s.progress * ps.length * .999))), onEnter: () => activate(Math.max(act, 0)) });
  activate(0); act = 0;
  ps[0].classList.add("on");
}
function setupGoals(mo) {
  const sts = [...xp.querySelectorAll(".x-st")];
  observe(sts, (li, on) => { if (on) { li.classList.add("on", "seen"); goalLive(li); } else li.classList.remove("on"); }, { rootMargin: "-42% 0px -42% 0px" });
  observe(sts, (li, on) => { if (on) li.classList.add("seen"); }, { threshold: .25 });
  xp.querySelectorAll(".x-goal").forEach(g => { const first = g.querySelector(".x-st"); if (first) goalLive(first); });
  observe([...xp.querySelectorAll(".x-goal")], (g, on) => { if (on) g.classList.add("in"); }, { threshold: .12 });
  if (mo) xp.querySelectorAll(".x-goal").forEach(g => {
    G.fromTo(g.querySelector(".x-goal-bg .x-ghost"), { yPercent: 25 }, { yPercent: -25, ease: "none", scrollTrigger: { trigger: g, start: "top bottom", end: "bottom top", scrub: true } });
    G.fromTo(g.querySelector(".x-goal-bg .silk"), { scale: .7, opacity: 0 }, { scale: 1.1, opacity: 1, ease: "none", scrollTrigger: { trigger: g, start: "top bottom", end: "center center", scrub: true } });
  });
}
function setupFollow(mo) {
  const flow = xp.querySelector(".x-flow"), svg = flow.querySelector(".x-flow-path"), bg = svg.querySelector(".bg"), fg = svg.querySelector(".fg");
  const draw = () => {
    const r = flow.getBoundingClientRect(), pts = [...flow.querySelectorAll(".x-stage-node")].map(n => { const b = n.getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2]; });
    svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`); svg.style.height = r.height + "px";
    if (pts.length < 2) return;
    let d = `M${pts[0][0]} ${pts[0][1] - 80} L${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], my = (y0 + y1) / 2; d += ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}`; }
    const last = pts[pts.length - 1]; d += ` L${last[0]} ${last[1] + 90}`;
    bg.setAttribute("d", d); fg.setAttribute("d", d); const L = fg.getTotalLength(); fg.style.strokeDasharray = L; fg.style.strokeDashoffset = mo ? L : 0; fg.dataset.l = L;
  };
  draw(); X._drawFlow = draw;
  observe([...flow.querySelectorAll(".x-stage")], (s, on) => { if (on) s.classList.add("on"); }, { rootMargin: "0px 0px -30% 0px" });
  if (mo) ST.create({ trigger: flow, start: "top 70%", end: "bottom 60%", scrub: .5, onUpdate: s => { fg.style.strokeDashoffset = (+fg.dataset.l) * (1 - s.progress); } });
}
function setupGallery(mo) {
  const sec = xp.querySelector(".x-gal"), pin = sec.querySelector(".x-gal-pin"), track = sec.querySelector(".x-gal-track"), cvs = [...track.querySelectorAll(".x-cv")], cnt = sec.querySelector(".x-gal-count b"), bar = sec.querySelector(".x-gal-bar i");
  const setCount = i => { cnt.textContent = AR(i + 1); };
  if (mo && WIDE()) {
    sec.classList.add("pinned");
    const dist = () => Math.max(0, track.scrollWidth - pin.clientWidth + 48);
    const tw = G.to(track, { x: () => dist(), ease: "none", scrollTrigger: { trigger: pin, start: "top top", end: () => "+=" + dist(), pin: true, anticipatePin: 1, scrub: .8, invalidateOnRefresh: true,
      onUpdate: s => { bar.style.transform = `scaleX(${s.progress})`; setCount(Math.round(s.progress * (cvs.length - 1))); } } });
    gal = { st: tw.scrollTrigger, dist, cvs, track };
  } else {
    sec.classList.add("native");
    track.addEventListener("scroll", () => { const p = Math.abs(track.scrollLeft) / Math.max(1, track.scrollWidth - track.clientWidth); bar.style.transform = `scaleX(${p})`; setCount(Math.round(p * (cvs.length - 1))); }, { passive: true });
    gal = { native: true, cvs, track };
  }
  observe(cvs, (c, on) => { if (on) c.classList.add("on"); }, { threshold: .15 });
  track.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { e.preventDefault(); galStep(1); } if (e.key === "ArrowRight") { e.preventDefault(); galStep(-1); } });
}
function galIndex() { if (!gal) return 0; if (gal.native) return Math.round(Math.abs(gal.track.scrollLeft) / Math.max(1, gal.track.scrollWidth - gal.track.clientWidth) * (gal.cvs.length - 1)); return Math.round(gal.st.progress * (gal.cvs.length - 1)); }
function galTo(i) {
  if (!gal) return; i = Math.max(0, Math.min(gal.cvs.length - 1, i)); const c = gal.cvs[i];
  if (gal.native) { c.scrollIntoView({ inline: "start", block: "nearest", behavior: MO() ? "smooth" : "auto" }); return; }
  const fromRight = gal.track.scrollWidth - (c.offsetLeft + c.offsetWidth), p = Math.min(1, fromRight / Math.max(1, gal.dist()));
  scrollTo({ top: gal.st.start + p * (gal.st.end - gal.st.start) + 2, behavior: "smooth" });
}
const galStep = d => galTo(galIndex() + d);
function setupYear(mo) {
  const sec = xp.querySelector(".x-year"), stage = sec.querySelector(".x-year-stage"), view = sec.querySelector(".x-year-view"), curEl = sec.querySelector(".x-year-cur"), Y = X._Y;
  if (!mo) { sec.classList.add("flowing"); return; }
  sec.classList.add("staged"); let act = -1;
  const show = i => { if (i === act) return; const dir = i > act ? 1 : -1; act = i;
    view.innerHTML = `<div class="x-mo-in">${monthHtml(Y[i])}</div>`; const inn = view.firstChild;
    G.fromTo(inn.querySelector(".x-mo-h h3"), { yPercent: 60 * dir, opacity: 0, clipPath: "inset(0 0 100% 0)" }, { yPercent: 0, opacity: 1, clipPath: "inset(0 0 0% 0)", duration: .7, ease: "power3.out" });
    G.from(inn.querySelectorAll(".x-day"), { x: -40 * dir, opacity: 0, duration: .55, stagger: .05, ease: "power2.out" });
  };
  ST.create({ trigger: stage, start: "top top", end: () => "+=" + innerHeight * Y.length * .55, pin: true, anticipatePin: 1,
    onUpdate: s => { curEl.style.setProperty("--x", (s.progress * 100).toFixed(2)); show(Math.min(Y.length - 1, Math.floor(s.progress * Y.length * .999))); } });
  show(0);
}
function setupPrint(mo) {
  const sec = xp.querySelector(".x-print"), tiles = [...sec.querySelectorAll(".bt")];
  observe(tiles, (el, on) => { if (on && !el.classList.contains("on")) { el.classList.add("on"); el.querySelectorAll("[data-count]").forEach(countUp); } }, { threshold: .3 });
  const gs = [...sec.querySelectorAll(".x-fp-p")];
  gs.forEach((g, i) => {
    const pick = () => fpPick(g.dataset.n);
    g.addEventListener("pointerenter", pick); g.addEventListener("focus", pick);
    g.addEventListener("click", () => { pick(); });
    g.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); location.hash = "#p-" + g.dataset.n; } if (e.key === "ArrowLeft") { e.preventDefault(); gs[(i + 1) % gs.length].focus(); } if (e.key === "ArrowRight") { e.preventDefault(); gs[(i - 1 + gs.length) % gs.length].focus(); } });
  });
  if (mo) G.from(sec.querySelector(".x-hero-n"), { yPercent: 30, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: sec.querySelector(".b-hero"), start: "top 75%" } });
}
function setupEvidence(mo) {
  observe([...xp.querySelectorAll(".x-evid .x-ev")], (el, on) => { if (on) el.classList.add("on"); }, { threshold: .15 });
  observe([...xp.querySelectorAll(".x-ev-count .x-big")], (el, on) => { if (on && !el.dataset.done) { el.dataset.done = 1; countUp(el); } }, { threshold: .6 });
  const first = xp.querySelector('[data-x="exp"]'); if (first) expShow(first.dataset.n);
}
function setupImprove(mo) {
  const ch = xp.querySelector(".x-chain"), svg = ch.querySelector(".x-ch-path"), bg = svg.querySelector(".bg"), fg = svg.querySelector(".fg"), pulse = svg.querySelector(".pulse"), nodes = [...ch.querySelectorAll(".x-ch-n")];
  const draw = () => {
    const r = ch.getBoundingClientRect(), pts = nodes.map(n => { const b = n.querySelector(".x-ch-dot").getBoundingClientRect(); return [b.left - r.left + b.width / 2, b.top - r.top + b.height / 2]; });
    svg.setAttribute("viewBox", `0 0 ${r.width} ${r.height}`); svg.style.height = r.height + "px";
    let d = `M${pts[0][0]} ${pts[0][1]}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; d += Math.abs(y1 - y0) < 4 ? ` C${(x0 + x1) / 2} ${y0 - 60} ${(x0 + x1) / 2} ${y1 + 60} ${x1} ${y1}` : ` C${x0 + 60} ${(y0 + y1) / 2} ${x1 - 60} ${(y0 + y1) / 2} ${x1} ${y1}`; }
    bg.setAttribute("d", d); fg.setAttribute("d", d); const L = fg.getTotalLength(); fg.dataset.l = L; fg.style.strokeDasharray = L; set(mo ? 0 : 1);
  };
  const set = p => { const L = +fg.dataset.l; fg.style.strokeDashoffset = L * (1 - p); const q = fg.getPointAtLength(L * p); pulse.setAttribute("cx", q.x); pulse.setAttribute("cy", q.y); nodes.forEach((n, i) => n.classList.toggle("on", p >= i / (nodes.length - 1) - .02)); };
  draw(); X._drawChain = draw;
  if (mo) ST.create({ trigger: ch, start: "top 75%", end: "bottom 45%", scrub: .6, onUpdate: s => set(s.progress) });
}
function setupClosing(mo) {
  const sec = xp.querySelector(".x-close"), ws = [...sec.querySelectorAll(".x-close-q span")];
  if (!mo) { ws.forEach(w => w.style.opacity = 1); sec.classList.add("on"); return; }
  sec.classList.add("staged");
  ST.create({ trigger: sec, start: "top 60%", end: "bottom bottom", scrub: .3, onUpdate: s => { const p = s.progress * 1.25; ws.forEach((w, i) => { w.style.opacity = Math.max(.14, Math.min(1, (p * ws.length - i) + .14)); }); sec.classList.toggle("on", s.progress > .72); } });
}

/* ===== التنقل ===== */
function setCur(id) {
  cur = id; const s = SC.find(x => x.id === id);
  document.getElementById("xCur").textContent = s ? s.t : "";
  document.querySelectorAll("[data-sc]").forEach(a => a.toggleAttribute("aria-current", a.dataset.sc === id));
  nav.classList.toggle("on-dark", false);
}
function goScene(id, smooth) {
  const el = xp.querySelector(`[data-scene="${id}"]`); if (!el) return;
  const top = id === "home" ? 0 : el.getBoundingClientRect().top + scrollY - 10;
  scrollTo({ top, behavior: smooth && MO() ? "smooth" : "auto" }); setCur(id);
  xp.focus({ preventScroll: true });
}
let ticking = false;
addEventListener("scroll", () => { if (ticking || admin) return; ticking = true; requestAnimationFrame(() => { ticking = false; const p = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight); document.getElementById("xProg").style.transform = `scaleX(${p})`; nav.classList.toggle("solid", scrollY > 40); }); }, { passive: true });
let rz, lastW = innerWidth; addEventListener("resize", () => { if (innerWidth === lastW && matchMedia("(pointer:coarse)").matches) return; lastW = innerWidth; clearTimeout(rz); rz = setTimeout(() => { if (admin || !built) return; const wasPinned = !!(gal && !gal.native), nowPinned = MO() && WIDE(); if (wasPinned !== nowPinned) { const y = scrollY; build(); scrollTo(0, y); } else { X._drawFlow && X._drawFlow(); X._drawChain && X._drawChain(); ST && ST.refresh(); } }, 200); });
RM.addEventListener?.("change", () => { if (!admin && built) build(); });

function toggleIndex(open) {
  const pnl = document.getElementById("xIndexPanel"), b = document.getElementById("xIndex");
  open = open ?? pnl.hidden; pnl.hidden = !open; b.setAttribute("aria-expanded", open); document.documentElement.classList.toggle("x-lock2", open);
  if (open) pnl.querySelector("a")?.focus();
}
document.addEventListener("click", e => {
  if (admin) return;
  const a = e.target.closest("a[href^='#']");
  if (a && !e.defaultPrevented) {
    const h = a.getAttribute("href").slice(1);
    if (/^p-\d+$/.test(h)) pendingFrom = a.classList.contains("x-cv") ? a : null;
    if (!document.getElementById("xIndexPanel").hidden) toggleIndex(false);
    if (SC.some(s => s.id === h) && location.hash === "#" + h && storyN == null) { e.preventDefault(); goScene(h, true); return; }
  }
  const t = e.target.closest("[data-x]"); if (!t) { if (e.target.id === "xIndexPanel") toggleIndex(false); return; }
  const k = t.dataset.x;
  if (k === "tour") startTour();
  else if (k === "close") { location.hash = "#" + cur; }
  else if (k === "goal") { e.preventDefault(); const g = xp.querySelector(`.x-goal[data-g="${t.dataset.g}"]`); if (g) scrollTo({ top: g.getBoundingClientRect().top + scrollY - 70, behavior: MO() ? "smooth" : "auto" }); }
  else if (k === "dom") { const i = gal ? gal.cvs.findIndex(c => c.dataset.dom === t.dataset.d) : -1; if (i >= 0) galTo(i); }
  else if (k === "galPrev") galStep(-1);
  else if (k === "galNext") galStep(1);
  else if (k === "exp") expShow(t.dataset.n);
  else if (k === "ev") evLightbox(t.dataset.id);
  else if (k === "tourNext") tourGo(tourI + 1);
  else if (k === "tourPrev") tourGo(tourI - 1);
  else if (k === "tourEnd") endTour();
});
document.getElementById("xIndex").onclick = () => toggleIndex();
document.getElementById("xSearch").onclick = () => window.ADMIN && ADMIN.openSearch();
document.getElementById("xTour").onclick = () => startTour();
document.addEventListener("keydown", e => {
  if (admin) return;
  if (e.key === "Escape") { if (!document.getElementById("xIndexPanel").hidden) return toggleIndex(false); if (document.getElementById("dlg").open) return; if (storyN != null) { location.hash = "#" + cur; return; } if (tourI !== null) endTour(); }
  if (tourI !== null && !document.getElementById("dlg").open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) {
    if (e.key === "ArrowLeft" || e.key === "PageDown") { e.preventDefault(); tourGo(tourI + 1); }
    if (e.key === "ArrowRight" || e.key === "PageUp") { e.preventDefault(); tourGo(tourI - 1); }
  }
});

function evLightbox(id) {
  const x = S.list("ev").find(v => v.id === id) || Object.values(S.data.pub || {}).flatMap(p => p.ev || []).find(v => v.id === id); if (!x) return;
  const d = document.getElementById("dlg"), p = byN(x.pn);
  d.className = "x-lb"; d.innerHTML = `<div class="x-lb-in"><button class="x-lb-x" aria-label="إغلاق">${ic("x")}</button>
    <div class="x-lb-pv">${isImg(x) && x.url ? `<img src="${esc(safeUrl(x.url))}" alt="${esc(x.title)}">` : `<span class="x-ev-doc big">${ic(x.kind === "link" ? "link" : "file")}<em>${esc(x.type || "")}</em></span>`}</div>
    <div class="x-lb-b"><p class="x-k">${esc(x.type || "شاهد")} · ${esc(x.date || "دون تاريخ")}</p><h3>${esc(x.title)}</h3>${x.desc ? `<p>${esc(x.desc)}</p>` : ""}<p>البرنامج: <a href="#p-${x.pn}">${esc(p?.name || "")}</a></p>${x.url && !isImg(x) ? `<a class="x-btn" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener">فتح الملف</a>` : ""}</div></div>`;
  d.querySelector(".x-lb-x").onclick = () => d.close(); d.addEventListener("close", () => { d.className = ""; }, { once: true });
  d.querySelector("a[href^='#p-']")?.addEventListener("click", () => d.close());
  d.showModal();
}

/* ===== الجولة الإشرافية ===== */
const TOUR = [
  ["home", "الافتتاحية", "المنظومة وهدفها: من التخطيط إلى الأثر."],
  ["numbers", "الخطة بلغة الأرقام", "التنفيذ، وتحقق المؤشرات، واكتمال البيانات: ثلاثة مفاهيم منفصلة."],
  ["goals", "من الهدف إلى البرنامج", "كل برنامج مربوط بهدفه الاستراتيجي والتشغيلي ومؤشره كما في الخطة."],
  ["follow", "كيف نتابع؟", "ست مراحل متصلة من التخطيط إلى التحسين المستمر."],
  ["p-10", "لأنك مميزة", "رحلة برنامج كامل: تم التنفيذ، ونسبة تحقق المؤشر ١٠٠٪."],
  ["evidence", "أطلس الشواهد", "الشواهد المقبولة لبرامج معتمدة فقط."],
  ["improve", "من النتائج إلى التحسين", "كيف تتحول النتيجة إلى إجراء وإعادة قياس."],
  ["closing", "الختام", "نخطط بوعي، ونتابع بمنهجية، ونقيس لنرتقي."]
];
X.TOUR = TOUR;
function startTour() { tourI = 0; document.body.classList.add("x-touring"); try { const r = document.documentElement.requestFullscreen?.(); r && r.catch && r.catch(() => { }); } catch (e) { } tourGo(0, true); }
function tourGo(i) {
  if (i < 0 || i >= TOUR.length) return; const prev = tourI; tourI = i; const [id] = TOUR[i];
  const evStep = id === "evidence", wasEv = prev !== null && TOUR[prev] && TOUR[prev][0] === "evidence";
  if (evStep || wasEv) { const y = scrollY; build(); scrollTo(0, y); sig = sigNow(); }
  if (id.startsWith("p-")) { location.hash = "#" + id; }
  else { if (storyN != null) { story.hidden = true; story.innerHTML = ""; storyN = null; document.documentElement.classList.remove("x-lock"); } if (location.hash !== "#" + id) location.hash = "#" + id; else goScene(id, true); }
  renderTour();
}
function renderTour() {
  if (tourI === null) return; const [, t, d] = TOUR[tourI]; tourEl.hidden = false;
  tourEl.innerHTML = `<div class="x-tour-in"><span class="x-tour-n">${AR(tourI + 1)}<small>/${AR(TOUR.length)}</small></span><div class="x-tour-t"><b>${esc(t)}</b><p>${esc(d)}</p><span class="x-tour-p">${TOUR.map((_, i) => `<i class="${i <= tourI ? "on" : ""}"></i>`).join("")}</span></div>
  <div class="x-tour-b"><button class="x-btn ghost" data-x="tourPrev" ${tourI === 0 ? "disabled" : ""}>السابقة</button>${tourI < TOUR.length - 1 ? `<button class="x-btn" data-x="tourNext">التالية</button>` : `<button class="x-btn" data-x="tourEnd">إنهاء الجولة</button>`}<button class="x-tour-x" data-x="tourEnd" aria-label="الخروج من الجولة">${ic("x")}</button></div></div>`;
}
function endTour() {
  if (tourI === null) return; const wasEv = TOUR[tourI][0] === "evidence"; tourI = null; tourEl.hidden = true; tourEl.innerHTML = ""; document.body.classList.remove("x-touring");
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
  if (wasEv) { const y = scrollY; build(); scrollTo(0, y); sig = sigNow(); }
}

/* ===== الواجهة العامة ===== */
X.setAdmin = on => {
  if (on === admin) return; admin = on;
  document.body.classList.toggle("xp-mode", !on); document.body.classList.toggle("admin-mode", on);
  app.hidden = !on; xp.hidden = on; nav.hidden = on;
  if (on) { endTour(); toggleIndex(false); if (storyN != null) { story.hidden = true; story.innerHTML = ""; storyN = null; document.documentElement.classList.remove("x-lock"); } killAll(); xp.innerHTML = ""; built = false; firstRoute = true; }
};
X.route = () => {
  if (admin) return;
  if (!built) { build(); sig = sigNow(); }
  const h = decodeURIComponent(location.hash.slice(1)), m = h.match(/^p-(\d+)$/);
  if (m && byN(+m[1])) { openStory(+m[1], pendingFrom); pendingFrom = null; firstRoute = false; return; }
  if (h === "tour") { location.replace("#home"); startTour(); return; }
  if (storyN != null) { closeStory(); firstRoute = false; if (tourI !== null) renderTour(); return; }
  const s = SC.find(x => x.id === h);
  if (s) { const f = firstRoute; requestAnimationFrame(() => goScene(s.id, !f)); }
  firstRoute = false;
  if (tourI !== null) renderTour();
};
X.refresh = () => {
  if (admin) return;
  const sg = sigNow(); if (built && sg === sig) return; sig = sg;
  const y = scrollY, sN = storyN; build(); scrollTo(0, y);
  if (sN != null) { story.innerHTML = storyHtml(byN(sN)); storyReveal(); }
};
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!admin && built) { X._drawFlow && X._drawFlow(); X._drawChain && X._drawChain(); ST && ST.refresh(); } });
}
