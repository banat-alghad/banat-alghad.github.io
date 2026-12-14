/* بوابة ملفات الإنجاز المهني — shared behaviour for all three pages */
document.documentElement.classList.add('js');
window.BG = (() => {
  const $ = id => document.getElementById(id);
  const AR = x => String(x).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  /* Arabic search: ignore tashkeel/tatweel and the usual spelling variants of hamza, ta marbuta, alif maqsura */
  const norm = s => String(s).toLowerCase().replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const collator = new Intl.Collator('ar', {sensitivity: 'base'});
  const alpha = list => [...list].sort((a, b) => collator.compare(norm(a.name), norm(b.name)));
  /* Arabic counted nouns */
  const teachersWord = n => n === 1 ? 'معلمة' : n === 2 ? 'معلمتان' : (n % 100 >= 3 && n % 100 <= 10) ? 'معلمات' : 'معلمة';
  const specsWord = n => n === 1 ? 'تخصص' : n === 2 ? 'تخصصان' : (n % 100 >= 3 && n % 100 <= 10) ? 'تخصصات' : 'تخصصًا';

  /* line emblems (24px; .a = accent stroke) */
  const EMBLEMS = {
    'اللغة الإنجليزية': '<path d="M3.5 18 7.5 6.5h1.2L12.7 18"/><path d="M5 14.2h6.2"/><path class="a" d="M14.5 10.6c.7-.8 1.7-1.1 2.7-1 1.4.2 2.3 1.1 2.3 2.6V18m0-3.6c-.6-.6-1.6-.9-2.6-.9-1.5 0-2.6.8-2.6 2.1s1 2.1 2.4 2.1c1.2 0 2.2-.6 2.8-1.5"/>',
    'الرياضيات': '<path d="M5 7.5h5M7.5 5v5"/><path d="M14 7.5h5"/><path class="a" d="m5.5 14.5 4 4m0-4-4 4"/><path class="a" d="M14 15h5M14 18h5"/><path d="M12 3.5v17M3.5 12h17" opacity=".35"/>',
    'اللغة العربية': '<path d="M19.5 3.5C13 4.5 8.6 9 7 16.5L6 20.5"/><path d="M19.5 3.5c-.4 5.4-3.6 9.6-10.2 11"/><path class="a" d="M10.5 9.8 14 13M3.5 20.5h8"/>',
    'العلوم': '<path d="M9.5 3.5h5M10.5 3.5v5.6L5.2 18.2a1.6 1.6 0 0 0 1.4 2.3h10.8a1.6 1.6 0 0 0 1.4-2.3L13.5 9.1V3.5"/><path class="a" d="M7.6 14.5h8.8"/><circle class="a" cx="10.5" cy="17.4" r=".6"/><circle class="a" cx="13.6" cy="16.8" r=".6"/>',
    'الدراسات الإسلامية': '<path d="M14.5 4a8.3 8.3 0 1 0 5.2 13.6A6.8 6.8 0 0 1 14.5 4z"/><path class="a" d="m17.2 7.2.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z"/>',
    'المهارات الحياتية': '<path d="M12 15V9.5"/><path class="a" d="M12 9.5C12 6.8 10 5 7 5c0 2.8 2 4.5 5 4.5zM12 11.3c0-2.5 1.9-4.2 4.6-4.2 0 2.5-1.9 4.2-4.6 4.2z"/><path d="M3.5 14.5 7 17.8h10l3.5-3.3"/><path d="M6.2 20.5h11.6"/>',
    'التربية البدنية': '<circle cx="13.5" cy="12" r="6.5"/><path d="M13.5 5.5c-2 2-2 11 0 13M13.5 5.5c2 2 2 11 0 13M7 12h13"/><path class="a" d="M2.5 8.5h3M1.8 12h3M2.5 15.5h3"/>',
    'التربية الفنية': '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.2-1-1.6-1-2.6 0-.9.7-1.6 1.7-1.6h2.2a3.8 3.8 0 0 0 3.8-3.8C20.5 6.9 16.7 3.5 12 3.5z"/><circle class="a" cx="7.8" cy="11" r="1.2"/><circle class="a" cx="10.8" cy="7.4" r="1.2"/><circle class="a" cx="15.2" cy="8" r="1.2"/>',
    'صعوبات التعلم': '<path d="M3.5 19.5h4v-4h4v-4h4v-4h5"/><path class="a" d="M5 12.5 11 6.5M11 6.5H7.4M11 6.5v3.6"/>',
    'المهارات الرقمية': '<rect x="3.5" y="4.5" width="17" height="11.5" rx="2"/><path d="M9 20.5h6M12 16v4.5"/><path class="a" d="m10 8-2.2 2.2L10 12.5M14 8l2.2 2.2-2.2 2.3"/>',
    /* kindergarten: no subjects, one portfolio emblem */
    'ملف الإنجاز': '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/><path class="a" d="m9 13.4 2.1 2.1 4-4.2"/>'
  };
  const DOC = '<path d="M7 3.5h7l4.5 4.5v12.5H7z"/><path class="a" d="M14 3.5V8h4.5M9.8 12.5h5.4M9.8 15.8h3.8"/>';
  const em = k => EMBLEMS[k] || DOC;
  const icon = (k, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${em(k)}</svg>`;
  const EXT = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:2"><path d="M16 16 8 8M8 15.5V8h7.5"/></svg>';

  /* the seal: concentric rings generated from the name (ticks, dash, arcs, speed, direction, orbit) */
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const P = (r, a) => [(60 + r * Math.cos(a)).toFixed(2), (60 + r * Math.sin(a)).toFixed(2)];
  function seal(name, emblemKey) {
    const h = hash(name);
    const ticks = [36, 48, 60, 72][h % 4], every = [3, 4, 6][(h >>> 3) % 3];
    const dash = ['1 3.4', '4 3', '8 4', '2 6'][(h >>> 6) % 4], arcLen = 40 + (h >>> 9) % 45, arcGap = 12 + (h >>> 14) % 20;
    const g = (h >>> 18) % 360, sp = [38, 46, 54, 62][(h >>> 25) % 4], dir = (h >>> 28) & 1 ? 1 : -1;
    let tk = '';
    for (let i = 0; i < ticks; i++) { const a = i * 2 * Math.PI / ticks, long = i % every === 0; const [x1, y1] = P(long ? 49 : 51.5, a), [x2, y2] = P(54, a); tk += `M${x1} ${y1}L${x2} ${y2}`; }
    const C = 2 * Math.PI * 38, rest = Math.max(4, 100 - arcLen - 2 * arcGap) / 100;
    return `<svg class="seal" viewBox="0 0 120 120" aria-hidden="true" style="--sp:${sp}s;--dir:${dir};--g:${g}deg">
      <circle class="s0" cx="60" cy="60" r="58"/>
      <g class="r1"><path class="s1" d="${tk}"/></g>
      <g class="r2"><circle class="s2" cx="60" cy="60" r="44" stroke-dasharray="${dash}"/></g>
      <circle class="s3" cx="60" cy="60" r="38"/>
      <g class="r3"><circle class="s4" cx="60" cy="60" r="38" stroke-dasharray="${(C * arcLen / 100).toFixed(1)} ${(C * arcGap / 100).toFixed(1)} ${(C * rest).toFixed(1)} ${(C * arcGap / 100).toFixed(1)}"/></g>
      <circle class="s5" cx="60" cy="60" r="29"/><circle class="s6" cx="60" cy="60" r="21"/>
      <g class="orb"><circle class="s7" cx="118" cy="60" r="4"/></g>
      <svg class="s-ic" x="47" y="47" width="26" height="26" viewBox="0 0 24 24">${em(emblemKey)}</svg>
    </svg>`;
  }

  /* a teacher's folder. tab = subject (primary) or «ملف الإنجاز» (kindergarten) */
  function folder(t, i, opt = {}) {
    const tabLabel = opt.tab || t.spec, emblemKey = opt.emblem || t.spec;
    return `<li style="--i:${i}"><article class="folder">
      <span class="tab">${icon(emblemKey)}${esc(tabLabel)}</span>
      <span class="paper" aria-hidden="true"></span>
      <div class="body">${seal(t.name, emblemKey)}
        <h3>${esc(t.name)}</h3>
        ${t.spec ? `<span class="sr">${esc(t.spec)}</span>` : ''}
        <div class="act">${t.url
          ? `<a class="open" href="${esc(t.url)}" target="_blank" rel="noopener noreferrer" aria-label="استعراض ملف إنجاز ${esc(t.name)} (يفتح في علامة تبويب جديدة)">استعراض ملف الإنجاز${EXT}</a>`
          : `<span class="soon" aria-disabled="true">قريبًا</span>`}</div>
      </div></article></li>`;
  }

  /* counting up when a number scrolls into view: data-to, optional data-from, data-suffix */
  function countUp(el) {
    const to = +el.dataset.to, from = +(el.dataset.from || 0), suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = AR(to) + suf; return; }
    const dur = 1300 + Math.min(900, Math.abs(to - from) * 6), t0 = performance.now();
    const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = AR(Math.round(from + (to - from) * e)) + suf; if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function observeReveal(root = document) {
    const io = new IntersectionObserver((es, o) => es.forEach(e => { if (!e.isIntersecting) return; e.target.classList.add('in'); if (e.target.matches('[data-to]')) countUp(e.target); o.unobserve(e.target); }), {threshold: .18, rootMargin: '0px 0px -6% 0px'});
    root.querySelectorAll('.rv,[data-to]').forEach(el => { if (el.matches('[data-to]')) el.textContent = AR(el.dataset.from || 0) + (el.dataset.suffix || ''); io.observe(el); });
  }

  /* chrome: sticky bar, progress line, back-to-top, smooth in-page links, soft page transitions */
  function chrome() {
    const bar = $('bar'), prog = $('prog'), top = $('totop');
    const upd = () => { const h = document.documentElement, y = h.scrollTop; if (prog) prog.style.width = (y / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + '%'; bar && bar.classList.toggle('scrolled', y > 6); top && top.classList.toggle('on', y > innerHeight * .8); };
    addEventListener('scroll', upd, {passive: true}); upd();
    top && (top.onclick = () => scrollTo({top: 0, behavior: reduce ? 'auto' : 'smooth'}));
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      const href = a.getAttribute('href');
      if (href.startsWith('#')) { const t = document.getElementById(href.slice(1)); if (t) { e.preventDefault(); t.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); } return; }
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const delay = reduce ? 0 : +(a.dataset.delay || 0), vt = 'onpagereveal' in window; /* browsers with cross-page view transitions cross-fade on their own */
      if (reduce || (vt && !delay)) return;
      e.preventDefault();
      setTimeout(() => { if (vt) { location.href = a.href; return; } document.body.classList.add('leaving'); setTimeout(() => location.href = a.href, 200); }, delay);
    });
    addEventListener('pageshow', e => { if (e.persisted) document.body.classList.remove('leaving'); });
    observeReveal();
  }

  return {$, AR, esc, norm, reduce, alpha, teachersWord, specsWord, icon, em, hash, seal, folder, countUp, observeReveal, chrome, EXT};
})();
