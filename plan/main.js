{
/* ===== الهيكل والتوجيه ===== */
const TOUR = [
  ["home", "الغلاف", "التعريف بالمنظومة وهدفها: من التخطيط إلى الأثر."],
  ["governance", "آلية المتابعة", "دورة العمل بمراحلها الست ومسؤولياتها."],
  ["atlas", "الخريطة الحية", "الانتقال من الهدف الاستراتيجي إلى البرنامج والمؤشر."],
  ["wall", "جدارية الإنجاز", "حالة البرامج والقياسات المسجلة."],
  ["p-10", "رحلة برنامج", "«لأنك مميزة» مثالًا على بيانات التنفيذ المسجلة دون اختلاق شواهد."],
  ["evidence", "أطلس الشواهد", "الشواهد المقبولة لبرامج معتمدة فقط."],
  ["decisions", "غرفة القرار", "كيف تتحول نتائج الرصد إلى إجراءات تحسين."],
  ["journal", "المجلة التنفيذية", "خلاصة الأداء وحدود البيانات والإجراءات التالية."]
];
const app = document.getElementById("app"), view = document.getElementById("view"), rail = document.getElementById("rail"), crumb = document.getElementById("crumb"), modeChip = document.getElementById("modeChip");
let lastRoute = null;
const isAdminHash = () => /^#admin(-|$)/.test(location.hash);
const parse = () => { let h = (location.hash || "").slice(1); h = h.startsWith("admin-") ? h.slice(6) : "command"; const m = h.match(/^p-(\d+)$/); return m ? { id: "program", n: +m[1], key: h } : { id: ROUTES.some(r => r.id === h) ? h : "command", key: h }; };

function renderRail() {
  const cur = parse(), groups = [...new Set(ROUTES.map(r => r.g))];
  rail.innerHTML = `<div class="brand"><img src="assets/logo.jpg" alt="شعار مدارس بنات الغد الأهلية"><b>${esc(PLAN.title)}</b><span>${esc(PLAN.section)} · ${esc(PLAN.year)}</span></div>
  <nav class="toc" aria-label="أقسام المنظومة">${groups.map(g => `<div><h4>${esc(g)}</h4>${ROUTES.filter(r => r.g === g).map(r => `<a href="#admin-${r.id}" ${cur.id === r.id || (cur.id === "program" && r.id === "wall") ? 'aria-current="page"' : ""}>${ic(r.i)}${esc(r.t)}</a>`).join("")}</div>`).join("")}</nav>
  <div class="who"><b>${esc(ROLE_LABEL[S.me.level] || "جارٍ الاتصال")}</b><span class="muted">${S.mode === "db" ? "قاعدة بيانات المنظومة · صلاحيات على الخادم" : S.mode === "local" ? "محفوظ في هذا المتصفح فقط" : "جارٍ الاتصال بقاعدة البيانات…"}</span>
  ${S.mode === "local" ? `<label style="display:grid;gap:4px;margin-top:8px;font-size:13px">معاينة دور (للعرض فقط)<select id="rolePrev"><option value="">كل الصلاحيات (محلي)</option><option value="principal" ${S.me.preview === "principal" ? "selected" : ""}>مديرة المدرسة</option><option value="admin" ${S.me.preview === "admin" ? "selected" : ""}>فريق الخطة</option><option value="interact" ${S.me.preview === "interact" ? "selected" : ""}>مسؤولة برنامج</option><option value="view" ${S.me.preview === "view" ? "selected" : ""}>مقوّم/مشرف</option></select></label>` : ""}</div>`;
}
function render(scrollTop) {
  if (!isAdminHash()) { window.XP && XP.setAdmin(false); window.XP && XP.route(); return; }
  window.XP && XP.setAdmin(true);
  if (role() === "view") { renderRail(); view.innerHTML = `<div class="empty" style="margin-top:12vh"><h2>مساحة فريق العمل</h2><p class="muted">هذه المساحة لإدخال البيانات والاعتماد، ومتاحة لمن يملك صلاحية التحديث فقط. حسابكِ للاطلاع على المحتوى المعتمد.</p><a class="btn solid" href="#home">العودة إلى رحلة الخطة</a></div>`; return; }
  const cur = parse(), r = ROUTES.find(x => x.id === cur.id);
  UI.route = cur.id;
  const act = document.activeElement, aid = act && act.id && view.contains(act) ? act.id : null, sel = aid && act.selectionStart != null ? [act.selectionStart, act.selectionEnd] : null;
  if (cur.id === "tour") { startTour(0); return; }
  if (cur.id === "program") { if (lastRoute && !lastRoute.startsWith("p-")) UI.tab = "about"; view.innerHTML = V.program(cur.n); }
  else view.innerHTML = V[cur.id]();
  UI.tourEvApproved = UI.tour != null && cur.id === "evidence";
  crumb.innerHTML = cur.id === "program" ? `<a href="#admin-wall">جدارية الإنجاز</a> / <b>${esc(byN(cur.n)?.name || "")}</b>` : `<b>${esc(r?.t || "")}</b>`;
  document.title = (cur.id === "program" ? byN(cur.n)?.name : r?.t || "") + " | آلية متابعة الخطة التشغيلية";
  modeChip.className = "mode " + (S.mode === "db" ? "live" : S.mode === "local" ? "local" : "");
  modeChip.textContent = S.mode === "db" ? (S.stale ? "البيانات قد لا تكون محدّثة" : "متصل بقاعدة البيانات") : S.mode === "local" ? "وضع محلي" : "جارٍ الاتصال…";
  renderRail(); bindView();
  if (aid) { const el = document.getElementById(aid); if (el) { el.focus(); if (sel && el.setSelectionRange) try { el.setSelectionRange(...sel); } catch (e) { } } }
  if (scrollTop) { window.scrollTo(0, 0); view.removeAttribute("data-anim"); void view.offsetWidth; view.setAttribute("data-anim", ""); }
  if (UI.tour != null) renderTourBar();
  if (S.mode === "db") S.nameOf([...Object.keys(S.data.hist), ...Object.keys(S.data.appr), principalId()].filter(Boolean));
}
window.addEventListener("hashchange", () => { const k = parse().key; if (UI.tour != null && !TOUR.some(t => t[0] === k)) endTour(); if (dlg.open) dlg.close(); render(lastRoute !== k); lastRoute = k; closeRail(); });
S.on(() => isAdminHash() ? render(false) : (window.XP && XP.refresh()));

/* ===== تفاعلات العرض ===== */
function bindView() {
  const on = (sel, ev, fn) => { const el = $(sel, view); if (el) el.addEventListener(ev, fn); };
  on("#fq", "input", e => { UI.f.q = e.target.value; render(); });
  on("#fdom", "change", e => { UI.f.domain = e.target.value; render(); });
  on("#flead", "change", e => { UI.f.lead = e.target.value; render(); });
  on("#fst", "change", e => { UI.f.status = e.target.value; render(); });
  on("#fpScope", "change", e => { UI.fpScope = e.target.value; render(); });
  on("#evPn", "change", e => { UI.evF.pn = e.target.value; render(); });
  on("#evType", "change", e => { UI.evF.type = e.target.value; render(); });
  on("#evRev", "change", e => { UI.evF.review = e.target.value; render(); });
  on("#impFile", "change", e => importFile(e.target.files[0]));
  $$(".atlas g.nd", view).forEach(g => { const f = () => atlasPick(g); g.addEventListener("click", f); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); g.addEventListener("mouseenter", () => atlasHi(g.dataset)); g.addEventListener("mouseleave", () => atlasHi(UI.atlas || {})); });
  if (UI.atlas) atlasHi(UI.atlas);
  $$(".wheel .seg-g", view).forEach(g => { const f = () => { UI.stage = +g.dataset.stage; render(); $(`.wheel .seg-g[data-stage="${UI.stage}"]`)?.focus(); }; g.addEventListener("click", f); g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
  const gsc = $("#gsc", view); if (gsc && !gsc.dataset.s) { gsc.dataset.s = 1; const t = $(".today", gsc); if (t) gsc.scrollLeft = -Math.max(0, t.offsetLeft - gsc.clientWidth / 2); }
}
function atlasPick(g) { const d = g.dataset; UI.atlas = d.p ? { p: +d.p, g: undefined } : { g: +d.g }; if (d.p) UI.atlas.g = undefined; $("#atlasSide").innerHTML = atlasSide(); atlasHi(UI.atlas); }
function atlasHi(s) {
  const has = s.p != null || s.g != null; if (s.p != null && s.p !== undefined) s = { p: s.p, g: (byN(s.p) && UI._G.findIndex(G => G.ps.includes(byN(s.p)))) };
  $$(".atlas .ln, .atlas text[data-p], .atlas g.nd.prog, .atlas g.nd.goal", view).forEach(el => {
    const ep = el.dataset.p, eg = el.dataset.g;
    const on = has && ((s.p != null && (+ep === +s.p || (!ep && +eg === +s.g))) || (s.p == null && +eg === +s.g));
    el.classList.toggle("on", !!on); el.classList.toggle("dim", has && !on && !el.matches(".goal"));
  });
}

document.addEventListener("click", async e => {
  const t = e.target.closest("[data-act],[data-tab],#menuBtn,#searchBtn,.scrim,a[href='#tour']"); if (!t) return;
  if (t.matches("a[href='#tour']")) { try { await document.documentElement.requestFullscreen?.(); } catch (er) { } return; }
  if (t.id === "menuBtn") { rail.classList.add("open"); document.body.insertAdjacentHTML("beforeend", '<div class="scrim"></div>'); rail.querySelector("a")?.focus(); return; }
  if (t.classList.contains("scrim")) return closeRail();
  if (t.id === "searchBtn") return openSearch();
  if (t.dataset.tab) { UI.tab = t.dataset.tab; render(); $(`[data-tab="${UI.tab}"]`)?.focus(); return; }
  const a = t.dataset.act, n = +t.dataset.n || null;
  const A = {
    clearf: () => { UI.f = { q: "", domain: "", status: "", lead: "" }; render(); },
    stage: () => { UI.stage = (UI.stage + +t.dataset.d + 6) % 6; render(); },
    atlasG: () => { UI.atlas = { g: +t.dataset.g }; $("#atlasSide").innerHTML = atlasSide(); atlasHi(UI.atlas); $(".atlas").scrollIntoView({ behavior: "smooth", block: "center" }); },
    zoom: () => { UI.zoom = +t.dataset.z; render(); },
    update: () => formUpdate(n), impact: () => formImpact(n), procedures: () => formProcedures(n),
    addEv: () => formEvidence(n), viewEv: () => viewEvidence(t.dataset.id),
    addDec: () => formDecision(null, n), editDec: () => formDecision(t.dataset.id),
    addMeet: () => formMeeting(null), editMeet: () => formMeeting(t.dataset.id),
    approve: () => formApprove(t.dataset.kind, t.dataset.ref, t.dataset.v ? +t.dataset.v : null),
    publish: () => publish(n, true), publishAll: () => publishAll(),
    ref: () => openRef(+t.dataset.page), setPrincipal: () => formPrincipal(),
    print: () => doPrint(), dlReport: () => downloadReport(reportProgram(byN(n)), `تقرير-${byN(n).name}.html`), dlJournal: () => downloadReport(journalSheet(), "المجلة-التنفيذية.html"),
    export: () => doExport(false), copyExport: () => doExport(true), csv: () => doCsv(),
    tourNext: () => tourGo(UI.tour + 1), tourPrev: () => tourGo(UI.tour - 1), tourEnd: () => { endTour(); location.hash = "#admin"; }
  };
  if (A[a]) { e.preventDefault(); try { await A[a](); } catch (er) { toast(errMsg(er)); } }
});
document.addEventListener("change", e => { if (e.target.id === "rolePrev") { S.me.preview = e.target.value || null; render(); } });
document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
  if (e.key === "Escape" && rail.classList.contains("open")) closeRail();
  if (UI.tour != null && !document.querySelector("dialog[open]") && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)) {
    if (e.key === "ArrowLeft" || e.key === "PageDown") { e.preventDefault(); tourGo(UI.tour + 1); }
    if (e.key === "ArrowRight" || e.key === "PageUp") { e.preventDefault(); tourGo(UI.tour - 1); }
    if (e.key === "Escape") { endTour(); location.hash = "#admin"; }
  }
});
function closeRail() { rail.classList.remove("open"); $$(".scrim").forEach(s => s.remove()); }
const toastEl = document.getElementById("toast");
function toast(m) { toastEl.textContent = m; toastEl.classList.add("on"); clearTimeout(toastEl._t); toastEl._t = setTimeout(() => toastEl.classList.remove("on"), 3200); }
const errMsg = er => er?.code === "invalid_argument" ? "لا تملكين صلاحية الحفظ في هذا الموضع" : er?.code === "quota_exceeded" ? "امتلأت سعة التخزين؛ لم يُحفظ شيء" : er?.code === "unavailable" ? "تعذر الاتصال بقاعدة البيانات؛ لم يُحفظ شيء. حاولي مرة أخرى" : (er?.message || "تعذر إكمال العملية");

