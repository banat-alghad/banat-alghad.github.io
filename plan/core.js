/* ===== أدوات عامة ===== */
const AR = v => String(v ?? "").replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]).replace(/\./g, "٫");
const LAT = s => String(s ?? "").replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pct = v => v == null ? "—" : AR(Math.round(v * 10) / 10) + "٪";
const norm = s => String(s ?? "").toLowerCase()
  .replace(/[ً-ٰٟـ]/g, "")
  .replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
  .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/\s+/g, " ").trim();
const leadKey = s => norm(String(s).split("–")[0].replace(/^أ\s*\.\s*/, "").replace(/^ا\s*\.\s*/, "")).replace(/\s/g, "");
const leadName = s => String(s).split("–")[0].trim().replace(/^أ\.(?=\S)/, "أ. ");
const uidShort = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

/* ===== التاريخ الهجري =====
   التواريخ الأصلية تُحفظ نصًا كما وردت. hd() يحوّل النص إلى ترتيب يومي تقريبي داخل السنة الهجرية لرسم المخطط فقط
   (٣٠/٢٩ يومًا بالتناوب)، ولا يُستخدم للتحويل إلى الميلادي. */
const HM = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
const parseH = s => { const m = LAT(s).match(/(\d{1,2})\s*\/\s*(\d{1,2})\s*\/\s*(\d{4})/); return m ? { d: +m[1], m: +m[2], y: +m[3] } : null; };
const mStart = m => Math.floor((m - 1) * 29.5);
const hd = s => { const p = typeof s === "string" ? parseH(s) : s; return p ? (p.y - 1448) * 354 + mStart(p.m) + p.d - 1 : null; };
const fmtH = p => p ? `${AR(p.d)}/${AR(p.m)}/${AR(p.y)}هـ` : "";
const H_FMT = (() => { try { return new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric" }); } catch (e) { return null; } })();
const toH = date => { if (!H_FMT) return null; const o = {}; for (const p of H_FMT.formatToParts(date)) o[p.type] = p.value; const y = parseInt(o.year), m = parseInt(o.month), d = parseInt(o.day); return y && m && d ? { y, m, d } : null; };
const TODAY_H = toH(new Date());
const stamp = ts => { if (!ts) return "—"; const d = new Date(ts); const h = toH(d); const t = d.toLocaleTimeString("ar-SA-u-nu-arab", { hour: "numeric", minute: "2-digit" }); return h ? `${fmtH(h)} · ${t}` : d.toLocaleString("ar-SA"); };
const longH = p => p ? `${AR(p.d)} ${HM[p.m - 1]} ${AR(p.y)}هـ` : "";

/* ===== الحالات ===== */
const STATUS = {
  done: "تم التنفيذ", done_ontime: "تم في موعده", in_progress: "قيد التنفيذ", planned: "مخطط",
  confirm: "تحتاج تأكيدًا", unset: "غير محددة", hidden: "بانتظار الاعتماد"
};
const EXEC = new Set(["done", "done_ontime"]);
const stTag = s => `<span class="st ${esc(s)}"><i></i>${esc(STATUS[s] || s)}</span>`;
const DOMAINS = ["نواتج التعلم", "الإدارة المدرسية", "البيئة المدرسية", "التعليم والتعلم"];
const EV_TYPES = ["تقرير تنفيذ", "صورة", "محضر", "سجل حضور/مشاركة", "أداة قياس", "منتج طالبات", "رابط", "أخرى"];
const REVIEW = { pending: "بانتظار المراجعة", accepted: "مقبول", returned: "يحتاج استكمالًا" };
const DEC_ST = { proposed: "مقترح", approved: "معتمد", in_progress: "قيد التنفيذ", remeasure: "إعادة القياس", closed: "مغلق", continued: "مستمر" };

/* ===== المخزن: قاعدة بيانات المنظومة أو تخزين محلي ===== */
const COLLS = ["prog", "ev", "dec", "meet", "hist", "appr", "pub", "cfg"];
const S = {
  mode: "boot", data: Object.fromEntries(COLLS.map(c => [c, {}])), ready: {}, fns: new Set(),
  me: { id: "local", level: "local", canWrite: true, canEdit: true, isOwner: true, preview: null },
  db: null, user: null, assets: null, downloads: null, names: {},
  on(fn) { this.fns.add(fn); }, emit() { clearTimeout(this._t); this._t = setTimeout(() => this.fns.forEach(f => f()), 40); },
  LKEY: "ghad1448-platform-v1",
  loadLocal() {
    try { const raw = localStorage.getItem(this.LKEY); if (raw) { const o = JSON.parse(raw); for (const c of COLLS) this.data[c] = o[c] || {}; } } catch (e) { }
    COLLS.forEach(c => this.ready[c] = true);
  },
  saveLocal() { try { localStorage.setItem(this.LKEY, JSON.stringify(this.data)); return true; } catch (e) { return false; } },
  async put(c, id, obj) {
    if (this.mode === "db") { await this.db.doc(`${c}/${id}`).set(JSON.parse(JSON.stringify(obj))); this.data[c][id] = obj; this.emit(); return; }
    const prev = this.data[c][id]; this.data[c][id] = JSON.parse(JSON.stringify(obj));
    if (!this.saveLocal()) { if (prev === undefined) delete this.data[c][id]; else this.data[c][id] = prev; throw { code: "quota_exceeded", message: "امتلأت مساحة التخزين المحلي في هذا المتصفح" }; }
    this.emit();
  },
  async del(c, id) {
    if (this.mode === "db") { await this.db.doc(`${c}/${id}`).delete(); delete this.data[c][id]; this.emit(); return; }
    delete this.data[c][id]; this.saveLocal(); this.emit();
  },
  list(c) { return Object.entries(this.data[c] || {}).map(([id, v]) => ({ id, ...v })); },
  subscribe() {
    const timer = setTimeout(() => { if (!this.ready.prog) { this.stale = true; this.emit(); } }, 10000);
    for (const c of COLLS) {
      this.db.collection(c).onSnapshot(snap => {
        const o = {}; for (const d of snap.docs) o[d.id] = d.data();
        this.data[c] = o; if (!snap.metadata.fromCache) { this.ready[c] = true; if (c === "prog") { clearTimeout(timer); this.stale = false; } }
        this.emit();
      }, err => { this.ready[c] = true; this.err = err; this.emit(); });
    }
  },
  async upload(file) {
    if (this.mode === "db") { if (!this.assets) throw { message: "رفع الملفات متاح لمن تملك صلاحية التحرير أو المساهمة" }; return await this.assets.upload(file); }
    if (file.size > 1.5 * 1024 * 1024) throw { message: "في الوضع المحلي يُقبل ملف حتى ١٫٥ ميجابايت؛ أضيفي رابطًا للملفات الأكبر" };
    const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    return { id: "local-" + uidShort(), url, sizeBytes: file.size, contentType: file.type };
  },
  async nameOf(ids) {
    if (!this.user || !ids.length) return;
    const need = ids.filter(i => i && !(i in this.names)); if (!need.length) return;
    try { const ps = await this.user.profiles(need); for (const i of need) this.names[i] = (ps[i] && ps[i].name) || ""; this.emit(); } catch (e) { }
  }
};
const who = id => id === "local" ? "أنتِ (الوضع المحلي)" : (S.names[id] || (id === S.me.id ? "أنتِ" : "عضو في الفريق"));

/* الدور الفعلي — في الوضع المحلي يمكن معاينة الأدوار دون أي صلاحيات حقيقية */
const ROLE_LABEL = { owner: "مالكة المنظومة", admin: "فريق الخطة (تحرير)", interact: "مسؤولة برنامج (مساهمة)", view: "مقوّم/مشرف (قراءة المعتمد)", local: "الوضع المحلي" };
const role = () => S.me.preview === "principal" ? "admin" : (S.me.preview || S.me.level);
const canWrite = () => ["owner", "admin", "interact", "local"].includes(role()) && S.me.canWrite !== false;
const canManage = () => ["owner", "admin", "local"].includes(role());
const isEvaluator = () => role() === "view";
const principalId = () => (S.data.cfg.roles || {}).principalId || null;
const isPrincipal = () => S.mode === "local" ? (S.me.preview ? S.me.preview === "principal" : true) : (principalId() && principalId() === S.me.id);

/* ===== الاعتمادات: كل اعتماد وثيقة صاحبتها (appr/<id>)، ولا يُحتسب إلا اعتماد صاحبة الصلاحية ===== */
const approvals = () => {
  const out = [];
  for (const [uid, doc] of Object.entries(S.data.appr)) for (const it of (doc.items || [])) out.push({ ...it, uid, valid: S.mode === "local" ? true : uid === principalId() });
  return out.sort((a, b) => b.at - a.at);
};
const approvalFor = (kind, ref, v) => approvals().find(a => a.valid && a.kind === kind && String(a.ref) === String(ref) && (v == null || a.v === v));

/* ===== الحالة الفعلية لكل برنامج ===== */
function eff(p) {
  if (isEvaluator()) {
    const pub = S.data.pub["prog-" + p.n];
    if (!pub) return { status: "hidden", kpiPct: null, progress: null, src: "لم يُعتمد بعد", approved: false, live: null, ev: [] };
    return { ...pub, src: "معتمد", approved: true, live: pub, ev: pub.ev || [] };
  }
  const live = S.data.prog[p.n] || null;
  const has = k => live && Object.prototype.hasOwnProperty.call(live, k);
  const ev = S.list("ev").filter(e => +e.pn === p.n);
  const appr = live ? approvalFor("prog", p.n, live.v) : null;
  return {
    status: has("status") ? live.status : p.status0,
    kpiPct: has("kpiPct") ? live.kpiPct : p.kpi0,
    progress: has("progress") ? live.progress : null,
    unit: live?.unit ?? null, target: live?.target ?? null, actual: live?.actual ?? null, defMatch: !!live?.defMatch,
    kpiNote: live?.kpiNote ?? "", procedures: live?.procedures ?? "", impact: live?.impact ?? null,
    src: live ? "سجل المتابعة" : "بيانات أولية", live, v: live?.v || 0, review: live?.review || null,
    approved: !!appr, appr, ev
  };
}
const gapOf = e => (e.defMatch && e.actual != null && e.target != null && e.unit) ? e.actual - e.target : null;

/* ===== المؤشرات المجمّعة ===== */
function metrics(list) {
  const E = list.map(p => [p, eff(p)]);
  const rec = E.filter(([, e]) => e.kpiPct != null);
  const sum = rec.reduce((a, [, e]) => a + e.kpiPct, 0);
  const by = k => E.filter(([, e]) => e.status === k).length;
  const executed = E.filter(([, e]) => EXEC.has(e.status)).length;
  return {
    N: list.length, E, rec: rec.length, avg: rec.length ? sum / rec.length : null, cov: list.length ? rec.length / list.length * 100 : null,
    executed, execPct: list.length ? executed / list.length * 100 : null,
    confirm: by("confirm"), unset: by("unset"), inprog: by("in_progress"), planned: by("planned"), hidden: by("hidden"),
    withEv: E.filter(([, e]) => e.ev.length).length,
    evAccepted: E.filter(([, e]) => e.ev.some(x => x.review === "accepted")).length,
    impact: E.filter(([, e]) => e.impact && e.impact.result).length,
    approved: E.filter(([, e]) => e.approved).length,
    comparable: E.filter(([, e]) => gapOf(e) != null).length
  };
}

/* ===== الأيقونات (خطية، ٢٤×٢٤) ===== */
const IP = {
  plan: "M9 3.5h6v3H9zM7 5H5v15.5h14V5h-2M8.5 11h7M8.5 15h4.5",
  badge: "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM12 8.2l1.2 2.4 2.6.4-1.9 1.8.5 2.6L12 14.2l-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z",
  scale: "M12 4v16M6 20h12M5 8h14M5 8l-2.5 6h5zM19 8l-2.5 6h5zM2.5 14a2.5 2 0 005 0M16.5 14a2.5 2 0 005 0",
  hands: "M3 15l4-1.2 5 2h3a1.5 1.5 0 010 3H10M3 20l4-1h8l5.3-4.2a1.5 1.5 0 00-2-2.2L15 15M13 4.5a2 2 0 013 2.6L13 10l-3-2.9a2 2 0 013-2.6z",
  shield: "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6zM9 12l2 2 4-4",
  alert: "M12 4l9 16H3zM12 10v4.5M12 17.2v.3",
  leaf: "M5 19c0-8 5-14 14-14 0 9-6 14-14 14zM5 19l8.5-8.5",
  gem: "M6.5 4h11L21 9l-9 11L3 9zM3 9h18M9.5 4L12 20l2.5-16",
  pulse: "M3 12h4l2-4.5 3 9 2.2-4.5H21",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z",
  flask: "M9 3h6M10 3v6l-5.5 9.5A1.7 1.7 0 006 21h12a1.7 1.7 0 001.5-2.5L14 9V3M7.2 15h9.6",
  trophy: "M8 4h8v5a4 4 0 01-8 0zM8 6H5a3 3 0 003 4M16 6h3a3 3 0 01-3 4M12 13v4M8 20.5h8M9.5 17h5",
  clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3.2 2",
  compass: "M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5z",
  book: "M3.5 5.5C6 4 9 4 12 6c3-2 6-2 8.5-.5V19c-2.5-1.5-5.5-1.5-8.5.5-3-2-6-2-8.5-.5zM12 6v13.5",
  link: "M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1",
  streams: "M3 7c3-2 6 2 9 0s6 2 9 0M3 12c3-2 6 2 9 0s6 2 9 0M3 17c3-2 6 2 9 0s6 2 9 0",
  cloud: "M7 18.5a4 4 0 01-.6-8A5.5 5.5 0 0117 9a4.7 4.7 0 01.4 9.5zM9.5 14.5l2.5-2.5 2.5 2.5M12 12v5",
  family: "M8 8.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM16 8.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM3.5 20v-4.5a4.5 4.5 0 019 0M11.5 20v-4.5a4.5 4.5 0 019 0",
  mic: "M12 3a3 3 0 00-3 3v5a3 3 0 006 0V6a3 3 0 00-3-3zM6 11a6 6 0 0012 0M12 17v4M9 21h6",
  pen: "M4 20l4-1 11-11-3-3L5 16zM14 7l3 3",
  chat: "M4 5h16v11H9l-5 4zM8 9h8M8 12.5h5",
  sigma: "M18 5H6l6.5 7L6 19h12",
  city: "M3 21h18M5 21V10l5-3v14M10 21V4h6v17M16 21v-9h4v9M12.5 7.5h1M12.5 10.5h1M12.5 13.5h1",
  flag: "M5 21V4M5 4h12l-2.5 4L17 12H5",
  door: "M6 21V3.5h11V21M4 21h16M14 12.5h.01",
  bag: "M5 8h14l-1 12.5H6zM9 8V6.5a3 3 0 016 0V8M9 12.5a3 3 0 006 0",
  heart: "M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0112 7.3a4.2 4.2 0 017.5 2.5C19.5 15.4 12 20 12 20z",
  run: "M14.5 6.5a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6zM9 21l2.5-5.5 3 2.5V21M5.5 12.5l3.5-4h5l2 3.5 3 1M11.5 15.5L10 10",
  coins: "M12 9c3.9 0 7-1.3 7-3s-3.1-3-7-3-7 1.3-7 3 3.1 3 7 3zM5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6",
  idcard: "M3 5.5h18v13H3zM7.5 12.5a2 2 0 100-4 2 2 0 000 4zM5.5 16c.5-1.4 1.6-2 2-2h0c.4 0 1.5.6 2 2M14 10h4.5M14 13.5h3",
  screen: "M3 4h18v12H3zM8 20h8M12 16v4M7.5 13v-2.5M10.5 13V8.5M13.5 13v-3M16.5 13V7.5",
  story: "M5 4h10a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h10M9 8h5",
  growth: "M4 20h16M5.5 16l4.5-4.5 3 3 6-7M15 7.5h4v4",
  palette: "M12 3a9 9 0 000 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 004-4c0-4.4-4-8-9-8zM7.5 11.5h.01M10 7.5h.01M15 7.5h.01",
  palm: "M12 21v-9M12 12c-1.2-4-5-5-8.5-3.8M12 12c1.2-4 5-5 8.5-3.8M12 12c-3-2-3.4-6-1.4-8.5M12 12c3-2 3.4-6 1.4-8.5M8 21h8",
  flag2: "M6 21V3M6 4.5c4-2 6.5 2 12 0v8c-5.5 2-8-2-12 0",
  game: "M7 8h10a4 4 0 014 4v2a3 3 0 01-5.2 2L14 14h-4l-1.8 2A3 3 0 013 14v-2a4 4 0 014-4zM8 10.5v3.5M6.25 12.25h3.5M15.5 11.5h.01M17.5 13.5h.01",
  lamp: "M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z",
  /* واجهة */
  home: "M4 11l8-7 8 7v9.5h-5.5v-6h-5v6H4z", gauge: "M4 18a8 8 0 1116 0M12 18l4-6M6.5 14h.01M17.5 14h.01M12 9.5v.01",
  cycle: "M20 12a8 8 0 01-14.3 4.9M4 12A8 8 0 0118.3 7.1M18.5 3.5v4h-4M5.5 20.5v-4h4",
  atlas: "M12 5.5a2 2 0 100-4 2 2 0 000 4zM5 21a2 2 0 100-4 2 2 0 000 4zM19 21a2 2 0 100-4 2 2 0 000 4zM12 13a2 2 0 100-4 2 2 0 000 4zM12 5.5V9M10.5 12.5L6.2 17.4M13.5 12.5l4.3 4.9",
  wall: "M3.5 3.5h7v9h-7zM13.5 3.5h7v5h-7zM13.5 11.5h7v9h-7zM3.5 15.5h7v5h-7z",
  timeline: "M4 5h9M8 10.5h11M6 16h7M3 20.5h18", lens: "M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21M7.5 12.5l2-2.5 2 1.5 2-3",
  monitor: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 16.5a4.5 4.5 0 100-9 4.5 4.5 0 000 9zM12 12l5.5-5.5",
  finger: "M12 3a9 9 0 00-9 9M21 12a9 9 0 00-4.5-7.8M6.5 20A9 9 0 009 21M12 7a5 5 0 00-5 5c0 3 1 5.5 2.5 7.5M17 12a5 5 0 00-2-4M17 12c0 3-.5 5.5-1.5 8M12 11v2c0 2.5.8 4.5 2 6.5",
  folder: "M3 6.5a1.5 1.5 0 011.5-1.5h5l2 2.5h8a1.5 1.5 0 011.5 1.5V18a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 013 18z",
  people: "M9 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20.5a6.5 6.5 0 0113 0M16 4.2a3.5 3.5 0 010 5.6M18.5 14.5a6.5 6.5 0 013 6",
  route: "M6 20.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM18 8.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM8.5 18H15a3.5 3.5 0 000-7H9a3.5 3.5 0 010-7h6.5",
  calendar: "M4 5.5h16V20H4zM4 10h16M8.5 3v4M15.5 3v4M8 14h3M8 17h6",
  memory: "M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9",
  journal: "M4 4h13v16H6a2 2 0 01-2-2zM17 8h3v10a2 2 0 01-4 0M7.5 8h6M7.5 11.5h6M7.5 15h4",
  play: "M12 21a9 9 0 100-18 9 9 0 000 18zM10 8.5l5.5 3.5-5.5 3.5z", archive: "M3.5 4.5h17v4h-17zM5 8.5V20h14V8.5M10 12.5h4",
  search: "M10.5 17a6.5 6.5 0 100-13 6.5 6.5 0 000 13zM15.5 15.5L21 21", plus: "M12 5v14M5 12h14", upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  download: "M12 4v12M7 11l5 5 5-5M4 16v4h16v-4", print: "M7 9V3.5h10V9M7 17.5H4.5V9h15v8.5H17M7 14h10v6.5H7z", check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18", menu: "M4 7h16M4 12h16M4 17h16", info: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5.5M12 7.5v.01",
  edit: "M4 20l4-1 11-11-3-3L5 16zM14 7l3 3", file: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h6M9 16.5h6", image: "M4 4h16v16H4zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 8.5h.01",
  ext: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6", chev: "M15 6l-6 6 6 6", chevL: "M9 6l6 6-6 6", target: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 16.5a4.5 4.5 0 100-9 4.5 4.5 0 000 9zM12 12.5v-.5",
  seal: "M12 3l2 1.7 2.6-.3.9 2.5 2.3 1.3-.6 2.5 1.3 2.3-1.8 1.9-.1 2.6-2.6.5-1.4 2.2L12 19l-2.6 1.2-1.4-2.2-2.6-.5-.1-2.6L3.5 13l1.3-2.3-.6-2.5 2.3-1.3.9-2.5L10 4.7zM9 12l2 2 4-4"
};
const ic = (k, cls = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="${cls}"><path d="${IP[k] || IP.info}"/></svg>`;

/* ===== أغلفة: أنماط هندسية مولدة بحسب المجال ورقم البرنامج ===== */
function rnd(seed) { let s = seed * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function pattern(p, w = 400, h = 200) {
  const r = rnd(p.n * 7 + 3), kind = { "نواتج التعلم": ["rings", "petals", "orbit"], "البيئة المدرسية": ["grid", "steps", "tiles"], "الإدارة المدرسية": ["arcs", "rays", "frames"], "التعليم والتعلم": ["waves", "dots", "lattice"] }[p.domain] || ["rings"];
  const k = kind[p.n % kind.length]; const c1 = "var(--pearl)", c2 = "var(--silk)", c3 = "var(--paper)"; let g = "";
  const cx = w * (.25 + r() * .5), cy = h * (.3 + r() * .5);
  if (k === "rings") for (let i = 1; i < 9; i++) g += `<circle cx="${cx}" cy="${cy}" r="${i * 22}" fill="none" stroke="${i % 3 ? c1 : c2}" stroke-width="${i % 3 ? 1 : 1.6}"/>`;
  if (k === "petals") for (let i = 0; i < 12; i++) g += `<ellipse cx="${cx}" cy="${cy}" rx="${70 + r() * 30}" ry="18" transform="rotate(${i * 15} ${cx} ${cy})" fill="none" stroke="${i % 2 ? c1 : c2}"/>`;
  if (k === "orbit") { for (let i = 0; i < 5; i++) g += `<ellipse cx="${cx}" cy="${cy}" rx="${60 + i * 34}" ry="${26 + i * 14}" transform="rotate(${-18 + i * 4} ${cx} ${cy})" fill="none" stroke="${c2}" stroke-width=".9"/>`; g += `<circle cx="${cx + 94}" cy="${cy - 30}" r="7" fill="${c2}"/>`; }
  if (k === "grid") { for (let x = 0; x < w; x += 26) g += `<line x1="${x}" y1="0" x2="${x}" y2="${h}" stroke="${c1}"/>`; for (let y = 0; y < h; y += 26) g += `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="${c1}"/>`; g += `<rect x="${Math.round(cx / 26) * 26}" y="${Math.round(cy / 26) * 26 - 26}" width="78" height="52" fill="${c3}" stroke="${c2}"/>`; }
  if (k === "steps") for (let i = 0; i < 8; i++) g += `<rect x="${i * 50}" y="${h - 22 - i * 20}" width="50" height="${22 + i * 20}" fill="${i % 2 ? c1 : "none"}" stroke="${c2}" stroke-width=".8"/>`;
  if (k === "tiles") for (let x = 0; x < w; x += 40) for (let y = 0; y < h; y += 40) { const q = r(); g += q > .72 ? `<path d="M${x} ${y}h40v40" fill="none" stroke="${c2}"/>` : q > .45 ? `<circle cx="${x + 20}" cy="${y + 20}" r="14" fill="none" stroke="${c1}"/>` : ""; }
  if (k === "arcs") for (let i = 0; i < 9; i++) g += `<path d="M${-20} ${h + 10} A ${80 + i * 34} ${80 + i * 34} 0 0 1 ${60 + i * 68} ${h + 10}" fill="none" stroke="${i % 2 ? c1 : c2}"/>`;
  if (k === "rays") for (let i = 0; i < 22; i++) { const a = Math.PI * (i / 21); g += `<line x1="${w * .8}" y1="${h}" x2="${w * .8 - Math.cos(a) * 420}" y2="${h - Math.sin(a) * 420}" stroke="${i % 3 ? c1 : c2}"/>`; }
  if (k === "frames") for (let i = 0; i < 7; i++) g += `<rect x="${cx - 30 - i * 26}" y="${cy - 20 - i * 16}" width="${60 + i * 52}" height="${40 + i * 32}" rx="${10 + i * 4}" fill="none" stroke="${i % 2 ? c1 : c2}"/>`;
  if (k === "waves") for (let i = 0; i < 9; i++) { const y = 18 + i * 22; g += `<path d="M0 ${y} C ${w * .25} ${y - 26}, ${w * .5} ${y + 26}, ${w * .75} ${y} S ${w} ${y - 20}, ${w + 40} ${y}" fill="none" stroke="${i % 2 ? c1 : c2}"/>`; }
  if (k === "dots") for (let x = 12; x < w; x += 22) for (let y = 12; y < h; y += 22) { const d = Math.hypot(x - cx, y - cy); g += `<circle cx="${x}" cy="${y}" r="${Math.max(1, 5 - d / 40)}" fill="${c2}"/>`; }
  if (k === "lattice") for (let i = -10; i < 20; i++) g += `<line x1="${i * 30}" y1="0" x2="${i * 30 + h}" y2="${h}" stroke="${c1}"/><line x1="${i * 30 + h}" y1="0" x2="${i * 30}" y2="${h}" stroke="${c1}"/>`;
  return `<svg class="pat" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${g}</svg>`;
}
