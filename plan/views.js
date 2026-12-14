const V = {};
/* ===== المسارات ===== */
const ROUTES = [
  { id: "home", t: "نظرة عامة", i: "home", g: "العرض" },
  { id: "journal", t: "المجلة التنفيذية", i: "journal", g: "العرض" },
  { id: "command", t: "لوحة القيادة", i: "gauge", g: "التحليل" },
  { id: "lens", t: "عدسة الأداء", i: "lens", g: "التحليل" },
  { id: "fingerprint", t: "بصمة الأداء", i: "finger", g: "التحليل" },
  { id: "monitor", t: "الرصد والمتابعة", i: "monitor", g: "التحليل" },
  { id: "governance", t: "آلية المتابعة والحوكمة", i: "cycle", g: "الخطة" },
  { id: "atlas", t: "الخريطة الحية للأهداف", i: "atlas", g: "الخطة" },
  { id: "wall", t: "جدارية الإنجاز", i: "wall", g: "الخطة" },
  { id: "timeline", t: "الخريطة الزمنية", i: "timeline", g: "الخطة" },
  { id: "evidence", t: "أطلس الشواهد", i: "folder", g: "التوثيق والقرار" },
  { id: "decisions", t: "غرفة القرار", i: "route", g: "التوثيق والقرار" },
  { id: "meetings", t: "الاجتماعات والاعتماد", i: "calendar", g: "التوثيق والقرار" },
  { id: "memory", t: "ذاكرة العام", i: "memory", g: "التوثيق والقرار" },
  { id: "people", t: "المسؤوليات والأدوار", i: "people", g: "الفريق والأرشيف" },
  { id: "archive", t: "الأرشيف", i: "archive", g: "الفريق والأرشيف" }
];
const P = window.PROGRAMS, PLAN = window.PLAN;
const byN = n => P.find(p => p.n === +n);
const UI = { f: { q: "", domain: "", status: "", lead: "" }, zoom: 3, stage: 0, atlas: null, tab: "about", lensScope: "", fpScope: "all", evF: { pn: "", type: "", review: "" }, tourEvApproved: false };

const head = (eyebrow, title, lede, side = "") => `<header class="head"><div><div class="eyebrow">${esc(eyebrow)}</div><h1 class="h-page">${title}</h1>${lede ? `<p class="lede">${lede}</p>` : ""}</div><div class="row noprint">${side}</div></header>`;
const empty = (t, d, btn = "") => `<div class="empty"><b>${esc(t)}</b>${esc(d)}${btn ? `<div>${btn}</div>` : ""}</div>`;
const leads = () => { const m = new Map(); for (const p of P) { const k = leadKey(p.lead); if (!m.has(k)) m.set(k, { name: leadName(p.lead), raw: p.lead, ps: [] }); m.get(k).ps.push(p); } return [...m.values()]; };
const filtered = () => P.filter(p => {
  const f = UI.f, e = eff(p);
  if (f.domain && p.domain !== f.domain) return false;
  if (f.status && e.status !== f.status) return false;
  if (f.lead && leadKey(p.lead) !== f.lead) return false;
  if (f.q) { const q = norm(f.q); const hay = norm([p.name, p.cardName, ...(p.aka || []), ...(p.merged || []), p.lead, p.leadCard, p.n, p.goal, p.kpi].join(" ")); if (!q.split(" ").every(w => hay.includes(w))) return false; }
  return true;
});
const filterBar = (withSearch = true) => `<div class="filters noprint" role="search">
  ${withSearch ? `<input type="search" id="fq" placeholder="ابحثي باسم البرنامج أو المسؤولة أو الرقم" value="${esc(UI.f.q)}" aria-label="بحث في البرامج">` : ""}
  <select id="fdom" aria-label="المجال"><option value="">كل المجالات</option>${DOMAINS.map(d => `<option ${UI.f.domain === d ? "selected" : ""}>${d}</option>`).join("")}</select>
  <select id="flead" aria-label="المسؤولة"><option value="">كل المسؤولات</option>${leads().map(l => `<option value="${esc(leadKey(l.raw))}" ${UI.f.lead === leadKey(l.raw) ? "selected" : ""}>${esc(l.name)}</option>`).join("")}</select>
  <select id="fst" aria-label="الحالة"><option value="">كل الحالات</option>${Object.entries(STATUS).filter(([k]) => k !== "hidden" || isEvaluator()).map(([k, v]) => `<option value="${k}" ${UI.f.status === k ? "selected" : ""}>${v}</option>`).join("")}</select>
  ${(UI.f.q || UI.f.domain || UI.f.lead || UI.f.status) ? `<button class="btn sm ghost" data-act="clearf">مسح المرشحات</button>` : ""}
</div>`;
const srcNote = () => isEvaluator() ? `<div class="notice">${ic("seal")}<div>تعرض هذه الصفحة المحتوى المعتمد من صاحبة الصلاحية فقط. البرامج التي لم تُعتمد تظهر «بانتظار الاعتماد».</div></div>`
  : `<div class="notice dash">${ic("info")}<div>الحالات ونسب التحقق غير المحدّثة في المنظومة مصدرها <b>بيانات المتابعة الأولية</b> من النسخة السابقة، وتحتاج مراجعة الصور والسجل قبل الاعتماد الرسمي.</div></div>`;

/* ======================= الرئيسية ======================= */
V.home = () => {
  const m = metrics(P), hist = recentHist(6);
  const ticks = P.map((p, i) => { const a = -Math.PI / 2 + i / P.length * Math.PI * 2, e = eff(p); const x = 300 + Math.cos(a) * 272, y = 300 + Math.sin(a) * 272; const on = EXEC.has(e.status); return `<a href="#admin-p-${p.n}" aria-label="${esc(p.name)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${on ? 5 : 4}" fill="${on ? "var(--dust)" : "var(--paper)"}" stroke="var(--silk)" stroke-width="1.2"><title>${esc(p.n + ". " + p.name)}</title></circle></a>`; }).join("");
  const st = PLAN.stages.map((s, i) => { const a = -Math.PI / 2 + i / 6 * Math.PI * 2; return { x: 300 + Math.cos(a) * 196, y: 300 + Math.sin(a) * 196, s, i }; });
  const poly = st.map(o => `${o.x.toFixed(1)},${o.y.toFixed(1)}`).join(" ");
  return `
  <section class="cover">
    <div>
      <img class="logo" src="assets/logo.jpg" alt="شعار مدارس بنات الغد الأهلية">
      <div class="meta"><b>${esc(PLAN.school)}</b><span>·</span><span>${esc(PLAN.section)}</span><span>·</span><span>العام الدراسي ${esc(PLAN.year)}</span></div>
      <h1>${esc(PLAN.title)}</h1>
      <p class="sub">${esc(PLAN.subtitle)}</p>
      <div class="motto">${esc(PLAN.motto)}</div>
      <div class="row cta"><a class="btn solid" href="#tour">${ic("play")}ابدئي الجولة الإشرافية</a><a class="btn" href="#admin-command">${ic("gauge")}لوحة القيادة</a></div>
      <p class="muted" style="margin-top:18px;font-size:14px">مديرة المدرسة: ${esc(PLAN.principal)}${TODAY_H ? ` · اليوم ${esc(longH(TODAY_H))}` : ""}</p>
    </div>
    <div class="orbit" aria-label="دورة الأداء: ست مراحل حول برامج الخطة التسعة والثلاثين">
      <svg viewBox="0 0 600 600" role="img">
        <circle cx="300" cy="300" r="272" fill="none" stroke="var(--line)"/>
        <circle cx="300" cy="300" r="196" fill="none" stroke="var(--pearl)" class="flow" stroke-width="1.4"/>
        <polygon points="${poly}" fill="none" stroke="var(--pearl)"/>
        ${st.map(o => `<line x1="300" y1="300" x2="${o.x.toFixed(1)}" y2="${o.y.toFixed(1)}" stroke="var(--line)"/>`).join("")}
        <circle cx="300" cy="300" r="128" fill="var(--paper)" stroke="var(--pearl)"/>
        ${ticks}
        ${st.map(o => `<a href="#admin-governance" class="node" data-stage="${o.i}" aria-label="المرحلة ${AR(o.i + 1)}: ${esc(o.s.t)}"><circle class="c" cx="${o.x.toFixed(1)}" cy="${o.y.toFixed(1)}" r="30" fill="var(--paper)" stroke="var(--dust)" stroke-width="1.4"/><text x="${o.x.toFixed(1)}" y="${(o.y + 5).toFixed(1)}" text-anchor="middle" style="font-weight:300;font-size:20px;fill:var(--deep)">${AR(o.i + 1)}</text><text x="${o.x.toFixed(1)}" y="${(o.y + (o.y < 300 ? -42 : 52)).toFixed(1)}" text-anchor="middle">${esc(o.s.t)}</text></a>`).join("")}
      </svg>
      <div class="big"><div><strong>${AR(39)}</strong><span>برنامجًا في الخطة التشغيلية</span></div></div>
    </div>
  </section>
  <section class="glance" aria-label="لمحة عن الأداء">
    <div><strong>${pct(m.avg)}</strong><span>متوسط تحقق المؤشرات المسجلة</span><small>متوسط وصفي لـ${AR(m.rec)} قيمة مسجلة؛ ليس نسبة إنجاز الخطة</small></div>
    <div><strong>${AR(m.rec)}<small style="font-size:.45em;color:var(--muted)"> / ${AR(m.N)}</small></strong><span>تغطية تسجيل المؤشرات</span><small>${pct(m.cov)} تقريبًا</small></div>
    <div><strong>${AR(m.N - m.rec)}</strong><span>مؤشرات بانتظار التسجيل</span><small>تُعرض «لم يسجل بعد»</small></div>
    <div><strong>${AR(m.executed)}</strong><span>برامج منفذة وفق السجل</span><small>${AR(m.confirm)} تحتاج تأكيدًا · ${AR(m.unset)} غير محددة</small></div>
  </section>
  <section class="split">
    <div class="essay"><div class="eyebrow">المقدمة</div><p style="font-size:17.5px">${esc(PLAN.intro)}</p>
      <div class="eyebrow" style="margin-top:22px">أهداف المنظومة</div><ol class="aims">${PLAN.aims.map(a => `<li><span>${esc(a)}</span></li>`).join("")}</ol></div>
    <div><div class="panel"><h3 style="display:flex;justify-content:space-between;align-items:center">نبض المدرسة <a class="btn sm ghost" href="#admin-memory">ذاكرة العام</a></h3>
      <p class="muted" style="font-size:14px">آخر التحديثات الفعلية مرتبة زمنيًا.</p>
      ${hist.length ? `<ul class="pulse">${hist.map(h => `<li><div><a href="#admin-p-${h.pn}">${esc(byN(h.pn)?.name || "المنظومة")}</a> — ${esc(h.summary)}<small>${esc(stamp(h.at))} · ${esc(who(h.uid))}</small></div></li>`).join("")}</ul>` : empty("لا توجد أحداث حتى تُسجل", "تظهر هنا التحديثات بعد حفظها من صفحات البرامج.")}
    </div></div>
  </section>
  <section class="tiles" aria-label="مداخل المنظومة">${ROUTES.filter(r => r.id !== "home").map(r => `<a class="tile" href="#admin-${r.id}">${ic(r.i)}<b>${esc(r.t)}</b><span>${esc(TILE[r.id] || "")}</span></a>`).join("")}</section>`;
};
const TILE = { tour: "عرض كامل الشاشة خطوة بخطوة لفريق التقويم", journal: "تقرير تحريري من البيانات الحالية قابل للطباعة", command: "مؤشرات وتوزيعات مع مرشحات مترابطة", lens: "المستهدف والفعلي والفجوة للمقارن فقط", fingerprint: "محاور القياس والتوثيق والتحسين", monitor: "قائمة إجراءات تكشف النواقص", governance: "دورة المتابعة بمراحلها الست", atlas: "من الهدف الاستراتيجي إلى البرنامج", wall: "أغلفة البرامج التسعة والثلاثين", timeline: "مدد البرامج ومواعيد المتابعة هجريًا", evidence: "رفع الشواهد وربطها ومراجعتها", decisions: "من نتيجة إلى إجراء إلى إعادة قياس", meetings: "محاضر ومراجعات وسجل اعتماد", memory: "خط زمني للأحداث الفعلية", people: "دليل المسؤولات وبرامجهن", archive: "تصدير واستيراد ونسخ احتياطية" };
function recentHist(n = 1e9) {
  const out = []; for (const [uid, d] of Object.entries(S.data.hist)) for (const e of (d.entries || [])) out.push({ ...e, uid });
  return out.sort((a, b) => b.at - a.at).slice(0, n);
}