/* ===== نوافذ ونماذج ===== */
const dlg = document.getElementById("dlg");
function openDialog(title, body, foot = "", wide = false) {
  dlg.className = wide ? "wide" : ""; dlg.innerHTML = `<div class="dh"><h3 id="dlgT">${title}</h3><button class="btn sm ghost" data-close aria-label="إغلاق">${ic("x")}</button></div><div class="db">${body}</div>${foot ? `<div class="df">${foot}</div>` : ""}`;
  dlg.setAttribute("aria-labelledby", "dlgT"); dlg._ret = document.activeElement; if (!dlg.open) dlg.showModal();
  dlg.querySelector("[data-close]").onclick = () => dlg.close();
  setTimeout(() => dlg.querySelector("input:not([type=hidden]),select,textarea")?.focus(), 30);
}
dlg.addEventListener("close", () => { try { dlg._ret?.focus(); } catch (e) { } });
const HIJRI_RE = /^\s*[0-9٠-٩]{1,2}\s*\/\s*[0-9٠-٩]{1,2}\s*\/\s*1?4[0-9٠-٩]{2}|^\s*[٠-٩0-9]{1,2}\/[٠-٩0-9]{1,2}\/[١1][٤4][٠-٩0-9]{2}/;
function field(f) {
  const id = "f_" + f.k, v = f.val ?? "", req = f.req ? "required" : "";
  const lab = `${esc(f.label)}${f.req ? " *" : ""}${f.hint ? ` <span class="hint">${esc(f.hint)}</span>` : ""}`;
  if (f.type === "select") return `<label for="${id}">${lab}<select id="${id}" name="${f.k}" ${req}>${f.opts.map(([k, t]) => `<option value="${esc(k)}" ${String(k) === String(v) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>`;
  if (f.type === "textarea") return `<label for="${id}">${lab}<textarea id="${id}" name="${f.k}" ${req}>${esc(v)}</textarea></label>`;
  if (f.type === "check") return `<label style="display:flex;gap:10px;align-items:flex-start;font-weight:400"><input type="checkbox" id="${id}" name="${f.k}" ${v ? "checked" : ""} style="width:20px;height:20px;margin-top:4px"><span>${lab}</span></label>`;
  if (f.type === "file") return `<label for="${id}">${lab}<input type="file" id="${id}" name="${f.k}" accept="${f.accept || ""}"></label>`;
  return `<label for="${id}">${lab}<input id="${id}" name="${f.k}" type="${f.type === "number" ? "text" : f.type || "text"}" ${f.type === "number" ? 'inputmode="decimal"' : ""} value="${esc(v)}" ${req} ${f.ph ? `placeholder="${esc(f.ph)}"` : ""}></label>`;
}
function openForm(title, fields, onSubmit, opts = {}) {
  const html = `<form class="form" id="frm" novalidate>${opts.intro || ""}${fields.map(f => f.row ? `<div class="f2">${f.row.map(field).join("")}</div>` : f.html ? f.html : field(f)).join("")}<p class="muted" id="frmErr" role="alert" style="color:var(--deep);margin:0"></p></form>`;
  openDialog(title, html, `<button class="btn solid" form="frm" type="submit" id="frmOk">${ic("check")}${esc(opts.ok || "حفظ")}</button><button class="btn" type="button" data-close2>إلغاء</button>`, opts.wide);
  dlg.querySelector("[data-close2]").onclick = () => dlg.close();
  const frm = $("#frm", dlg);
  frm.addEventListener("submit", async e => {
    e.preventDefault(); const vals = {}, all = fields.flatMap(f => f.row || (f.k ? [f] : []));
    for (const f of all) { const el = frm.elements[f.k]; if (!el) continue; vals[f.k] = f.type === "check" ? el.checked : f.type === "file" ? el.files[0] || null : el.value.trim(); }
    for (const f of all) {
      const v = vals[f.k];
      if (f.req && (v === "" || v == null)) return err(`الحقل «${f.label}» مطلوب`, f.k);
      if (f.type === "number" && v !== "") { const x = +LAT(v).replace("٫", "."); if (isNaN(x) || (f.min != null && x < f.min) || (f.max != null && x > f.max)) return err(`«${f.label}» يجب أن يكون رقمًا${f.max != null ? ` بين ${AR(f.min)} و${AR(f.max)}` : ""}`, f.k); vals[f.k] = x; }
      if (f.type === "number" && v === "") vals[f.k] = null;
      if (f.hijri && v && !parseH(v)) return err(`«${f.label}» بصيغة يوم/شهر/سنة هجرية، مثل ١٠/٣/١٤٤٨`, f.k);
      if (f.hijri && v) { const p = parseH(v); if (p.m < 1 || p.m > 12 || p.d < 1 || p.d > 30) return err(`تاريخ «${f.label}» غير صالح`, f.k); vals[f.k] = fmtH(p); }
      if (f.url && v && !/^https:\/\//.test(v)) return err("الرابط يجب أن يبدأ بـ https://", f.k);
    }
    const ok = $("#frmOk", dlg); ok.disabled = true; ok.textContent = "جارٍ الحفظ…";
    try { const r = await onSubmit(vals); if (r !== false) { dlg.close(); toast(opts.done || "تم حفظ التحديث"); } else { ok.disabled = false; ok.innerHTML = ic("check") + esc(opts.ok || "حفظ"); } }
    catch (er) { ok.disabled = false; ok.innerHTML = ic("check") + esc(opts.ok || "حفظ"); err(errMsg(er)); }
  });
  function err(m, k) { $("#frmErr", dlg).textContent = m; if (k) frm.elements[k]?.focus(); }
}
const needWrite = () => { if (!canWrite()) throw { message: "هذه الصلاحية للقراءة فقط" }; };
const needManage = () => { if (!canManage()) throw { message: "هذا الإجراء لفريق الخطة" }; };
const meId = () => S.mode === "db" ? S.me.id : "local";

/* ===== سجل التعديلات وسجل الاعتماد: كل عضو يضيف إلى وثيقته فقط ===== */
async function waitReady(c) { for (let i = 0; i < 50 && !S.ready[c]; i++) await new Promise(r => setTimeout(r, 200)); if (!S.ready[c]) throw { message: "لم تكتمل قراءة السجل بعد؛ أعيدي المحاولة بعد لحظات" }; }
async function appendOwn(coll, key, item) {
  await waitReady(coll); const uid = meId(), cur = (S.data[coll][uid] || {})[key] || [];
  const doc = { [key]: [...cur, { id: uidShort(), at: Date.now(), ...item }] };
  if (JSON.stringify(doc).length > 250000) throw { message: "امتلأ سجلك في المنظومة؛ صدّري نسخة احتياطية وأبلغي فريق الخطة" };
  await S.put(coll, uid, doc);
}
const logHist = item => appendOwn("hist", "entries", item);

/* ===== تحديث البرنامج ===== */
async function saveProgram(n, patch, summary, note = "") {
  needWrite(); await waitReady("prog");
  const p = byN(n), cur = S.data.prog[n] || null, e = eff(p), changes = {};
  const base = { status: e.status, kpiPct: e.kpiPct, progress: e.progress, unit: e.unit, target: e.target, actual: e.actual, defMatch: e.defMatch, kpiNote: e.kpiNote, procedures: e.procedures, impact: e.impact };
  for (const [k, v] of Object.entries(patch)) if (JSON.stringify(base[k] ?? null) !== JSON.stringify(v ?? null)) changes[k] = [base[k] ?? null, v ?? null];
  if (!Object.keys(changes).length) { toast("لا يوجد تغيير لحفظه"); return false; }
  const doc = { ...(cur || { status: p.status0, kpiPct: p.kpi0 }), ...patch, v: (cur?.v || 0) + 1, by: meId(), at: Date.now(), review: "pending" };
  await S.put("prog", String(n), doc);
  await logHist({ pn: n, kind: "prog", v: doc.v, summary, note, changes });
}
function formUpdate(n) {
  needWrite(); const p = byN(n), e = eff(p);
  openForm(`تحديث متابعة: ${esc(p.name)}`, [
    { html: `<div class="notice dash">${ic("info")}<div>الحالة ونسبة التقدم ونسبة التحقق مستقلة؛ لا تُستنتج إحداها من الأخرى. اتركي الحقل فارغًا إن لم تكن القيمة مسجلة.</div></div>` },
    { row: [{ k: "status", label: "الحالة التنفيذية", type: "select", val: e.status, opts: Object.entries(STATUS).filter(([k]) => k !== "hidden") }, { k: "progress", label: "نسبة التقدم ٪", type: "number", min: 0, max: 100, val: e.progress ?? "", hint: "إن كانت مقاسة" }] },
    { row: [{ k: "kpiPct", label: "نسبة تحقق المؤشر المسجلة ٪", type: "number", min: 0, max: 100, val: e.kpiPct ?? "" }, { k: "unit", label: "وحدة قياس المؤشر", type: "select", val: e.unit || "", opts: [["", "غير محددة"], ["٪", "نسبة مئوية ٪"], ["عدد", "عدد"], ["دورات", "دورات"], ["مشاريع", "مشاريع"], ["متعلمات", "متعلمات"]] }] },
    { row: [{ k: "target", label: "المستهدف رقميًا", type: "number", val: e.target ?? "", hint: `في الخطة: ${p.target0}` }, { k: "actual", label: "الفعلي المقاس", type: "number", val: e.actual ?? "" }] },
    { k: "defMatch", label: "أؤكد أن الفعلي والمستهدف بالوحدة والتعريف نفسيهما (شرط حساب الفجوة)", type: "check", val: e.defMatch },
    { k: "kpiNote", label: "ملاحظة القياس", type: "textarea", val: e.kpiNote, hint: "مصدر القيمة وأداة الرصد" },
    { k: "note", label: "ملاحظة التحديث", type: "text", hint: "تظهر في سجل المتابعة" }
  ], async v => {
    const patch = { status: v.status, progress: v.progress, kpiPct: v.kpiPct, unit: v.unit || null, target: v.target, actual: v.actual, defMatch: !!v.defMatch, kpiNote: v.kpiNote };
    if (patch.defMatch && (patch.target == null || patch.actual == null || !patch.unit)) throw { message: "لتأكيد التطابق أدخلي الوحدة والمستهدف والفعلي" };
    const bits = []; if (v.status !== e.status) bits.push(`الحالة: ${STATUS[v.status]}`); if (v.kpiPct !== e.kpiPct) bits.push(`نسبة التحقق: ${v.kpiPct == null ? "لم يسجل" : pct(v.kpiPct)}`); if (v.progress !== e.progress) bits.push(`التقدم: ${v.progress == null ? "لم يسجل" : pct(v.progress)}`);
    return saveProgram(n, patch, bits.join(" · ") || "تحديث بيانات القياس", v.note);
  });
}
function formImpact(n) {
  needWrite(); const p = byN(n), m = eff(p).impact || {};
  openForm(`قياس الأثر: ${esc(p.name)}`, [
    { row: [{ k: "tool", label: "أداة القياس", val: m.tool, req: true }, { k: "sample", label: "العينة", val: m.sample, req: true }] },
    { row: [{ k: "baseline", label: "خط الأساس", val: m.baseline }, { k: "post", label: "القياس البعدي", val: m.post }] },
    { k: "result", label: "النتيجة", type: "textarea", val: m.result, req: true }, { k: "conclusion", label: "الاستنتاج", type: "textarea", val: m.conclusion }, { k: "limits", label: "حدود القياس", type: "textarea", val: m.limits, req: true, hint: "ما لا يثبته هذا القياس" }
  ], v => saveProgram(n, { impact: v }, "تسجيل قياس أثر"));
}
function formProcedures(n) {
  needManage(); const p = byN(n);
  openForm(`الإجراءات التنفيذية: ${esc(p.name)}`, [{ html: `<p class="muted">انقلي الإجراءات كما وردت في صفحة الخطة ${AR(p.page)} دون إعادة صياغة. الاقتراحات مكانها «أفكار تطويرية مقترحة».</p>` }, { k: "procedures", label: "الإجراءات كما في الخطة", type: "textarea", val: eff(p).procedures, req: true }], v => saveProgram(n, { procedures: v.procedures }, `نقل الإجراءات التنفيذية من صفحة الخطة ${AR(p.page)}`));
}

/* ===== الشواهد ===== */
function formEvidence(n) {
  needWrite();
  openForm("إضافة شاهد", [
    { k: "pn", label: "البرنامج", type: "select", val: n || "", req: true, opts: [["", "اختاري البرنامج"], ...P.map(p => [p.n, `${AR(p.n)}. ${p.name}`])] },
    { k: "title", label: "عنوان الشاهد", req: true, ph: "مثال: تقرير تنفيذ اللقاء الأول" },
    { row: [{ k: "type", label: "نوع الشاهد", type: "select", val: EV_TYPES[0], opts: EV_TYPES.map(t => [t, t]) }, { k: "date", label: "تاريخ الشاهد (هجري)", hijri: true, ph: "١٠/٣/١٤٤٨", req: true }] },
    { k: "desc", label: "الوصف", type: "textarea" },
    { k: "file", label: "الملف", type: "file", accept: "image/*,application/pdf", hint: S.mode === "db" ? "صورة أو PDF" : "حتى ١٫٥ ميجابايت في الوضع المحلي" },
    { k: "url", label: "أو رابط", type: "url", url: true, ph: "https://" },
    { html: `<p class="muted" style="font-size:13px;margin:0">لا ترفعي صورًا لطالبات أو وثائق خاصة دون إذن. يُراجع الشاهد قبل ظهوره للمقوّمين.</p>` }
  ], async v => {
    if (!v.file && !v.url) throw { message: "أرفقي ملفًا أو رابطًا" };
    let up = null; if (v.file) up = await S.upload(v.file);
    const id = uidShort(), doc = { pn: +v.pn, title: v.title, type: v.type, date: v.date, desc: v.desc, kind: up ? "file" : "link", url: up ? up.url : v.url, assetId: up?.id || null, ctype: up?.contentType || v.file?.type || "", review: "pending", by: meId(), at: Date.now() };
    await S.put("ev", id, doc); await logHist({ pn: +v.pn, kind: "ev", summary: `إضافة شاهد «${v.title}»`, changes: {} });
  }, { done: "تمت إضافة الشاهد" });
}
function viewEvidence(id) {
  const x = S.data.ev[id] || P.flatMap(p => (S.data.pub["prog-" + p.n]?.ev || []).map(e => ({ ...e, pn: p.n }))).find(e => e.id === id); if (!x) return;
  const url = safeUrl(x.url);
  openDialog(esc(x.title), `${isImg(x) && url !== "#" ? `<img src="${esc(url)}" alt="${esc(x.title)}" style="border-radius:14px;margin-bottom:14px;max-height:56vh;width:auto;margin-inline:auto">` : ""}
    <dl class="kv"><dt>البرنامج</dt><dd><a href="#admin-p-${x.pn}">${esc(byN(x.pn)?.name || "")}</a></dd><dt>النوع</dt><dd>${esc(x.type)}</dd><dt>التاريخ</dt><dd>${esc(x.date || "—")}</dd><dt>الوصف</dt><dd>${val(x.desc, "—")}</dd><dt>المراجعة</dt><dd>${esc(REVIEW[x.review] || "بانتظار المراجعة")}${x.reviewNote ? ` — ${esc(x.reviewNote)}` : ""}</dd>${x.at ? `<dt>أُضيف</dt><dd>${esc(stamp(x.at))} · ${esc(who(x.by))}</dd>` : ""}</dl>`,
    `${url !== "#" ? `<a class="btn" href="${esc(url)}" target="_blank" rel="noopener">${ic("ext")}فتح الملف</a>` : ""}${canManage() && S.data.ev[id] ? `<button class="btn solid" id="evAcc">${ic("check")}قبول</button><button class="btn" id="evRet">يحتاج استكمالًا</button><button class="btn ghost" id="evDel">حذف</button>` : ""}`);
  const rev = async (r) => { const note = r === "returned" ? ($("#evNote", dlg)?.value || "") : ""; try { await S.put("ev", id, { ...S.data.ev[id], review: r, reviewNote: note, reviewBy: meId(), reviewAt: Date.now() }); await logHist({ pn: x.pn, kind: "ev", summary: `مراجعة شاهد «${x.title}»: ${REVIEW[r]}`, changes: { review: [x.review || "pending", r] } }); dlg.close(); toast("تم حفظ المراجعة"); } catch (er) { toast(errMsg(er)); } };
  $("#evAcc", dlg) && ($("#evAcc", dlg).onclick = () => rev("accepted"));
  $("#evRet", dlg) && ($("#evRet", dlg).onclick = () => { if (!$("#evNote", dlg)) { $(".db", dlg).insertAdjacentHTML("beforeend", `<label class="form" style="margin-top:12px">ما المطلوب استكماله؟<input id="evNote" type="text"></label>`); $("#evNote", dlg).focus(); } else rev("returned"); });
  $("#evDel", dlg) && ($("#evDel", dlg).onclick = async () => { const b = $("#evDel", dlg); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = "تأكيد الحذف"; return; } try { await S.del("ev", id); await logHist({ pn: x.pn, kind: "ev", summary: `حذف شاهد «${x.title}»`, changes: {} }); dlg.close(); toast("تم حذف الشاهد"); } catch (er) { toast(errMsg(er)); } });
}

/* ===== القرارات والاجتماعات ===== */
function formDecision(id, n) {
  needWrite(); const d = id ? S.data.dec[id] : { pn: n || "", status: "proposed" };
  openForm(id ? "تعديل إجراء تحسين" : "إجراء تحسين جديد", [
    { k: "pn", label: "البرنامج", type: "select", val: d.pn || "", opts: [["", "على مستوى الخطة"], ...P.map(p => [p.n, `${AR(p.n)}. ${p.name}`])] },
    { k: "finding", label: "نتيجة الرصد", type: "textarea", val: d.finding, req: true, hint: "ما الذي أظهره الرصد أو القياس؟" },
    { k: "action", label: "الإجراء التطويري", type: "textarea", val: d.action, req: true },
    { row: [{ k: "owner", label: "مسؤولة التنفيذ", val: d.owner, req: true }, { k: "due", label: "موعد المراجعة (هجري)", hijri: true, val: d.due, ph: "١٥/٧/١٤٤٨" }] },
    { k: "remeasure", label: "خطة إعادة القياس", type: "textarea", val: d.remeasure }, { k: "result", label: "نتيجة إعادة القياس", type: "textarea", val: d.result },
    { k: "status", label: "حالة الإجراء", type: "select", val: d.status, opts: Object.entries(DEC_ST) }
  ], async v => {
    if (["closed", "continued"].includes(v.status) && !v.result) throw { message: "قرار الإغلاق أو الاستمرار يتطلب نتيجة إعادة القياس" };
    const key = id || uidShort(), doc = { ...(d || {}), ...v, pn: v.pn ? +v.pn : null, by: meId(), at: Date.now() };
    await S.put("dec", key, doc); await logHist({ pn: doc.pn, kind: "dec", summary: `${id ? "تحديث" : "تسجيل"} إجراء تحسين: ${v.action.slice(0, 60)} (${DEC_ST[v.status]})`, changes: id && d.status !== v.status ? { status: [DEC_ST[d.status], DEC_ST[v.status]] } : {} });
  });
}
function formMeeting(id) {
  needManage(); const m = id ? S.data.meet[id] : {};
  openForm(id ? "تعديل محضر" : "محضر اجتماع", [
    { row: [{ k: "date", label: "التاريخ (هجري)", hijri: true, val: m.date, req: true, ph: "١٠/٣/١٤٤٨" }, { k: "title", label: "عنوان الاجتماع", val: m.title, req: true }] },
    { k: "attendees", label: "الحاضرات", val: m.attendees }, { k: "agenda", label: "جدول الأعمال", type: "textarea", val: m.agenda },
    { k: "minutes", label: "المحضر", type: "textarea", val: m.minutes }, { k: "decisions", label: "القرارات", type: "textarea", val: m.decisions }
  ], async v => { const key = id || uidShort(); await S.put("meet", key, { ...m, ...v, by: meId(), at: Date.now() }); await logHist({ kind: "meet", summary: `${id ? "تعديل" : "تسجيل"} محضر «${v.title}» ${v.date}`, changes: {} }); });
}

/* ===== الاعتماد والنشر ===== */
function formApprove(kind, ref, v) {
  if (!isPrincipal()) return toast("الاعتماد من صلاحية مديرة المدرسة وحدها");
  needWrite();
  const label = apprLabel({ kind, ref, v });
  openForm("اعتماد", [{ html: `<p>سيُسجل <b>${esc(label)}</b> باسمك وتاريخ اليوم، ولا يمكن لغيرك تعديله.</p>` }, { k: "note", label: "ملاحظة الاعتماد", type: "textarea" }],
    async val => { await appendOwn("appr", "items", { kind, ref: String(ref), v, note: val.note }); await logHist({ pn: kind === "prog" ? +ref : null, kind: "approve", summary: label, changes: {} }); if (kind === "prog" && canManage()) await publish(+ref, false); },
    { ok: "اعتماد", done: "تم الاعتماد" });
}
async function publish(n, say) {
  needManage(); const p = byN(n), live = S.data.prog[n]; if (!live) throw { message: "لا يوجد تحديث لنشره" };
  const ap = approvalFor("prog", n, live.v); if (!ap) throw { message: "لا يُنشر إلا ما اعتمدته صاحبة الصلاحية" };
  const ev = S.list("ev").filter(x => +x.pn === n && x.review === "accepted").map(x => ({ id: x.id, title: x.title, type: x.type, date: x.date, desc: x.desc, kind: x.kind, url: x.url, ctype: x.ctype, review: "accepted" }));
  const pick = ({ status, kpiPct, progress, unit, target, actual, defMatch, kpiNote, procedures, impact, v }) => ({ status, kpiPct: kpiPct ?? null, progress: progress ?? null, unit: unit ?? null, target: target ?? null, actual: actual ?? null, defMatch: !!defMatch, kpiNote: kpiNote || "", procedures: procedures || "", impact: impact || null, v });
  await S.put("pub", "prog-" + n, { ...pick(live), ev, approvedAt: ap.at, pubAt: Date.now() });
  await logHist({ pn: n, kind: "publish", summary: `نشر النسخة المعتمدة ${AR(live.v)} للمقوّمين`, changes: {} });
  if (say) toast("تم النشر للمقوّمين");
}
async function publishAll() { needManage(); let c = 0; for (const p of P) { const l = S.data.prog[p.n]; if (l && approvalFor("prog", p.n, l.v)) { await publish(p.n, false); c++; } } toast(c ? `تم نشر ${AR(c)} برنامجًا معتمدًا` : "لا توجد برامج معتمدة للنشر"); }
function formPrincipal() {
  if (!S.me.isOwner) return;
  const body = `<p>اختاري صاحبة صلاحية الاعتماد (مديرة المدرسة). يجب أن تكون قد فتحت المنظومة مرة واحدة على الأقل وأن تكون بمستوى «محرر».</p>
   <div class="row"><button class="btn" id="pMe">أنا صاحبة الصلاحية</button></div>
   <label class="form" style="margin-top:14px">بحث بالاسم<input type="search" id="pQ" placeholder="اكتبي الاسم"></label><ul class="results" id="pRes"></ul>
   <label class="form" style="margin-top:10px">أو معرّفها في المنظومة<input id="pId" type="text"></label><p class="muted" style="font-size:13px">تجد صاحبة الصلاحية معرّفها في «الأرشيف» عند فتحها المنظومة.</p>`;
  openDialog("تحديد صاحبة الصلاحية", body, `<button class="btn solid" id="pSave">حفظ</button>`);
  const save = async id => { if (!id) return; try { await S.put("cfg", "roles", { ...(S.data.cfg.roles || {}), principalId: id, at: Date.now() }); await logHist({ kind: "cfg", summary: "تحديد صاحبة صلاحية الاعتماد", changes: {} }); dlg.close(); toast("تم الحفظ"); } catch (er) { toast(errMsg(er)); } };
  $("#pMe", dlg).onclick = () => save(S.me.id); $("#pSave", dlg).onclick = () => save($("#pId", dlg).value.trim());
  const q = $("#pQ", dlg), res = $("#pRes", dlg);
  const run = async () => { if (!S.user?.search) { res.innerHTML = `<li class="muted">البحث غير متاح هنا؛ استخدمي المعرّف.</li>`; return; } try { const hits = await S.user.search(q.value); res.innerHTML = ""; for (const h of (hits || []).slice(0, 8)) { const li = document.createElement("li"), b = document.createElement("a"); b.href = "#"; b.textContent = h.name || h.id; b.onclick = ev => { ev.preventDefault(); save(h.id); }; li.append(b); res.append(li); } } catch (e) { } };
  q.addEventListener("input", run); q.addEventListener("focus", run);
}

/* ===== المرجع الأصلي ===== */
function openRef(page) {
  const ps = P.filter(p => p.page === page), plan = S.data.cfg.plan;
  openDialog(`المرجع الأصلي · صفحة ${AR(page)} من الخطة التشغيلية`, `${ps.map(p => `<h4 style="margin:0 0 8px">${esc(p.cardName || p.name)}</h4><dl class="kv"><dt>الهدف الاستراتيجي</dt><dd>${esc(p.strategic)}</dd><dt>الهدف التفصيلي</dt><dd>${esc(p.goal)}</dd><dt>المؤشر</dt><dd>${esc(p.kpi)}</dd><dt>التاريخ في البطاقة</dt><dd>${esc(p.start === p.end ? p.start : p.start + " — " + p.end)}</dd><dt>المسؤولة في البطاقة</dt><dd>${esc(p.leadCard)}</dd></dl>`).join("")}
  <p class="muted" style="font-size:13.5px;margin-top:12px">النص أعلاه مفهرس من النسخة السابقة، وبعض صفحات PDF مشوشة آليًا؛ يُعتمد النص المصور في الخطة عند أي اختلاف.</p>`,
    `${plan?.url ? `<a class="btn solid" href="${esc(safeUrl(plan.url))}#page=${page}" target="_blank" rel="noopener">${ic("file")}فتح صفحة ${AR(page)} في ملف الخطة</a>` : ""}<a class="btn" href="${esc(PLAN.previousSite)}" target="_blank" rel="noopener">${ic("ext")}صور الصفحات في النسخة السابقة</a>${S.me.isOwner || S.mode === "local" ? `<button class="btn ghost" id="planSet">${plan?.url ? "تغيير" : "ربط"} ملف الخطة PDF</button>` : ""}`);
  $("#planSet", dlg) && ($("#planSet", dlg).onclick = () => openForm("ربط ملف الخطة التشغيلية", [{ k: "file", label: "ملف PDF", type: "file", accept: "application/pdf", hint: S.mode === "db" ? "يُحفظ في تخزين المنظومة" : "غير متاح محليًا؛ استخدمي رابطًا" }, { k: "url", label: "أو رابط الملف", url: true, type: "url", ph: "https://" }], async v => {
    let url = v.url; if (v.file) { if (S.mode !== "db") throw { message: "ارفعي الملف عند فتح المنظومة المنشورة، أو أدخلي رابطًا" }; url = (await S.upload(v.file)).url; }
    if (!url) throw { message: "أرفقي الملف أو الرابط" }; await S.put("cfg", "plan", { url, at: Date.now() });
  }));
}

/* ===== الطباعة والتنزيل ===== */
const framed = () => !!window.claude || window.top !== window;
function doPrint() { const n = parse().n; if (framed()) { return UI.route === "program" ? downloadReport(reportProgram(byN(n)), `تقرير-${byN(n).name}.html`, true) : downloadReport(journalSheet(), "المجلة-التنفيذية.html", true); } window.print(); }
async function saveFile(name, data, mime) {
  if (S.downloads) { try { await S.downloads.save({ filename: name, data }); toast("تم التنزيل"); return; } catch (er) { if (er?.code === "declined") return; if (!["unavailable", "not_granted", "capability_disabled"].includes(er?.code)) { toast(errMsg(er)); return; } } }
  try { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([data], { type: mime })); a.download = name; document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast("تم تجهيز الملف للتنزيل"); }
  catch (e) { openDialog("نسخ المحتوى", `<textarea style="min-height:50vh" readonly>${esc(data)}</textarea>`); }
}
function downloadReport(sheetHtml, name, autoprint) {
  const css = [...document.styleSheets].map(s => { try { return [...s.cssRules].map(r => r.cssText).join("\n"); } catch (e) { return ""; } }).join("\n");
  const html = `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name.replace(".html", ""))}</title><link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@200;300;400;500;600;700&display=swap" rel="stylesheet"><style>${css}body{background:#F3EBF0;padding:20px}.sheet{margin:0 auto}@media print{body{padding:0;background:#fff}}</style></head><body>${sheetHtml}${autoprint ? "<script>addEventListener('load',()=>setTimeout(()=>print(),400))<\/script>" : ""}</body></html>`;
  return saveFile(name, html, "text/html");
}
function exportObj() { return { app: "ghad1448-platform", version: 1, exportedAt: Date.now(), exportedHijri: TODAY_H ? fmtH(TODAY_H) : null, mode: S.mode, baselineCount: P.length, data: S.data }; }
async function doExport(copy) {
  const txt = JSON.stringify(exportObj(), null, 1);
  if (copy) { try { await navigator.clipboard.writeText(txt); toast("تم نسخ النسخة الاحتياطية"); } catch (e) { openDialog("النسخة الاحتياطية", `<textarea style="min-height:50vh" readonly>${esc(txt)}</textarea>`); } }
  else await saveFile(`نسخة-منظومة-الغد-${TODAY_H ? `${TODAY_H.y}-${TODAY_H.m}-${TODAY_H.d}` : Date.now()}.json`, txt, "application/json");
  if (canWrite()) try { await logHist({ kind: "backup", summary: copy ? "نسخ نسخة احتياطية" : "تنزيل نسخة احتياطية", changes: {} }); } catch (e) { }
}
function doCsv() {
  const cols = ["رقم", "البرنامج", "المجال", "المسؤولة", "البداية", "النهاية", "الحالة", "مصدر الحالة", "نسبة التقدم", "نسبة التحقق", "المستهدف المرجعي", "الشواهد", "معتمد"];
  const q = s => `"${String(s ?? "").replace(/"/g, '""')}"`;
  const rows = P.map(p => { const e = eff(p); return [p.n, p.name, p.domain, p.lead, p.start, p.end, STATUS[e.status], e.src, e.progress ?? "لم يسجل بعد", e.kpiPct ?? "لم يسجل بعد", p.target0, e.ev.length, e.approved ? "نعم" : "لا"].map(q).join(","); });
  return saveFile("برامج-الخطة-١٤٤٨.csv", "﻿" + [cols.map(q).join(","), ...rows].join("\r\n"), "text/csv");
}
async function importFile(file) {
  const out = $("#impOut"); if (!file) return;
  let o; try { o = JSON.parse(await file.text()); } catch (e) { out.innerHTML = `<p style="color:var(--deep)">الملف ليس JSON صالحًا.</p>`; return; }
  const errs = [], d = o && o.data;
  if (!o || o.app !== "ghad1448-platform") errs.push("الملف ليس نسخة من هذه المنظومة.");
  if (!d || typeof d !== "object") errs.push("لا توجد بيانات في الملف.");
  const ok = { prog: {}, ev: {}, dec: {}, meet: {} };
  if (d) {
    for (const [k, v] of Object.entries(d.prog || {})) { if (!byN(k)) { errs.push(`برنامج غير معروف رقم ${k}`); continue; } if (v.status && !STATUS[v.status]) { errs.push(`حالة غير معروفة في البرنامج ${k}`); continue; } if (["kpiPct", "progress"].some(f => v[f] != null && (typeof v[f] !== "number" || v[f] < 0 || v[f] > 100))) { errs.push(`نسبة خارج النطاق في البرنامج ${k}`); continue; } ok.prog[k] = v; }
    for (const [k, v] of Object.entries(d.ev || {})) { if (!byN(v.pn) || !v.title) { errs.push(`شاهد غير مكتمل (${k})`); continue; } ok.ev[k] = v; }
    for (const [k, v] of Object.entries(d.dec || {})) { if (!v.action || !DEC_ST[v.status]) { errs.push(`إجراء تحسين غير مكتمل (${k})`); continue; } ok.dec[k] = v; }
    for (const [k, v] of Object.entries(d.meet || {})) { if (!v.title || !parseH(v.date || "")) { errs.push(`محضر غير مكتمل (${k})`); continue; } ok.meet[k] = v; }
  }
  const n = Object.values(ok).reduce((a, x) => a + Object.keys(x).length, 0);
  out.innerHTML = `<div class="panel" style="margin-top:10px;padding:12px"><b>${AR(n)} سجلًا صالحًا</b> (${AR(Object.keys(ok.prog).length)} برامج، ${AR(Object.keys(ok.ev).length)} شواهد، ${AR(Object.keys(ok.dec).length)} إجراءات، ${AR(Object.keys(ok.meet).length)} محاضر)${errs.length ? `<ul style="color:var(--deep);font-size:13.5px">${errs.slice(0, 8).map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
  <p class="muted" style="font-size:13px">سيُستبدل كل سجل بالرقم نفسه. سجلات التعديل والاعتماد لا تُستورد${S.mode === "local" ? "" : " إلا لصاحبتها"}.</p>${n && !(o.app !== "ghad1448-platform") ? `<button class="btn solid sm" id="impGo">تطبيق الاستيراد</button>` : ""}</div>`;
  $("#impGo") && ($("#impGo").onclick = async () => {
    try { needManage(); for (const c of Object.keys(ok)) for (const [k, v] of Object.entries(ok[c])) await S.put(c, k, v);
      if (S.mode === "local") for (const c of ["hist", "appr", "cfg"]) for (const [k, v] of Object.entries(d[c] || {})) await S.put(c, k, v);
      await logHist({ kind: "import", summary: `استيراد ${n} سجلًا من نسخة ${o.exportedHijri || ""}`, changes: {} }); toast("تم الاستيراد"); }
    catch (er) { toast(errMsg(er)); }
  });
}

/* ===== البحث الشامل ===== */
function openSearch() {
  openDialog("بحث في المنظومة", `<input type="search" id="gq" placeholder="اسم برنامج، مسؤولة، رقم، شاهد…" aria-label="بحث" autocomplete="off"><ul class="results" id="gr" aria-live="polite"></ul>`);
  const q = $("#gq", dlg), r = $("#gr", dlg);
  const run = () => {
    const s = norm(q.value); const PX0 = isAdminHash() ? "#admin-" : "#"; if (!s) { r.innerHTML = (isAdminHash() ? ROUTES : (window.XP ? XP.scenes : [])).map(x => `<li><a href="${PX0}${x.id}">${ic(x.i)}<span>${esc(x.t)}</span></a></li>`).join(""); return; }
    const w = s.split(" "), hit = h => w.every(x => norm(h).includes(x));
    const PX = isAdminHash() ? "#admin-" : "#";
    const res = [...P.filter(p => hit([p.n, p.name, p.cardName, ...(p.aka || []), ...(p.merged || []), p.lead, p.leadCard, p.domain].join(" "))).map(p => `<li><a href="${PX}p-${p.n}">${ic(p.icon)}<span>${AR(p.n)}. ${esc(p.name)}<small>${esc(leadName(p.lead))} · ${esc(p.domain)}</small></span></a></li>`),
      ...S.list("ev").filter(x => hit(x.title + " " + (x.desc || ""))).map(x => `<li><a href="${PX}p-${x.pn}">${ic("file")}<span>${esc(x.title)}<small>شاهد · ${esc(byN(x.pn)?.name || "")}</small></span></a></li>`),
      ...(isAdminHash() ? ROUTES : (window.XP ? XP.scenes : [])).filter(x => hit(x.t)).map(x => `<li><a href="${PX}${x.id}">${ic(x.i)}<span>${esc(x.t)}</span></a></li>`)];
    r.innerHTML = res.length ? res.slice(0, 30).join("") : `<li class="muted" style="padding:10px">لا توجد نتائج</li>`;
  };
  q.addEventListener("input", run); run(); r.addEventListener("click", e => { if (e.target.closest("a")) dlg.close(); });
}

/* ===== الجولة الإشرافية ===== */
function startTour(i) { UI.tour = i; document.body.classList.add("touring"); location.replace("#admin-" + TOUR[i][0]); }
function tourGo(i) { if (i < 0 || i >= TOUR.length) return; UI.tour = i; location.hash = "#admin-" + TOUR[i][0]; }
function endTour() { UI.tour = null; document.body.classList.remove("touring"); $("#tourbar")?.remove(); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { } }
function renderTourBar() {
  let b = $("#tourbar"); if (!b) { b = document.createElement("div"); b.id = "tourbar"; b.className = "tourbar"; b.setAttribute("role", "region"); b.setAttribute("aria-label", "الجولة الإشرافية"); document.body.append(b); }
  const [, t, d] = TOUR[UI.tour];
  b.innerHTML = `<div class="in"><span class="stepno">${AR(UI.tour + 1)}/${AR(TOUR.length)}</span><div><b>${esc(t)}</b><p>${esc(d)}</p><div class="prog">${TOUR.map((x, i) => `<i class="${i <= UI.tour ? "on" : ""}"></i>`).join("")}</div></div>
  <div class="row"><button class="btn" data-act="tourPrev" ${UI.tour === 0 ? "disabled" : ""} aria-label="الخطوة السابقة">${ic("chevL")}السابقة</button>${UI.tour < TOUR.length - 1 ? `<button class="btn solid" data-act="tourNext">التالية${ic("chev")}</button>` : `<button class="btn solid" data-act="tourEnd">إنهاء الجولة</button>`}<button class="btn ghost icon-btn" data-act="tourEnd" aria-label="الخروج من الجولة">${ic("x")}</button></div></div>`;
}

/* ===== الإقلاع ===== */
async function toDataUrl(src) { try { const b = await (await fetch(src)).blob(); return await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); } catch (e) { return null; } }
async function boot() {
  S.me.level = "connecting"; S.me.canWrite = false;
  lastRoute = parse().key; render(true);
  toDataUrl("assets/logo.jpg").then(u => { if (u) window.__LOGO__ = u; });
  const use = window.claude && window.claude.use;
  if (!use) { S.mode = "local"; S.me = { id: "local", level: "local", canWrite: true, isOwner: true, preview: null }; S.loadLocal(); render(); window.XP && XP.refresh(); return; }
  const get = n => window.claude.use(n).catch(() => null);
  const [db, user, assets, downloads] = await Promise.all([get("db"), get("user"), get("assets"), get("downloads")]);
  S.downloads = downloads;
  if (!db) { S.mode = "local"; S.me = { id: "local", level: "local", canWrite: true, isOwner: true, preview: null }; S.loadLocal(); render(); window.XP && XP.refresh(); toast("تعذر الوصول إلى قاعدة البيانات؛ تعمل المنظومة محليًا في هذا المتصفح"); return; }
  S.db = db; S.user = user; S.assets = assets; S.mode = "db";
  let id = null, owner = false, edit = false, w = null;
  if (user) { try { [id, owner, edit, w] = await Promise.all([user.id(), user.isOwner(), user.canEdit(), user.can("data.write")]); } catch (e) { } }
  S.me = { id: id || "anon", level: owner ? "owner" : edit ? "admin" : w === false ? "view" : "interact", canWrite: !!id && w !== false, isOwner: !!owner, preview: null };
  S.subscribe(); render(); window.XP && XP.refresh();
}
window.ADMIN = { openSearch, toast, isAdminHash };
boot();
}