/* ======================= لوحة القيادة ======================= */
const SCOL = { done: "var(--deep)", done_ontime: "var(--dust)", in_progress: "var(--rose)", planned: "var(--silk)", confirm: "var(--pearl)", unset: "var(--ice)", hidden: "var(--ice)" };
V.command = () => {
  const list = filtered(), m = metrics(list);
  const C = 2 * Math.PI * 62, cov = (m.cov || 0) / 100;
  const stOrder = ["done", "done_ontime", "in_progress", "planned", "confirm", "unset", "hidden"];
  const counts = stOrder.map(k => [k, m.E.filter(([, e]) => e.status === k).length]).filter(([, c]) => c);
  const doms = DOMAINS.map(d => { const L = list.filter(p => p.domain === d); return [d, L, metrics(L)]; }).filter(([, L]) => L.length);
  return head("لوحة القيادة", "نظرة شاملة على التنفيذ", "نظرة شاملة على تنفيذ الخطة، واكتمال القياسات، والشواهد، وفرص التحسين.", `<a class="btn" href="#admin-journal">${ic("journal")}المجلة التنفيذية</a>`)
    + srcNote() + filterBar(false) + `<p class="count" aria-live="polite">${AR(list.length)} من ${AR(39)} برنامجًا ضمن المرشحات</p>
  <div class="bento">
    <div class="panel b-hero"><div><div class="eyebrow">متوسط تحقق المؤشرات المسجلة</div><div class="mega num">${m.avg == null ? "—" : AR(Math.round(m.avg))}<sup>${m.avg == null ? "" : "٪"}</sup></div></div>
      <div><p style="max-width:52ch">متوسط وصفي = مجموع النسب المسجلة ÷ عددها، لـ<b>${AR(m.rec)}</b> قيمة مسجلة من ${AR(m.N)}. ليس نسبة إنجاز الخطة ولا درجة تقويم خارجي، ولا تدخل فيه القيم غير المسجلة.</p>
      <div class="row"><span class="chip k">${ic("target")}التغطية ${pct(m.cov)}</span><span class="chip">${AR(m.N - m.rec)} لم يسجل بعد</span>${m.comparable ? `<span class="chip">${AR(m.comparable)} قابل لحساب الفجوة</span>` : ""}</div></div></div>
    <div class="panel b-cov"><h3>تغطية تسجيل المؤشرات</h3><div class="row" style="gap:20px;align-items:center;flex-wrap:nowrap"><div class="ring"><svg viewBox="0 0 150 150"><circle cx="75" cy="75" r="62" fill="none" stroke="var(--ice)" stroke-width="14"/><circle cx="75" cy="75" r="62" fill="none" stroke="var(--dust)" stroke-width="14" stroke-linecap="round" stroke-dasharray="${(C * cov).toFixed(1)} ${C.toFixed(1)}"/></svg><b style="font-size:22px">${AR(m.rec)} من ${AR(m.N)}</b></div>
      <p class="muted" style="margin:0">${AR(m.rec)} برنامجًا لها نسبة تحقق مسجلة، و${AR(m.N - m.rec)} بانتظار التسجيل. القيم المفقودة لا تُعامل صفرًا.</p></div></div>
    <div class="panel b-exec"><h3>البرامج المنفذة</h3><div style="display:flex;align-items:baseline;gap:10px"><span style="font-size:54px;font-weight:200;line-height:1">${AR(m.executed)}</span><span class="muted">من ${AR(m.N)} · ${pct(m.execPct)}</span></div>
      <div class="minirow"><span>تحتاج تأكيدًا (لا تدخل في المنفذة)</span><b>${AR(m.confirm)}</b></div><div class="minirow"><span>غير محددة</span><b>${AR(m.unset)}</b></div><div class="minirow"><span>قيد التنفيذ / مخطط</span><b>${AR(m.inprog + m.planned)}</b></div>
      <p class="muted" style="font-size:13px;margin:8px 0 0">انتهاء الموعد لا يُعد دليل تنفيذ أو تأخر.</p></div>
    <div class="panel b-stat"><h3>توزيع الحالات التنفيذية</h3><div class="dist" role="img" aria-label="توزيع الحالات">${counts.map(([k, c]) => `<i style="flex:${c};background:${SCOL[k]}" title="${STATUS[k]}: ${AR(c)}"></i>`).join("")}</div>
      <div class="legend">${counts.map(([k, c]) => `<span><i style="background:${SCOL[k]};border:1px solid var(--silk)"></i>${STATUS[k]} ${AR(c)}</span>`).join("")}</div></div>
    <div class="panel b-dom"><h3>المجالات</h3>${doms.map(([d, L, dm]) => `<div class="hbar"><span>${esc(d)}</span><div class="t">${stOrder.map(k => { const c = L.filter(p => eff(p).status === k).length; return c ? `<i style="flex:${c};background:${SCOL[k]}" title="${STATUS[k]} ${AR(c)}"></i>` : ""; }).join("")}</div><span class="v">${AR(L.length)} · ${dm.avg == null ? "—" : pct(dm.avg)}</span></div>`).join("")}
      <p class="muted" style="font-size:13px;margin:6px 0 0">الرقم الأخير: متوسط النسب المسجلة في المجال (${"—"} عند عدم وجود قيم).</p></div>
    <div class="panel b-leads"><div class="row" style="justify-content:space-between"><h3>خريطة التسجيل: برنامج لكل مربع</h3><div class="legend" style="margin:0"><span><i style="background:var(--dust)"></i>نسبة مسجلة</span><span><i style="border:1.5px dotted var(--silk)"></i>لم يسجل بعد</span></div></div>
      <div class="dots" style="margin-top:10px">${m.E.map(([p, e]) => `<a href="#admin-p-${p.n}" class="${e.kpiPct != null ? "v" : "x"}" title="${esc(p.n + ". " + p.name + " — " + (e.kpiPct != null ? pct(e.kpiPct) : "لم يسجل بعد"))}" aria-label="${esc(p.name)}"></a>`).join("")}</div>
      <div class="grid g4" style="margin-top:16px">${[["برامج لها شواهد", m.withEv], ["شواهد مقبولة", m.evAccepted], ["قياسات أثر موثقة", m.impact], ["برامج معتمدة", m.approved]].map(([t, v]) => `<div><div style="font-size:30px;font-weight:300">${AR(v)}<span class="muted" style="font-size:15px"> / ${AR(m.N)}</span></div><div class="muted" style="font-size:13.5px">${t}</div></div>`).join("")}</div></div>
  </div>`;
};

/* ======================= الحوكمة ======================= */
V.governance = () => {
  const s = PLAN.stages[UI.stage], gA = approvalFor("governance", "mechanism");
  const seg = (i) => { const a0 = -Math.PI / 2 + i / 6 * Math.PI * 2 + .02, a1 = -Math.PI / 2 + (i + 1) / 6 * Math.PI * 2 - .02, R = 250, r = 132, c = 280; const p = (a, rr) => `${(c + Math.cos(a) * rr).toFixed(1)} ${(c + Math.sin(a) * rr).toFixed(1)}`; const am = (a0 + a1) / 2; return `<g class="seg-g" tabindex="0" role="button" aria-pressed="${i === UI.stage}" data-stage="${i}" aria-label="المرحلة ${AR(i + 1)}: ${esc(PLAN.stages[i].t)}"><path class="s" d="M${p(a0, r)} L${p(a0, R)} A${R} ${R} 0 0 1 ${p(a1, R)} L${p(a1, r)} A${r} ${r} 0 0 0 ${p(a0, r)}Z"/><text class="n" x="${(c + Math.cos(am) * 192).toFixed(1)}" y="${(c + Math.sin(am) * 192 - 6).toFixed(1)}" text-anchor="middle">${AR(i + 1)}</text><text x="${(c + Math.cos(am) * 192).toFixed(1)}" y="${(c + Math.sin(am) * 192 + 20).toFixed(1)}" text-anchor="middle">${esc(PLAN.stages[i].t)}</text></g>`; };
  return head("آلية المتابعة والحوكمة", "دورة من ست مراحل", "من إدراج الخطة إلى إعادة القياس: لكل مرحلة إجراء ومخرج ومسؤولية، وكل مخرج مدخل للمرحلة التالية.",
    gA ? `<span class="chip k">${ic("seal")}معتمدة من صاحبة الصلاحية · ${esc(stamp(gA.at))}</span>` : `<span class="chip">صياغة مقترحة للاعتماد</span>${isPrincipal() && canWrite() ? `<button class="btn sm solid" data-act="approve" data-kind="governance" data-ref="mechanism">${ic("seal")}اعتماد الآلية</button>` : ""}`)
    + `<div class="gov"><div class="wheel"><svg viewBox="0 0 560 560" role="group" aria-label="مراحل الآلية">${[0, 1, 2, 3, 4, 5].map(seg).join("")}
      <circle cx="280" cy="280" r="118" fill="var(--ice)" stroke="var(--pearl)"/><text x="280" y="270" text-anchor="middle" style="font:600 17px var(--f)">من التخطيط</text><text x="280" y="298" text-anchor="middle" style="font:600 17px var(--f);fill:var(--deep)">إلى الأثر</text></svg></div>
    <div class="stage-card" aria-live="polite"><div class="big">${AR(UI.stage + 1)}</div><h2 style="font-size:clamp(26px,2.6vw,36px);margin:6px 0 14px">${esc(s.t)}</h2>
      <dl class="kv"><dt>الإجراء</dt><dd>${esc(s.a)}</dd><dt>المخرج</dt><dd>${esc(s.o)}</dd><dt>المسؤولية</dt><dd>${esc(s.who)}</dd></dl>
      <div class="row" style="margin-top:16px"><button class="btn sm" data-act="stage" data-d="-1">${ic("chevL")}السابقة</button><button class="btn sm" data-act="stage" data-d="1">التالية${ic("chev")}</button><a class="btn sm ghost" href="#admin-${s.route}">المسار المرتبط في المنظومة</a></div></div></div>
    <div class="grid g2" style="margin-top:clamp(24px,3vw,40px)">
      <div class="panel ice"><h3>الدورية ${gA ? "" : `<span class="chip" style="margin-inline-start:6px">مقترحة — لا تُعرض بوصفها معتمدة قبل موافقة المديرة</span>`}</h3><p style="margin:0">${esc(PLAN.cadence)}</p></div>
      <div class="panel"><h3>الاعتماد</h3><p style="margin:0">اعتماد النتائج والقرارات من صلاحية <b>مديرة المدرسة ${esc(PLAN.principal)}</b>. يُسجل كل اعتماد في وثيقة خاصة بصاحبته لا يملك غيرها تعديلها، ويظهر في <a href="#admin-meetings">سجل الاعتماد</a>.</p></div>
    </div>
    <h2 style="font-size:24px;margin:34px 0 12px">الأدوار والصلاحيات <span class="chip">مقترح تنظيمي</span></h2>
    <div class="scroll"><table class="stack"><thead><tr><th>الدور</th><th>المسؤولية</th><th>الصلاحية في المنظومة</th></tr></thead><tbody>${PLAN.roles.map(r => `<tr><td><b>${esc(r.r)}</b></td><td>${esc(r.d)}</td><td>${esc(r.lvl)}</td></tr>`).join("")}</tbody></table></div>`;
};

/* ======================= الخريطة الحية ======================= */
const SKEY = s => norm(s).replace(/[،,]/g, "").replace(/مهارات /g, "").replace(/\s+/g, " ");
function goalsList() { const m = new Map(); for (const p of P) { const k = SKEY(p.strategic); if (!m.has(k)) m.set(k, { k, t: p.strategic, vars: new Set(), ps: [] }); const g = m.get(k); g.vars.add(p.strategic); g.ps.push(p); } return [...m.values()]; }
V.atlas = () => {
  const G = goalsList(), W = 1120, c = W / 2, R1 = 180, R2 = 340; let slot = 0, nodes = "", lines = "", labels = "";
  const step = Math.PI * 2 / (P.length + G.length), A = k => -Math.PI / 2 + step * (k + .5);
  G.forEach((g, gi) => {
    const a0 = A(slot), a1 = A(slot + g.ps.length - 1), am = (a0 + a1) / 2;
    const gx = c + Math.cos(am) * R1, gy = c + Math.sin(am) * R1;
    lines += `<path class="ln" data-g="${gi}" d="M${c} ${c} Q ${(c + Math.cos(am) * R1 * .5).toFixed(1)} ${(c + Math.sin(am) * R1 * .5 + 10).toFixed(1)} ${gx.toFixed(1)} ${gy.toFixed(1)}"/>`;
    g.ps.forEach((p, i) => {
      const a = A(slot + i), px = c + Math.cos(a) * R2, py = c + Math.sin(a) * R2, e = eff(p);
      lines += `<path class="ln" data-g="${gi}" data-p="${p.n}" d="M${gx.toFixed(1)} ${gy.toFixed(1)} Q ${(c + Math.cos(a) * (R2 - 70)).toFixed(1)} ${(c + Math.sin(a) * (R2 - 70)).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}"/>`;
      const right = Math.cos(a) >= 0, lx = c + Math.cos(a) * (R2 + 16), ly = c + Math.sin(a) * (R2 + 16), deg = a * 180 / Math.PI + (right ? 0 : 180);
      nodes += `<g class="nd prog ${e.ev.length ? "has" : ""}" tabindex="0" role="button" data-p="${p.n}" data-g="${gi}" aria-label="${esc(p.name)}"><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${e.kpiPct != null ? 8 : 6}"/></g>`;
      labels += `<text data-p="${p.n}" data-g="${gi}" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" dominant-baseline="central" transform="rotate(${deg.toFixed(1)} ${lx.toFixed(1)} ${ly.toFixed(1)})" text-anchor="${right ? "end" : "start"}">${esc(p.name)}</text>`;
    });
    slot += g.ps.length + 1;
    const words = g.t.split(" "), half = Math.ceil(words.length / 2), tx = c + Math.cos(am) * (R1 - 4), ty = c + Math.sin(am) * (R1 - 4);
    nodes += `<g class="nd goal" tabindex="0" role="button" data-g="${gi}" aria-label="الهدف الاستراتيجي: ${esc(g.t)}"><circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="${14 + g.ps.length * 1.3}"/><text class="g" x="${tx.toFixed(1)}" y="${(ty - 26 - g.ps.length).toFixed(1)}" text-anchor="middle">${AR(gi + 1)}</text></g>`;
  });
  UI._G = G;
  return head("الخريطة الحية للأهداف", "من الهدف إلى البرنامج", "كل خيط علاقة واردة في بطاقة البرنامج بالخطة: الهدف الاستراتيجي ← البرنامج ← هدفه التفصيلي ومؤشره. لا تُرسم علاقات غير موثقة.")
    + `<div class="atlas-wrap"><div class="atlas"><svg viewBox="0 0 ${W} ${W}" role="group" aria-label="خريطة الأهداف والبرامج">
      <circle cx="${c}" cy="${c}" r="${R2}" fill="none" stroke="var(--line)" stroke-dasharray="2 5"/><circle cx="${c}" cy="${c}" r="${R1}" fill="none" stroke="var(--line)"/>
      ${lines}${labels}${nodes}<g class="nd root"><circle cx="${c}" cy="${c}" r="34"/><text x="${c}" y="${c + 5}" text-anchor="middle" style="fill:#fff;font:600 13px var(--f)">الخطة</text></g></svg>
      <div class="legend" style="padding:0 10px 8px"><span><i style="background:var(--ice);border:1px solid var(--dust);border-radius:50%"></i>هدف استراتيجي</span><span><i style="border:1.4px solid var(--silk);border-radius:50%"></i>برنامج</span><span><i style="background:var(--dust);border-radius:50%"></i>برنامج له شاهد</span><span>الدائرة الأكبر = نسبة مسجلة</span></div></div>
      <aside class="side panel" id="atlasSide" aria-live="polite">${atlasSide()}</aside></div>
    <h2 style="font-size:22px;margin:30px 0 12px">الأهداف الاستراتيجية</h2>
    <ol class="aims">${G.map((g, i) => `<li><span><button class="btn sm ghost" data-act="atlasG" data-g="${i}" style="padding:0;min-height:0;font-weight:600;text-align:start">${esc(g.t)}</button> <span class="muted">— ${AR(g.ps.length)} برامج</span>${g.vars.size > 1 ? `<br><small class="muted">ترد بصيغ مختلفة في البطاقات: ${[...g.vars].map(esc).join(" / ")}</small>` : ""}</span></li>`).join("")}</ol>`;
};
function atlasSide() {
  const s = UI.atlas;
  if (!s) return `<h3>اختاري هدفًا أو برنامجًا</h3><p class="muted">انقري أي عقدة لعرض روابطها. العقد الداخلية أهداف استراتيجية، والخارجية برامج.</p>`;
  if (s.g != null) { const g = UI._G[s.g]; return `<div class="eyebrow">هدف استراتيجي ${AR(s.g + 1)}</div><h3 style="font-size:20px">${esc(g.t)}</h3><p class="muted">${AR(g.ps.length)} برامج مرتبطة</p><div class="plist">${g.ps.map(p => `<a href="#admin-p-${p.n}">${esc(p.name)}</a>`).join("")}</div>`; }
  const p = byN(s.p), e = eff(p);
  return `<div class="eyebrow">برنامج ${AR(p.n)}</div><h3 style="font-size:21px">${esc(p.name)}</h3>${stTag(e.status)}<dl class="kv" style="margin-top:10px"><dt>الهدف الاستراتيجي</dt><dd>${esc(p.strategic)}</dd><dt>الهدف التفصيلي</dt><dd>${esc(p.goal)}</dd><dt>المؤشر</dt><dd>${esc(p.kpi)}</dd><dt>نسبة التحقق</dt><dd>${e.kpiPct != null ? pct(e.kpiPct) : `<span class="pend">لم يسجل بعد</span>`}</dd><dt>الشواهد</dt><dd>${e.ev.length ? AR(e.ev.length) : `<span class="pend">لا توجد شواهد مضافة</span>`}</dd></dl><a class="btn sm solid" style="margin-top:12px" href="#admin-p-${p.n}">صفحة البرنامج</a>`;
}

/* ======================= الجدارية ======================= */
V.wall = () => {
  const list = filtered();
  return head("جدارية الإنجاز", `${AR(39)} غلافًا رقميًا`, "لكل برنامج غلاف وأيقونة ومسار ثابت. ابحثي وصفّي ثم افتحي الصفحة الكاملة.") + srcNote() + filterBar() +
    `<p class="count" aria-live="polite" id="wallCount">${AR(list.length)} برنامجًا</p>` +
    (list.length ? `<div class="wall">${list.map(p => coverCard(p)).join("")}</div>` : empty("لا توجد نتائج", "جرّبي كلمة أخرى أو امسحي المرشحات."));
};
function coverCard(p) {
  const e = eff(p), wide = [1, 10, 15, 17, 24, 33].includes(p.n);
  return `<a class="cv ${wide ? "w2" : ""}" href="#admin-p-${p.n}"><div class="art">${pattern(p, wide ? 520 : 300, 170)}<span class="no">${AR(p.n)}</span><span class="ic">${ic(p.icon)}</span></div>
  <div class="body"><span class="chip">${esc(p.domain)}</span><h3>${esc(p.name)}</h3><span class="who">${esc(leadName(p.lead))}</span>
  <div class="foot">${stTag(e.status)}<span class="kp">${e.kpiPct != null ? `<b>${pct(e.kpiPct)}</b> تحقق` : "لم يسجل بعد"}</span></div></div></a>`;
}

/* ======================= صفحة البرنامج ======================= */
const TABS = [["about", "التعريف والخطة"], ["exec", "التنفيذ والمؤشر"], ["log", "سجل المتابعة"], ["ev", "الشواهد"], ["impact", "قياس الأثر"], ["improve", "التحسين"], ["review", "المراجعة والاعتماد"], ["report", "التقرير"]];
V.program = n => {
  const p = byN(n); if (!p) return empty("البرنامج غير موجود", "تحققي من الرابط.");
  const e = eff(p), decs = S.list("dec").filter(d => +d.pn === p.n);
  const steps = [["مدرج في الخطة", true], ["تحديث مسجل", !!e.live], ["شواهد", e.ev.length > 0], ["قياس", e.kpiPct != null], ["مراجعة واعتماد", e.approved], ["تحسين وإعادة قياس", decs.some(d => ["closed", "continued"].includes(d.status))]];
  const prev = byN(p.n - 1), next = byN(p.n + 1);
  return `<nav class="row noprint" style="justify-content:space-between;margin-bottom:14px"><a class="btn sm ghost" href="#admin-wall">${ic("chevL")}الجدارية</a><span class="row">${prev ? `<a class="btn sm" href="#admin-p-${prev.n}" aria-label="البرنامج السابق: ${esc(prev.name)}">${ic("chevL")}${esc(prev.name)}</a>` : ""}${next ? `<a class="btn sm" href="#admin-p-${next.n}" aria-label="البرنامج التالي: ${esc(next.name)}">${esc(next.name)}${ic("chev")}</a>` : ""}</span></nav>
  <section class="p-cover">${pattern(p, 900, 340)}<div class="txt"><div class="no">${AR(p.n)}</div><span class="chip k">${esc(p.domain)}</span><h1>${esc(p.name)}</h1>
    <div class="row">${stTag(e.status)}<span class="chip">${esc(leadName(p.lead))}</span><span class="chip">${esc(p.start)} — ${esc(p.end)}</span>${e.approved ? `<span class="chip k">${ic("seal")}معتمد</span>` : e.review === "pending" ? `<span class="chip">بانتظار المراجعة</span>` : ""}</div></div><div class="ic">${ic(p.icon)}</div></section>
  <div class="journey" aria-label="رحلة البرنامج">${steps.map(([t, ok]) => `<div class="${ok ? "ok" : ""}"><i></i>${esc(t)}</div>`).join("")}</div>
  <div class="tabs noprint" role="tablist">${TABS.filter(([k]) => !isEvaluator() || !["log"].includes(k)).map(([k, t]) => `<button role="tab" aria-selected="${UI.tab === k}" data-tab="${k}">${t}</button>`).join("")}</div>
  <div id="tabBody" role="tabpanel">${(TAB[UI.tab] || TAB.about)(p, e, decs)}</div>`;
};
const val = (v, t = "لم يسجل بعد") => v == null || v === "" ? `<span class="pend">${t}</span>` : esc(v);
const TAB = {};
TAB.about = (p, e) => `<div class="facts"><div><span>البداية</span><strong>${esc(p.start)}</strong></div><div><span>النهاية</span><strong>${esc(p.end)}</strong></div><div><span>مواعيد المتابعة</span><strong>${AR(p.follow.length)}</strong></div><div><span>صفحة الخطة</span><strong>${AR(p.page)}</strong></div></div>
  <div class="grid g2" style="margin-top:22px;align-items:start"><div>
  <div class="eyebrow">الهدف التفصيلي كما في الخطة</div><p class="quote">${esc(p.goal)}</p>
  <dl class="kv"><dt>المجال</dt><dd>${esc(p.domain)}<br><small class="muted">${esc(p.sub)}</small></dd><dt>الهدف الاستراتيجي</dt><dd>${esc(p.strategic)}</dd><dt>المؤشر</dt><dd>${esc(p.kpi)}</dd><dt>المستهدف المرجعي</dt><dd>${esc(p.target0)}</dd><dt>الفئة المستهدفة</dt><dd>${esc(p.tg)}</dd>
  <dt>المسؤولة</dt><dd>${esc(p.lead)}${p.leadCard !== p.lead ? `<br><small class="muted">في البطاقة: ${esc(p.leadCard)}</small>` : ""}</dd><dt>المساندة</dt><dd>${val(p.support)}</dd>
  <dt>مواعيد المتابعة</dt><dd><div class="row">${p.follow.map(f => `<span class="chip">${esc(f)}</span>`).join("")}</div></dd><dt>طبيعة التنفيذ</dt><dd>${esc(p.flow)} · ${esc(p.span)}</dd>
  ${(p.aka || []).length || p.cardName ? `<dt>يرد أيضًا باسم</dt><dd>${esc([p.cardName, ...(p.aka || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).join("، "))}</dd>` : ""}
  ${p.merged ? `<dt>برنامج مدمج</dt><dd>${esc(p.merged.join(" + "))} — يُعدّ برنامجًا واحدًا</dd>` : ""}
  <dt>المرجع الأصلي</dt><dd><button class="btn sm" data-act="ref" data-page="${p.page}">${ic("file")}عرض المرجع الأصلي · ص ${AR(p.page)}</button></dd></dl></div>
  <div><div class="panel"><h3>الإجراءات التنفيذية والموارد</h3><dl class="kv"><dt>المتطلبات والموارد</dt><dd>${val(p.req, "يُستكمل")}</dd><dt>المكان</dt><dd>${val(p.place, "يُستكمل")}</dd><dt>التمويل</dt><dd>${val(p.fund, "يُستكمل")}</dd>
    <dt>الإجراءات التنفيذية</dt><dd>${e.procedures ? `<div style="white-space:pre-line">${esc(e.procedures)}</div>` : `<span class="pend">لم تُنقل من المرجع بعد</span>`}${canManage() ? `<br><button class="btn sm ghost" data-act="procedures" data-n="${p.n}">${ic("edit")}نقل الإجراءات من صفحة الخطة</button>` : ""}</dd></dl></div>
  ${p.notes.length && !isEvaluator() ? `<div class="panel dash" style="margin-top:14px"><h3>${ic("alert", "")} تعارضات للمراجعة</h3><ul style="margin:0;padding-inline-start:18px">${p.notes.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="muted" style="font-size:13px;margin:8px 0 0">تُعرض ولا تُصحح تلقائيًا؛ يُحسم كل تعارض بالرجوع إلى صفحة الخطة.</p></div>` : ""}
  <div class="ideas" style="margin-top:14px"><h4>${ic("leaf")}أفكار تطويرية مقترحة</h4><p style="margin:0 0 6px">${esc(p.idea)}</p><p class="muted" style="font-size:14px;margin:0">شواهد محتملة: ${esc(p.evid)}</p><p class="muted" style="font-size:12.5px;margin:6px 0 0">مقترحات تُراجع مع المسؤولة؛ ليست إجراءات رسمية من الخطة ولا شواهد موجودة.</p></div></div></div>`;
TAB.exec = (p, e) => {
  const gap = gapOf(e);
  return `<div class="grid g3"><div class="panel"><span class="muted">الحالة التنفيذية</span><div style="margin:8px 0">${stTag(e.status)}</div><small class="muted">المصدر: ${esc(e.src)}</small></div>
  <div class="panel"><span class="muted">نسبة التقدم</span><div style="font-size:40px;font-weight:300">${e.progress != null ? pct(e.progress) : `<span class="pend" style="font-size:18px">لم يسجل بعد</span>`}</div>${e.progress != null ? `<div class="bar"><i style="width:${e.progress}%"></i></div>` : ""}<small class="muted">مستقلة عن الحالة وعن نسبة التحقق</small></div>
  <div class="panel"><span class="muted">نسبة تحقق المؤشر المسجلة</span><div style="font-size:40px;font-weight:300">${e.kpiPct != null ? pct(e.kpiPct) : `<span class="pend" style="font-size:18px">لم يسجل بعد</span>`}</div><small class="muted">لا تُستنتج من الحالة ولا تثبت الأثر</small></div></div>
  <div class="panel" style="margin-top:16px"><h3>المؤشر والمقارنة</h3><dl class="kv"><dt>نص المؤشر</dt><dd>${esc(p.kpi)}</dd><dt>المستهدف المرجعي</dt><dd>${esc(p.target0)}</dd><dt>وحدة القياس</dt><dd>${val(e.unit)}</dd><dt>المستهدف (رقميًا)</dt><dd>${val(e.target)}</dd><dt>الفعلي</dt><dd>${val(e.actual)}</dd>
  <dt>الفجوة</dt><dd>${gap != null ? `<b>${gap > 0 ? "+" : ""}${AR(Math.round(gap * 10) / 10)}</b> ${e.unit === "٪" || e.unit === "%" ? "نقطة مئوية" : esc(e.unit)} (الفعلي − المستهدف)` : `<span class="pend">لا يمكن حساب الفجوة</span> <small class="muted">— تحققي من وحدة القياس وتعريف المؤشر</small>`}</dd>${e.kpiNote ? `<dt>ملاحظة القياس</dt><dd>${esc(e.kpiNote)}</dd>` : ""}</dl>
  ${canWrite() ? `<button class="btn solid" style="margin-top:14px" data-act="update" data-n="${p.n}">${ic("edit")}تحديث المتابعة</button>` : ""}</div>`;
};
TAB.log = p => {
  const L = recentHist().filter(h => +h.pn === p.n);
  return `<p class="muted">يحتفظ السجل بتاريخ كل تعديل وصاحبته وقيمته السابقة، ولا يُكتب فوق التاريخ. كل عضو يكتب في سجله الخاص فقط.</p>` + (L.length ? `<ol class="timeline-log">${L.map(h => logItem(h)).join("")}</ol>` : empty("لا توجد تحديثات مسجلة", "أول تحديث يُحفظ يظهر هنا مع قيمته السابقة.", canWrite() ? `<button class="btn" data-act="update" data-n="${p.n}">تحديث المتابعة</button>` : ""));
};
const FL = { status: "الحالة", progress: "نسبة التقدم", kpiPct: "نسبة تحقق المؤشر", unit: "الوحدة", target: "المستهدف", actual: "الفعلي", defMatch: "تطابق التعريف", kpiNote: "ملاحظة القياس", procedures: "الإجراءات التنفيذية", impact: "قياس الأثر", review: "المراجعة" };
const fmtV = (k, v) => v == null || v === "" ? "لم يسجل" : k === "status" ? (STATUS[v] || v) : k === "review" ? (REVIEW[v] || v) : typeof v === "boolean" ? (v ? "نعم" : "لا") : typeof v === "object" ? "محدّث" : (["progress", "kpiPct"].includes(k) ? pct(v) : AR(v));
const logItem = h => `<li><div class="when">${esc(stamp(h.at))} · ${esc(who(h.uid))}${h.v ? ` · النسخة ${AR(h.v)}` : ""}</div><div><b>${h.pn ? `<a href="#admin-p-${h.pn}">${esc(byN(h.pn)?.name || "")}</a> — ` : ""}${esc(h.summary)}</b></div>${h.note ? `<div class="muted" style="font-size:14px">${esc(h.note)}</div>` : ""}${h.changes && Object.keys(h.changes).length ? `<div class="diff">${Object.entries(h.changes).map(([k, [a, b]]) => `<div>${esc(FL[k] || k)}: <s>${esc(fmtV(k, a))}</s> ← <b>${esc(fmtV(k, b))}</b></div>`).join("")}</div>` : ""}</li>`;
TAB.ev = (p, e) => `<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="muted" style="margin:0">ملفات وروابط موثقة مرتبطة بالبرنامج، بتاريخها ونوعها وحالة مراجعتها.</p>${canWrite() ? `<button class="btn solid" data-act="addEv" data-n="${p.n}">${ic("upload")}إضافة شاهد</button>` : ""}</div>` + (e.ev.length ? `<div class="gallery">${e.ev.map(evCard).join("")}</div>` : empty("لا توجد شواهد مضافة", "أضيفي شاهدًا موثقًا مرتبطًا بالبرنامج.", canWrite() ? `<button class="btn" data-act="addEv" data-n="${p.n}">إضافة شاهد</button>` : ""));
const isImg = x => /^image\//.test(x.ctype || "") || /^data:image\//.test(x.url || "");
const evCard = x => `<article class="ev"><button class="thumb" data-act="viewEv" data-id="${esc(x.id)}" style="border:0;cursor:pointer;padding:0" aria-label="معاينة ${esc(x.title)}">${isImg(x) && x.url ? `<img src="${esc(safeUrl(x.url))}" alt="" loading="lazy">` : ic(x.kind === "link" ? "link" : "file")}</button><div class="b"><b>${esc(x.title)}</b><small>${esc(x.type)} · ${esc(x.date || "دون تاريخ")}</small><div class="row"><span class="chip ${x.review === "accepted" ? "k" : ""}">${esc(REVIEW[x.review] || "بانتظار المراجعة")}</span>${x.pn && UI.route !== "program" ? `<a class="chip" href="#admin-p-${x.pn}">${esc(byN(x.pn)?.name || "")}</a>` : ""}</div></div></article>`;
const safeUrl = u => /^(https:\/\/|\/_blob\/|data:image\/|blob:|assets\/)/.test(String(u)) ? u : "#";
TAB.impact = (p, e) => { const m = e.impact; return `<div class="notice dash">${ic("info")}<div>مجرد التنفيذ ليس أثرًا مثبتًا. يُسجل الأثر بأداة قياس وعينة وخط أساس وقياس بعدي، مع حدود القياس.</div></div>` + (m && (m.tool || m.result) ? `<div class="panel"><dl class="kv">${[["tool", "أداة القياس"], ["sample", "العينة"], ["baseline", "خط الأساس"], ["post", "القياس البعدي"], ["result", "النتيجة"], ["conclusion", "الاستنتاج"], ["limits", "حدود القياس"]].map(([k, t]) => `<dt>${t}</dt><dd>${val(m[k])}</dd>`).join("")}</dl>${canWrite() ? `<button class="btn" style="margin-top:12px" data-act="impact" data-n="${p.n}">${ic("edit")}تعديل القياس</button>` : ""}</div>` : empty("لا توجد قياسات أثر موثقة", "أضيفي أداة القياس والنتيجة عند توفرهما. حتى ذلك: لا تتوفر بيانات كافية لقياس الأثر.", canWrite() ? `<button class="btn" data-act="impact" data-n="${p.n}">تسجيل قياس أثر</button>` : "")); };
TAB.improve = (p, e, decs) => `<div class="row" style="justify-content:space-between;margin-bottom:14px"><p class="muted" style="margin:0">إجراءات تحسين مقترحة أو معتمدة، مع المسؤولة وموعد المراجعة وإعادة القياس وحالة الإغلاق.</p>${canWrite() ? `<button class="btn solid" data-act="addDec" data-n="${p.n}">${ic("plus")}إجراء تحسين</button>` : ""}</div>` + (decs.length ? `<div class="grid g2">${decs.map(decCard).join("")}</div>` : empty("لا توجد إجراءات تحسين", "تُضاف بعد قراءة نتائج الرصد والقياس."));
const decCard = d => `<button class="dcard" data-act="editDec" data-id="${esc(d.id)}"><b>${esc(d.action)}</b><div class="dpath"><span>${esc(d.finding)}</span><i></i><span>${esc(d.owner || "دون مسؤولة")}</span><i></i><span>مراجعة ${esc(d.due || "—")}</span></div><div class="row" style="margin-top:8px"><span class="chip k">${esc(DEC_ST[d.status] || d.status)}</span>${approvalFor("dec", d.id) ? `<span class="chip">${ic("seal")}معتمد</span>` : ""}${d.pn ? `<span class="chip">${esc(byN(d.pn)?.name || "")}</span>` : ""}</div>${d.result ? `<div class="muted" style="margin-top:6px">نتيجة إعادة القياس: ${esc(d.result)}</div>` : ""}</button>`;
TAB.review = (p, e) => {
  const A = approvals().filter(a => a.kind === "prog" && +a.ref === p.n), pub = S.data.pub["prog-" + p.n];
  return `<div class="grid g2"><div class="panel"><h3>حالة المراجعة</h3><dl class="kv"><dt>النسخة الحالية</dt><dd>${e.v ? AR(e.v) : `<span class="pend">لم يُحدّث بعد</span>`}</dd><dt>المراجعة</dt><dd>${e.approved ? `<span class="chip k">${ic("seal")}معتمد للنسخة ${AR(e.v)}</span>` : e.review === "pending" ? "بانتظار المراجعة" : `<span class="pend">لا يوجد اعتماد</span>`}</dd><dt>منشور للمقوّمين</dt><dd>${pub ? `نعم · ${esc(stamp(pub.pubAt))}` : "لا"}</dd></dl>
    <div class="row" style="margin-top:14px">${isPrincipal() && canWrite() && e.v && !e.approved ? `<button class="btn solid" data-act="approve" data-kind="prog" data-ref="${p.n}" data-v="${e.v}">${ic("seal")}اعتماد النسخة ${AR(e.v)}</button>` : ""}${canManage() && e.approved ? `<button class="btn" data-act="publish" data-n="${p.n}">${ic("upload")}نشر المعتمد للمقوّمين</button>` : ""}</div>
    ${!isPrincipal() && !isEvaluator() ? `<p class="muted" style="font-size:13.5px;margin-top:10px">الاعتماد من صلاحية مديرة المدرسة وحدها.</p>` : ""}${!e.v && !isEvaluator() ? `<p class="muted" style="font-size:13.5px">يُعتمد البرنامج بعد أول تحديث متابعة يُحفظ في المنظومة؛ البيانات الأولية لا تُعتمد كما هي.</p>` : ""}</div>
    <div class="panel"><h3>سجل الاعتماد</h3>${A.length ? `<ol class="timeline-log">${A.map(a => `<li><div class="when">${esc(stamp(a.at))}</div><b>${a.valid ? "اعتماد صاحبة الصلاحية" : "اعتماد لا يُحتسب (ليس من صاحبة الصلاحية)"}</b> للنسخة ${AR(a.v)}${a.note ? `<div class="muted">${esc(a.note)}</div>` : ""}</li>`).join("")}</ol>` : empty("لا يوجد اعتماد", "لا تظهر شارة «معتمد» دون سجل اعتماد.")}</div></div>`;
};
TAB.report = p => `<div class="row noprint" style="margin-bottom:16px"><button class="btn solid" data-act="print">${ic("print")}طباعة</button><button class="btn" data-act="dlReport" data-n="${p.n}">${ic("download")}تنزيل التقرير (HTML بمقاس A4)</button></div>` + reportProgram(p);

/* ======================= الخريطة الزمنية ======================= */
V.timeline = () => {
  const px = UI.zoom, D0 = hd("١/٣/١٤٤٨"), D1 = hd("٣٠/١/١٤٤٩"), W = (D1 - D0) * px, x = d => (d - D0) * px;
  const months = []; for (let y = 1448, m = 3; y * 12 + m <= 1449 * 12 + 1; m++) { if (m > 12) { m = 1; y++; } const s = hd({ d: 1, m, y }), e2 = hd({ d: 1, m: m === 12 ? 1 : m + 1, y: m === 12 ? y + 1 : y }); months.push({ m, y, s, e: e2 }); }
  const list = filtered().slice().sort((a, b) => hd(a.start) - hd(b.start) || a.n - b.n), t = TODAY_H ? hd(TODAY_H) : null;
  return head("الخريطة الزمنية", "مدد البرامج ومواعيد المتابعة", "مخطط هجري أفقي. الخطوط الرأسية الداكنة مواعيد المتابعة، والدائرة فعالية بيوم محدد. التواريخ كما وردت في الخطة.",
    `<div class="seg" role="group" aria-label="التكبير">${[[1.6, "العام"], [3, "الفصل"], [6, "الشهر"]].map(([z, l]) => `<button aria-pressed="${UI.zoom === z}" data-act="zoom" data-z="${z}">${l}</button>`).join("")}</div>`)
    + filterBar() + `<div class="gantt"><div class="sc" id="gsc"><div class="grid-in" style="width:calc(${W}px + clamp(150px,22vw,240px))">
    <div class="g-head"><div class="lab"><b>البرنامج</b></div><div class="months" style="width:${W}px">${months.map(o => `<div class="m" style="inset-inline-start:${x(o.s)}px;width:${(o.e - o.s) * px}px"><b>${HM[o.m - 1]}</b>${AR(o.y)}</div>`).join("")}</div></div>
    ${list.map(p => { const e = eff(p), s = hd(p.start), en = hd(p.end), one = s === en; return `<div class="g-row"><div class="lab"><a href="#admin-p-${p.n}" title="${esc(p.name)}">${AR(p.n)}. ${esc(p.name)}</a></div><div class="track" style="width:${W}px">${months.map(o => `<span class="mline" style="inset-inline-start:${x(o.s)}px"></span>`).join("")}
      <span class="bar2 ${e.status} ${one ? "day" : ""}" style="inset-inline-start:${x(s)}px;width:${Math.max(6, (en - s + 1) * px)}px" title="${esc(p.name + ": " + p.start + " — " + p.end + " · " + (STATUS[e.status] || ""))}"></span>
      ${p.follow.map(f => `<span class="fu" style="inset-inline-start:${x(hd(f))}px" title="موعد متابعة ${esc(f)}"></span>`).join("")}
      ${t != null && t >= D0 && t <= D1 ? `<span class="today" style="inset-inline-start:${x(t)}px"></span>` : ""}</div></div>`; }).join("")}
    ${t != null && t >= D0 && t <= D1 ? `<div class="today" style="inset-inline-start:calc(${x(t)}px + clamp(150px,22vw,240px));top:0;bottom:auto;height:50px"><span>اليوم ${esc(fmtH(TODAY_H))}</span></div>` : ""}
  </div></div></div>
  <div class="legend"><span><i style="background:var(--dust)"></i>منفذ وفق السجل</span><span><i style="border:1.5px dashed var(--dust)"></i>تحتاج تأكيدًا</span><span><i style="background:var(--ice);border:1px dotted var(--silk)"></i>غير محددة</span><span><i style="background:var(--deep);width:3px"></i>موعد متابعة</span></div>
  <p class="muted" style="font-size:13px">مواقع الأيام تقريبية للرسم (الشهر ٢٩–٣٠ يومًا)، ومؤشر اليوم من تقويم أم القرى في المتصفح. لا تُحوّل التواريخ إلى الميلادي.</p>`;
};

/* ======================= عدسة الأداء ======================= */
V.lens = () => {
  const list = filtered(), E = list.map(p => [p, eff(p)]), comp = E.filter(([, e]) => gapOf(e) != null), rec = E.filter(([, e]) => e.kpiPct != null).sort((a, b) => b[1].kpiPct - a[1].kpiPct);
  return head("عدسة الأداء", "المستهدف والفعلي والفجوة", "اختاري المجال أو البرنامج أو المسؤولة لعرض البيانات المرتبطة. تُحسب الفجوة فقط عند تطابق الوحدة والتعريف.") + filterBar() +
    `<h2 style="font-size:22px;margin:8px 0 6px">مقارنات قابلة للحساب</h2><p class="muted">الفجوة = الفعلي − المستهدف (بالنقاط المئوية للنسب).</p>` +
    (comp.length ? `<div class="panel">${comp.map(([p, e]) => { const mx = Math.max(e.actual, e.target, 100); return `<div class="lens-row"><a href="#admin-p-${p.n}">${esc(p.name)}</a><div class="tr" role="img" aria-label="الفعلي ${AR(e.actual)} والمستهدف ${AR(e.target)}"><span class="a" style="inset-inline-start:0;width:${e.actual / mx * 100}%"></span><span class="t" style="inset-inline-start:${e.target / mx * 100}%"></span></div><b class="num">${gapOf(e) > 0 ? "+" : ""}${AR(Math.round(gapOf(e) * 10) / 10)}</b></div>`; }).join("")}<div class="legend"><span><i style="background:var(--dust)"></i>الفعلي</span><span><i style="background:var(--ink);width:3px"></i>المستهدف</span></div></div>`
      : empty("لا تتوفر قياسات قابلة للمقارنة بعد", "سجّلي الفعلي والمستهدف بالوحدة نفسها وأكّدي تطابق تعريف المؤشر من «تحديث المتابعة» في صفحة البرنامج. نسبة التحقق المسجلة لا تُقارن آليًا بمستهدف عددي أو بمفهوم مختلف."))
    + `<h2 style="font-size:22px;margin:30px 0 6px">نسب تحقق المؤشرات المسجلة</h2><p class="muted">قيم وصفية كما سُجلت (${AR(rec.length)} من ${AR(list.length)})، دون مقارنة بمستهدف.</p>
    ${rec.length ? `<div class="panel">${rec.map(([p, e]) => `<div class="hbar"><a href="#admin-p-${p.n}">${esc(p.name)}</a><div class="t"><i style="width:${e.kpiPct}%;background:var(--dust)"></i></div><span class="v">${pct(e.kpiPct)}</span></div>`).join("")}</div>` : empty("لا توجد نسب مسجلة ضمن المرشحات", "")}
    ${E.length - rec.length ? `<details class="grp" style="margin-top:14px"><summary><b>${AR(E.length - rec.length)}</b> برنامجًا: لم يسجل بعد</summary><div class="in plist">${E.filter(([, e]) => e.kpiPct == null).map(([p]) => `<a href="#admin-p-${p.n}">${esc(p.name)}</a>`).join("")}</div></details>` : ""}`;
};

/* ======================= بصمة الأداء ======================= */
const AXES = [["القياس", m => m.rec], ["التوثيق", m => m.withEv], ["الشواهد المقبولة", m => m.evAccepted], ["قياس الأثر", m => m.impact], ["التحسين", (m, L) => L.filter(p => S.list("dec").some(d => +d.pn === p.n)).length], ["الاعتماد", m => m.approved]];
function radar(L, size = 460) {
  const m = metrics(L), N = L.length, c = size / 2, R = size / 2 - 70, k = AXES.length;
  const pts = AXES.map(([t, f], i) => { const a = -Math.PI / 2 + i / k * Math.PI * 2, v = N ? f(m, L) / N : null; return { t, a, v, n: N ? f(m, L) : null }; });
  const P2 = (a, r) => `${(c + Math.cos(a) * r).toFixed(1)},${(c + Math.sin(a) * r).toFixed(1)}`;
  return `<svg viewBox="0 0 ${size} ${size}" role="img" aria-label="بصمة الأداء">${[.25, .5, .75, 1].map(f => `<polygon class="rg" points="${pts.map(p => P2(p.a, R * f)).join(" ")}"/>`).join("")}${pts.map(p => `<line class="ax" x1="${c}" y1="${c}" x2="${P2(p.a, R).split(",")[0]}" y2="${P2(p.a, R).split(",")[1]}"/>`).join("")}
    ${N ? `<polygon class="sh" points="${pts.map(p => P2(p.a, R * p.v)).join(" ")}"/>${pts.map(p => `<circle class="pt" cx="${P2(p.a, R * p.v).split(",")[0]}" cy="${P2(p.a, R * p.v).split(",")[1]}" r="4"/>`).join("")}` : ""}
    ${pts.map(p => { const [x, y] = P2(p.a, R + 30).split(","); return `<text x="${x}" y="${y}" text-anchor="middle">${p.t}</text><text x="${x}" y="${+y + 17}" text-anchor="middle" style="fill:var(--muted);font-size:12px">${p.n == null ? "غير متاح" : AR(p.n) + " من " + AR(N)}</text>`; }).join("")}</svg>`;
}
V.fingerprint = () => {
  const scopes = [["all", "الخطة كاملة", P], ...DOMAINS.map(d => ["d:" + d, d, P.filter(p => p.domain === d)]), ...leads().filter(l => l.ps.length > 1).map(l => ["l:" + leadKey(l.raw), l.name, l.ps])];
  const cur = scopes.find(s => s[0] === UI.fpScope) || scopes[0];
  return head("بصمة الأداء", "شكل اكتمال الدورة", "كل محور نسبة البرامج التي يتوفر لها عنصر من دورة الأداء، بالوحدة نفسها (عدد البرامج). لا تُدمج مقاييس غير متجانسة ولا تُرسم قيمة غير متاحة.") +
    `<div class="filters"><select id="fpScope" aria-label="النطاق">${scopes.map(s => `<option value="${esc(s[0])}" ${s[0] === cur[0] ? "selected" : ""}>${esc(s[1])} (${AR(s[2].length)})</option>`).join("")}</select></div>
    <div class="grid g2" style="align-items:center"><div class="radar panel">${radar(cur[2])}</div><div><h2 style="font-size:24px">${esc(cur[1])}</h2><dl class="kv">${AXES.map(([t, f]) => { const m = metrics(cur[2]); return `<dt>${t}</dt><dd>${AR(f(m, cur[2]))} من ${AR(cur[2].length)} برنامجًا</dd>`; }).join("")}</dl>
    <p class="muted" style="font-size:13.5px;margin-top:10px">القياس: نسبة تحقق مسجلة · التوثيق: شاهد واحد على الأقل · الشواهد المقبولة: شاهد روجع وقُبل · قياس الأثر: نتيجة أثر موثقة · التحسين: إجراء تحسين مسجل · الاعتماد: اعتماد صاحبة الصلاحية للنسخة الحالية.</p></div></div>
    <h2 style="font-size:22px;margin:30px 0 12px">بصمات المجالات</h2><div class="grid g4">${DOMAINS.map(d => { const L = P.filter(p => p.domain === d); return `<div class="panel radar" style="padding:10px"><h3 style="text-align:center;font-size:15px">${d} · ${AR(L.length)}</h3>${radar(L, 360)}</div>`; }).join("")}</div>`;
};

/* ======================= الرصد والمتابعة ======================= */
function actions() {
  const E = P.map(p => [p, eff(p)]), t = TODAY_H ? hd(TODAY_H) : null;
  const due = E.filter(([p, e]) => t != null && p.follow.some(f => { const d = hd(f); if (d > t) return false; const last = e.live?.at ? hd(toH(new Date(e.live.at))) : null; return last == null || last < d; }));
  const evP = S.list("ev").filter(x => (x.review || "pending") === "pending");
  const openDec = S.list("dec").filter(d => !["closed", "continued"].includes(d.status));
  return [
    ["target", "مؤشرات لم يسجل لها قياس", "تُعرض «لم يسجل بعد» ولا تدخل في المتوسط", E.filter(([, e]) => e.kpiPct == null).map(([p]) => p)],
    ["alert", "حالات تحتاج تأكيدًا", "حالة أولية غير محسومة؛ تُؤكد بشاهد", E.filter(([, e]) => e.status === "confirm").map(([p]) => p)],
    ["info", "حالات غير محددة", "لم تُسجل حالة تنفيذية", E.filter(([, e]) => e.status === "unset").map(([p]) => p)],
    ["folder", "برامج بلا شواهد", "أضيفي شاهدًا موثقًا مرتبطًا بالبرنامج", E.filter(([, e]) => !e.ev.length).map(([p]) => p)],
    ["calendar", "مواعيد متابعة مستحقة دون تحديث مسجل بعدها", "تذكير بالتحديث؛ لا يعني تأخرًا ولا تنفيذًا", due.map(([p]) => p)],
    ["seal", "تحديثات بانتظار المراجعة والاعتماد", "حُفظ التحديث ولم يُعتمد بعد", E.filter(([, e]) => e.review === "pending" && !e.approved).map(([p]) => p)],
    ["lens", "قياس الأثر غير موثق", "لا تتوفر بيانات كافية لقياس الأثر", E.filter(([, e]) => !(e.impact && e.impact.result)).map(([p]) => p)],
    ["file", "تعارضات بيانات للمراجعة", "تُحسم بالرجوع إلى صفحة الخطة", P.filter(p => p.notes.length)],
    ["image", "شواهد بانتظار المراجعة", "تحتاج مراجعة فريق الخطة", [...new Set(evP.map(x => +x.pn))].map(byN).filter(Boolean)],
    ["route", "إجراءات تحسين مفتوحة", "لم تُغلق بعد إعادة القياس", [...new Set(openDec.map(d => +d.pn))].map(byN).filter(Boolean)]
  ];
}
V.monitor = () => {
  const A = actions(), H = recentHist(40);
  return head("الرصد والمتابعة", "قائمة الإجراءات", "تكشف النواقص دون اعتبار المفقود صفرًا. افتحي كل بند لرؤية البرامج المرتبطة.") +
    `<div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:24px" id="monGrid"><div>${A.map(([i, t, d, L]) => `<details class="grp"><summary><div class="act" style="border:0;padding:0"><span class="ico">${ic(i)}</span><span><b>${t}</b><small>${d}</small></span><span class="n">${AR(L.length)}</span></div></summary><div class="in">${L.length ? `<div class="plist">${L.map(p => `<a href="#admin-p-${p.n}">${esc(p.name)}</a>`).join("")}</div>` : `<p class="muted" style="margin:0">لا يوجد.</p>`}</div></details>`).join("")}</div>
    <div><div class="panel"><h3>سجل التحديثات</h3>${H.length ? `<ol class="timeline-log">${H.map(logItem).join("")}</ol>` : empty("لا توجد تحديثات بعد", "تُسجل هنا كل عملية حفظ بتاريخها وصاحبتها.")}</div></div></div>`;
};

/* ======================= أطلس الشواهد ======================= */
V.evidence = () => {
  let L = isEvaluator() ? P.flatMap(p => (S.data.pub["prog-" + p.n]?.ev || []).map(x => ({ ...x, pn: p.n }))) : S.list("ev");
  const f = UI.evF; if (UI.tourEvApproved) L = L.filter(x => x.review === "accepted" && approvalFor("prog", x.pn, (S.data.prog[x.pn] || {}).v));
  L = L.filter(x => (!f.pn || +x.pn === +f.pn) && (!f.type || x.type === f.type) && (!f.review || (x.review || "pending") === f.review)).sort((a, b) => (b.at || 0) - (a.at || 0));
  return head("أطلس الشواهد", "معرض وثائقي", "رفع الشواهد وربطها بالبرامج ومراجعتها. لا تُعرض صور أو وثائق وهمية.", canWrite() ? `<button class="btn solid" data-act="addEv">${ic("upload")}إضافة شاهد</button>` : "") +
    (UI.tourEvApproved ? `<div class="notice">${ic("seal")}<div>وضع الجولة: تُعرض الشواهد المقبولة لبرامج معتمدة فقط.</div></div>` : "") +
    `<div class="filters"><select id="evPn" aria-label="البرنامج"><option value="">كل البرامج</option>${P.map(p => `<option value="${p.n}" ${+f.pn === p.n ? "selected" : ""}>${AR(p.n)}. ${esc(p.name)}</option>`).join("")}</select>
    <select id="evType" aria-label="النوع"><option value="">كل الأنواع</option>${EV_TYPES.map(t => `<option ${f.type === t ? "selected" : ""}>${t}</option>`).join("")}</select>
    ${isEvaluator() ? "" : `<select id="evRev" aria-label="حالة المراجعة"><option value="">كل حالات المراجعة</option>${Object.entries(REVIEW).map(([k, v]) => `<option value="${k}" ${f.review === k ? "selected" : ""}>${v}</option>`).join("")}</select>`}</div>
    <p class="count" aria-live="polite">${AR(L.length)} شاهدًا</p>` + (L.length ? `<div class="gallery">${L.map(evCard).join("")}</div>` : empty("لا توجد شواهد مضافة", "أضيفي شاهدًا موثقًا مرتبطًا بالبرنامج: ملف أو رابط مع تاريخه ونوعه.", canWrite() ? `<button class="btn" data-act="addEv">إضافة شاهد</button>` : ""));
};

/* ======================= المسؤوليات ======================= */
V.people = () => {
  const t = TODAY_H ? hd(TODAY_H) : null;
  return head("المسؤوليات والأدوار", "دليل المسؤولات", "كل مسؤولة مع برامجها وحالاتها ومواعيد المتابعة القادمة.") +
    `<div class="grid g3">${leads().sort((a, b) => b.ps.length - a.ps.length).map(l => { const nx = l.ps.flatMap(p => p.follow.map(f => [hd(f), f, p])).filter(([d]) => t == null || d >= t).sort((a, b) => a[0] - b[0])[0]; return `<article class="person"><span class="av">${esc(l.name.replace(/^أ\.\s*/, "").trim()[0] || "؟")}</span><div><b style="font-size:16.5px">${esc(l.name)}</b><div class="muted" style="font-size:13.5px">${AR(l.ps.length)} ${l.ps.length > 2 ? "برامج" : "برنامج"}${nx ? ` · المتابعة القادمة ${esc(nx[1])}` : ""}</div>
    <ul style="list-style:none;padding:0;margin:10px 0 0;display:grid;gap:6px">${l.ps.map(p => `<li style="display:flex;justify-content:space-between;gap:8px;align-items:center"><a href="#admin-p-${p.n}">${esc(p.name)}</a>${stTag(eff(p).status)}</li>`).join("")}</ul></div></article>`; }).join("")}</div>
    <h2 style="font-size:24px;margin:34px 0 12px">الأدوار في المنظومة</h2><div class="scroll"><table class="stack"><thead><tr><th>الدور</th><th>المسؤولية</th><th>الصلاحية</th></tr></thead><tbody>${PLAN.roles.map(r => `<tr><td><b>${esc(r.r)}</b></td><td>${esc(r.d)}</td><td>${esc(r.lvl)}</td></tr>`).join("")}</tbody></table></div>
    <div class="panel ice" style="margin-top:20px"><h3>كيف تُطبَّق الصلاحيات</h3>${permText()}</div>`;
};
const permText = () => S.mode === "db" ? `<p>تُفرض الصلاحيات على الخادم بحسب مستوى مشاركة المنظومة: <b>المالكة والمحررات</b> (فريق الخطة) يدِرن البيانات والاجتماعات والنشر، و<b>المساهمات</b> (مسؤولات البرامج) يحدّثن المتابعة ويرفعن الشواهد، و<b>القارئات</b> (المقوّم/المشرف) لا يقرأن إلا المحتوى المنشور بعد الاعتماد. سجل التعديلات وسجل الاعتماد يكتب فيهما كل عضو لنفسه فقط، ولا يستطيع أحد — ولا المالكة — تعديل سجل غيره.</p><p class="muted" style="margin:0">حدّ معروف: الخادم لا يميّز بين برامج المسؤولات؛ أي مساهمة تستطيع تحديث أي برنامج، ويظهر اسمها في السجل. الملفات المرفوعة متاحة لمن يملك رابطها داخل المنظومة.</p>`
  : `<p><b>الوضع المحلي:</b> البيانات محفوظة في هذا المتصفح فقط، ولا توجد قاعدة مركزية ولا تسجيل دخول ولا صلاحيات حقيقية. معاينة الأدوار أدناه للعرض فقط.</p>`;

/* ======================= غرفة القرار ======================= */
V.decisions = () => {
  const D = S.list("dec"), lanes = [["مقترح ومعتمد", ["proposed", "approved"]], ["قيد التنفيذ", ["in_progress"]], ["إعادة القياس", ["remeasure"]], ["إغلاق أو استمرار", ["closed", "continued"]]];
  return head("غرفة القرار", "من نتيجة إلى إجراء إلى إعادة قياس", "تتحول نتائج الرصد إلى إجراءات تحسين لها مسؤولة وموعد مراجعة، ثم تُقاس من جديد ويُتخذ قرار الإغلاق أو الاستمرار.", canWrite() ? `<button class="btn solid" data-act="addDec">${ic("plus")}إجراء تحسين</button>` : "") +
    `<div class="panel ice" style="margin-bottom:20px"><div class="dpath" style="font-size:15px;color:var(--ink)"><b>نتيجة الرصد</b><i></i><b>الإجراء التطويري</b><i></i><b>المسؤولة وموعد المراجعة</b><i></i><b>إعادة القياس</b><i></i><b>إغلاق أو استمرار</b></div></div>` +
    (D.length ? `<div class="lanes">${lanes.map(([t, ks]) => { const L = D.filter(d => ks.includes(d.status)); return `<section class="lane"><h4>${t}<span>${AR(L.length)}</span></h4>${L.map(decCard).join("")}</section>`; }).join("")}</div>` : empty("لا توجد إجراءات تحسين بعد", "ابدئي من «الرصد والمتابعة» أو من صفحة برنامج لتسجيل نتيجة وإجراء.", canWrite() ? `<button class="btn" data-act="addDec">تسجيل إجراء</button>` : ""));
};

/* ======================= الاجتماعات والاعتماد ======================= */
V.meetings = () => {
  const M = S.list("meet").sort((a, b) => (hd(b.date) || 0) - (hd(a.date) || 0)), A = approvals();
  return head("الاجتماعات والاعتماد", "محاضر ومراجعات", "محاضر اجتماعات المتابعة، والاعتمادات الموثقة من صاحبة الصلاحية، وسجل النسخ.", canManage() ? `<button class="btn solid" data-act="addMeet">${ic("plus")}محضر اجتماع</button>` : "") +
    `<div class="grid g2" style="align-items:start"><div><h2 style="font-size:22px;margin-bottom:12px">المحاضر</h2>${M.length ? M.map(m => { const ap = approvalFor("meet", m.id); return `<article class="panel" style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><b style="font-size:17px">${esc(m.title)}</b><span class="chip">${esc(m.date)}</span></div><p class="muted" style="font-size:14px;margin:6px 0">${esc(m.attendees || "")}</p>${m.agenda ? `<p><b>جدول الأعمال:</b> ${esc(m.agenda)}</p>` : ""}${m.minutes ? `<p style="white-space:pre-line">${esc(m.minutes)}</p>` : ""}${m.decisions ? `<p><b>القرارات:</b> ${esc(m.decisions)}</p>` : ""}<div class="row">${ap ? `<span class="chip k">${ic("seal")}معتمد · ${esc(stamp(ap.at))}</span>` : `<span class="chip">غير معتمد</span>`}${isPrincipal() && canWrite() && !ap ? `<button class="btn sm solid" data-act="approve" data-kind="meet" data-ref="${esc(m.id)}">${ic("seal")}اعتماد المحضر</button>` : ""}${canManage() ? `<button class="btn sm ghost" data-act="editMeet" data-id="${esc(m.id)}">${ic("edit")}تعديل</button>` : ""}</div></article>`; }).join("") : empty("لا توجد محاضر مسجلة", "سجّلي محضر اجتماع المتابعة بتاريخه الهجري والحاضرات والقرارات.", canManage() ? `<button class="btn" data-act="addMeet">محضر اجتماع</button>` : "")}</div>
    <div><h2 style="font-size:22px;margin-bottom:12px">سجل الاعتماد</h2><div class="panel">${A.length ? `<ol class="timeline-log">${A.map(a => `<li><div class="when">${esc(stamp(a.at))} · ${esc(a.valid ? "صاحبة الصلاحية" : "لا يُحتسب")}</div><b>${esc(apprLabel(a))}</b>${a.note ? `<div class="muted">${esc(a.note)}</div>` : ""}</li>`).join("")}</ol>` : empty("لا يوجد اعتماد مسجل", "الاعتماد من صلاحية مديرة المدرسة، ويُسجل باسمها وتاريخه.")}</div>
    <div class="panel dash" style="margin-top:14px"><h3>صاحبة صلاحية الاعتماد</h3>${principalPanel()}</div></div></div>`;
};
const apprLabel = a => a.kind === "prog" ? `اعتماد «${byN(a.ref)?.name || a.ref}» — النسخة ${AR(a.v)}` : a.kind === "meet" ? `اعتماد محضر «${S.data.meet[a.ref]?.title || ""}»` : a.kind === "dec" ? `اعتماد إجراء تحسين` : a.kind === "governance" ? "اعتماد آلية المتابعة والدورية" : a.kind === "report" ? "اعتماد المجلة التنفيذية" : a.kind;
function principalPanel() {
  if (S.mode !== "db") return `<p style="margin:0">في الوضع المحلي لا توجد هوية موثقة؛ الاعتمادات المسجلة هنا للتجربة فقط ولا تُعد اعتمادًا رسميًا.</p>`;
  const pid = principalId();
  return `<p>${pid ? (pid === S.me.id ? "أنتِ صاحبة صلاحية الاعتماد في هذه المنظومة." : `صاحبة الصلاحية: ${esc(who(pid))}.`) : "لم تُحدَّد صاحبة صلاحية الاعتماد بعد؛ لن تظهر شارة «معتمد» قبل تحديدها."}</p>
  ${S.me.isOwner ? `<button class="btn sm" data-act="setPrincipal">${ic("people")}تحديد صاحبة الصلاحية</button>` : ""}<p class="muted" style="font-size:13px;margin:8px 0 0">يحددها مالكة المنظومة وحدها، ويلزم أن تكون صاحبة الصلاحية بمستوى «محرر» لتسجيل الاعتماد والنشر.</p>`;
}

/* ======================= ذاكرة العام ======================= */
V.memory = () => {
  const ev = [];
  for (const h of recentHist()) ev.push({ at: h.at, h: toH(new Date(h.at)), t: h.summary, pn: h.pn, k: "تحديث" });
  for (const a of approvals().filter(a => a.valid)) ev.push({ at: a.at, h: toH(new Date(a.at)), t: apprLabel(a), k: "اعتماد" });
  for (const m of S.list("meet")) { const p = parseH(m.date); ev.push({ at: p ? hd(p) : 0, h: p, t: "اجتماع: " + m.title, k: "اجتماع", byH: true }); }
  for (const x of S.list("ev")) ev.push({ at: x.at, h: toH(new Date(x.at)), t: "شاهد: " + x.title, pn: x.pn, k: "شاهد" });
  const key = e => e.h ? e.h.y * 12 + e.h.m : 0; ev.sort((a, b) => key(b) - key(a) || (b.h?.d || 0) - (a.h?.d || 0));
  const groups = []; for (const e of ev) { const k = key(e); if (!groups.length || groups[groups.length - 1].k !== k) groups.push({ k, h: e.h, L: [] }); groups[groups.length - 1].L.push(e); }
  return head("ذاكرة العام", "ما حدث فعلًا", "خط زمني تحريري للأحداث المسجلة: التحديثات والشواهد والاجتماعات والاعتمادات. لا تُضاف أحداث غير مسجلة.") +
    (groups.length ? `<div class="memory">${groups.map(g => `<div class="mem-month">${g.h ? `${HM[g.h.m - 1]} ${AR(g.h.y)}هـ` : "دون تاريخ"}</div>${g.L.map(e => `<div class="mem"><span class="chip">${esc(e.k)}</span> <b>${esc(e.t)}</b>${e.pn ? ` — <a href="#admin-p-${e.pn}">${esc(byN(e.pn)?.name || "")}</a>` : ""}<div class="muted" style="font-size:13px">${e.h ? esc(fmtH(e.h)) : ""}</div></div>`).join("")}`).join("")}</div>` : empty("لا توجد أحداث مسجلة بعد", "تُبنى ذاكرة العام تلقائيًا من كل تحديث أو شاهد أو اجتماع أو اعتماد يُحفظ."));
};

/* ======================= المجلة التنفيذية ======================= */
V.journal = () => {
  const ap = approvalFor("report", "journal");
  return head("المجلة التنفيذية", "تقرير من البيانات الحالية", "يُولَّد من بيانات المنظومة لحظة الفتح، بلا حشو، مع حدود البيانات والإجراءات التالية.",
    `<button class="btn solid" data-act="print">${ic("print")}طباعة</button><button class="btn" data-act="dlJournal">${ic("download")}تنزيل HTML</button>${isPrincipal() && canWrite() && !ap ? `<button class="btn" data-act="approve" data-kind="report" data-ref="journal">${ic("seal")}اعتماد</button>` : ""}`) + journalSheet();
};
function journalSheet() {
  const m = metrics(P), A = actions(), D = S.list("dec"), ap = approvalFor("report", "journal");
  const doms = DOMAINS.map(d => { const L = P.filter(p => p.domain === d), dm = metrics(L); return `<tr><td>${d}</td><td>${AR(L.length)}</td><td>${AR(dm.executed)}</td><td>${AR(dm.confirm)}</td><td>${AR(dm.unset)}</td><td>${AR(dm.rec)}</td><td>${dm.avg == null ? "—" : pct(dm.avg)}</td></tr>`; }).join("");
  const rec = m.E.filter(([, e]) => e.kpiPct != null);
  return `<article class="sheet" id="sheet"><div class="mast"><div><div style="font-size:12px;color:#6E5A66">${esc(PLAN.school)} · ${esc(PLAN.section)} · ${esc(PLAN.year)}</div><h1>المجلة التنفيذية</h1><div style="color:#7A4A63;font-weight:600">${esc(PLAN.title)}</div></div><img src="${LOGO()}" alt="شعار المدرسة"></div>
  <p class="caveat">${isEvaluator() ? "يعرض التقرير المحتوى المعتمد فقط." : "تُعرض النتائج كما سُجلت في المنظومة؛ القيم غير المحدثة مصدرها بيانات المتابعة الأولية وتحتاج مراجعة قبل الاعتماد الرسمي."} تاريخ الإعداد: ${TODAY_H ? esc(longH(TODAY_H)) : ""}. ${ap ? `اعتمدته صاحبة الصلاحية في ${esc(stamp(ap.at))}.` : "غير معتمد."}</p>
  <h2>خلاصة الأداء</h2><div class="kpis"><div><b>${pct(m.avg)}</b><span>متوسط تحقق المؤشرات المسجلة (${AR(m.rec)} قيمة)</span></div><div><b>${AR(m.rec)} من ${AR(m.N)}</b><span>تغطية التسجيل ${pct(m.cov)}</span></div><div><b>${AR(m.executed)} من ${AR(m.N)}</b><span>منفذة وفق السجل · ${AR(m.confirm)} تحتاج تأكيدًا</span></div><div><b>${AR(m.withEv)}</b><span>برامج لها شواهد · ${AR(m.impact)} قياس أثر</span></div></div>
  <p>المتوسط وصفي للقيم المسجلة فقط، وليس نسبة إنجاز الخطة ولا درجة تقويم خارجي. ${m.comparable ? `${AR(m.comparable)} برامج لها مقارنة قابلة لحساب الفجوة.` : "لا توجد بعد مقارنات بين الفعلي والمستهدف بوحدة وتعريف متطابقين."}</p>
  <h2>التنفيذ بحسب المجال</h2><table><thead><tr><th>المجال</th><th>البرامج</th><th>منفذة</th><th>تحتاج تأكيدًا</th><th>غير محددة</th><th>مؤشرات مسجلة</th><th>متوسطها</th></tr></thead><tbody>${doms}</tbody></table>
  <h2>المؤشرات المسجلة</h2>${rec.length ? `<table><thead><tr><th>البرنامج</th><th>نسبة التحقق</th><th>المستهدف المرجعي</th><th>الحالة</th></tr></thead><tbody>${rec.map(([p, e]) => `<tr><td>${esc(p.name)}</td><td>${pct(e.kpiPct)}</td><td>${esc(p.target0)}</td><td>${esc(STATUS[e.status])}</td></tr>`).join("")}</tbody></table>` : "<p>لا توجد قيم مسجلة.</p>"}
  <h2>التحسين والاعتماد</h2><p>إجراءات تحسين مسجلة: ${AR(D.length)} (مغلقة: ${AR(D.filter(d => d.status === "closed").length)}). برامج معتمدة: ${AR(m.approved)} من ${AR(m.N)}. محاضر اجتماعات: ${AR(S.list("meet").length)}.</p>
  <h2>حدود البيانات</h2><ul>${A.slice(0, 7).map(([, t, d, L]) => `<li>${esc(t)}: ${AR(L.length)}</li>`).join("")}</ul>
  <h2>الإجراءات التالية</h2><ol>${[m.N - m.rec ? `تسجيل نسب التحقق للبرامج ${AR(m.N - m.rec)} غير المسجلة وفق مواعيد المتابعة.` : "", m.confirm ? `تأكيد حالة ${AR(m.confirm)} برامج بشواهد.` : "", m.unset ? `تحديد الحالة التنفيذية لـ${AR(m.unset)} برامج.` : "", m.N - m.withEv ? `إرفاق شواهد لـ${AR(m.N - m.withEv)} برنامجًا.` : "", m.N - m.impact ? "توثيق قياسات الأثر حيث تتوفر أداة وعينة وخط أساس." : "", "مراجعة التعارضات المرصودة مع صفحات الخطة الأصلية."].filter(Boolean).map(x => `<li>${esc(x)}</li>`).join("")}</ol>
  <h2>الخاتمة</h2><p>${esc(PLAN.closing)}</p>
  <div class="foot"><span>${esc(PLAN.school)} · ${esc(PLAN.section)}</span><span>مديرة المدرسة: ${esc(PLAN.principal)}</span></div></article>`;
}
function reportProgram(p) {
  const e = eff(p), decs = S.list("dec").filter(d => +d.pn === p.n), m = e.impact || {};
  return `<article class="sheet" id="sheet"><div class="mast"><div><div style="font-size:12px;color:#6E5A66">${esc(PLAN.school)} · ${esc(PLAN.section)} · ${esc(PLAN.year)}</div><h1>${esc(p.name)}</h1><div style="color:#7A4A63;font-weight:600">تقرير برنامج رقم ${AR(p.n)} · ${esc(p.domain)}</div></div><img src="${LOGO()}" alt="شعار المدرسة"></div>
  <p class="caveat">مصدر الحالة والنسب: ${esc(e.src)}. ${e.approved ? `معتمد للنسخة ${AR(e.v)} في ${esc(stamp(e.appr.at))}.` : "غير معتمد."} تاريخ الإعداد: ${TODAY_H ? esc(longH(TODAY_H)) : ""}.</p>
  <h2>التعريف</h2><table><tbody>${[["الهدف الاستراتيجي", p.strategic], ["الهدف التفصيلي", p.goal], ["المؤشر", p.kpi], ["المستهدف المرجعي", p.target0], ["الفئة المستهدفة", p.tg], ["المسؤولة", p.lead], ["المدة", p.start + " — " + p.end], ["مواعيد المتابعة", p.follow.join("، ")], ["المتطلبات", p.req || "يُستكمل"], ["المكان", p.place || "يُستكمل"], ["التمويل", p.fund || "يُستكمل"], ["المرجع", "الخطة التشغيلية ص " + p.page]].map(([a, b]) => `<tr><th style="width:28%">${a}</th><td>${esc(b)}</td></tr>`).join("")}</tbody></table>
  <h2>التنفيذ والقياس</h2><div class="kpis"><div><b>${esc(STATUS[e.status] || "")}</b><span>الحالة التنفيذية</span></div><div><b>${e.progress != null ? pct(e.progress) : "—"}</b><span>نسبة التقدم</span></div><div><b>${e.kpiPct != null ? pct(e.kpiPct) : "—"}</b><span>نسبة تحقق المؤشر</span></div><div><b>${gapOf(e) != null ? AR(Math.round(gapOf(e) * 10) / 10) : "—"}</b><span>الفجوة (عند تطابق الوحدة)</span></div></div>
  <h2>الشواهد</h2>${e.ev.length ? `<table><thead><tr><th>الشاهد</th><th>النوع</th><th>التاريخ</th><th>المراجعة</th></tr></thead><tbody>${e.ev.map(x => `<tr><td>${esc(x.title)}</td><td>${esc(x.type)}</td><td>${esc(x.date || "—")}</td><td>${esc(REVIEW[x.review] || "بانتظار المراجعة")}</td></tr>`).join("")}</tbody></table>` : "<p>لا توجد شواهد مضافة.</p>"}
  <h2>قياس الأثر</h2>${m.result ? `<table><tbody>${[["أداة القياس", m.tool], ["العينة", m.sample], ["خط الأساس", m.baseline], ["القياس البعدي", m.post], ["النتيجة", m.result], ["الاستنتاج", m.conclusion], ["حدود القياس", m.limits]].map(([a, b]) => `<tr><th style="width:28%">${a}</th><td>${esc(b || "—")}</td></tr>`).join("")}</tbody></table>` : "<p>لا تتوفر بيانات كافية لقياس الأثر.</p>"}
  <h2>إجراءات التحسين</h2>${decs.length ? `<table><thead><tr><th>الإجراء</th><th>المسؤولة</th><th>المراجعة</th><th>الحالة</th></tr></thead><tbody>${decs.map(d => `<tr><td>${esc(d.action)}</td><td>${esc(d.owner || "—")}</td><td>${esc(d.due || "—")}</td><td>${esc(DEC_ST[d.status])}</td></tr>`).join("")}</tbody></table>` : "<p>لا توجد إجراءات مسجلة.</p>"}
  <div class="foot"><span>${esc(PLAN.title)}</span><span>${esc(PLAN.school)}</span></div></article>`;
}

/* ======================= الأرشيف ======================= */
V.archive = () => {
  const counts = COLLS.map(c => [c, Object.keys(S.data[c]).length]);
  const CN = { prog: "تحديثات البرامج", ev: "الشواهد", dec: "إجراءات التحسين", meet: "المحاضر", hist: "سجلات التعديل (لكل عضو)", appr: "سجلات الاعتماد (لكل عضو)", pub: "المنشور للمقوّمين", cfg: "الإعدادات" };
  return head("الأرشيف", "نسخ وتقارير واسترجاع", "تصدير البيانات واستيرادها مع التحقق، ونسخ احتياطية، ونشر المحتوى المعتمد للمقوّمين.") +
    `<div class="grid g3"><div class="panel"><h3>${ic("download")} نسخة احتياطية</h3><p class="muted">ملف JSON بكل بيانات المنظومة مع تاريخ الإصدار وسجل الأساس.</p><div class="row"><button class="btn solid" data-act="export">تنزيل نسخة</button><button class="btn" data-act="copyExport">نسخ النص</button></div></div>
    <div class="panel"><h3>${ic("upload")} استيراد مع تحقق</h3><p class="muted">يُفحص الملف ويُعرض ملخصه قبل التطبيق. لا يُستبدل سجل التعديلات أو الاعتمادات لغير صاحبتها.</p>${canManage() ? `<label class="btn" style="cursor:pointer">اختيار ملف<input type="file" id="impFile" accept="application/json,.json" class="sr"></label>` : `<p class="muted">متاح لفريق الخطة.</p>`}<div id="impOut"></div></div>
    <div class="panel"><h3>${ic("file")} جدول البرامج</h3><p class="muted">ملف CSV بالحالة الحالية لكل برنامج.</p><button class="btn" data-act="csv">تنزيل CSV</button></div></div>
    <div class="grid g2" style="margin-top:18px;align-items:start"><div class="panel"><h3>محتويات المنظومة</h3>${counts.map(([c, n]) => `<div class="minirow"><span>${CN[c]}</span><b>${AR(n)}</b></div>`).join("")}<div class="minirow"><span>سجل الأساس (البرامج المرجعية)</span><b>${AR(P.length)}</b></div></div>
    <div class="panel"><h3>النشر للمقوّمين</h3><p>يرى المقوّم/المشرف البرامج المعتمدة من صاحبة الصلاحية وشواهدها المقبولة فقط. البرامج المنشورة: <b>${AR(Object.keys(S.data.pub).filter(k => k.startsWith("prog-")).length)}</b>.</p>${canManage() ? `<button class="btn" data-act="publishAll">${ic("upload")}نشر كل البرامج المعتمدة</button>` : ""}
    <p class="muted" style="font-size:13.5px;margin-top:10px">المرجع الأصلي: صفحات الخطة مرتبطة بأرقامها. ${PLAN.previousSite ? `يمكن فتح صور الصفحات من <a href="${PLAN.previousSite}" target="_blank" rel="noopener">النسخة السابقة</a>.` : ""}</p></div></div>
    <div class="panel" style="margin-top:18px"><h3>سجل النسخ والعمليات</h3>${(() => { const L = recentHist().filter(h => ["import", "backup", "publish"].includes(h.kind)); return L.length ? `<ol class="timeline-log">${L.map(logItem).join("")}</ol>` : empty("لا توجد عمليات أرشفة بعد", "تُسجل هنا عمليات التصدير والاستيراد والنشر."); })()}</div>`;
};
const LOGO = () => window.__LOGO__ || "assets/logo.jpg";
