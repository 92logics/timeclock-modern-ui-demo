/* ===== Vision 2050 layer: particles, HUD, KPI dials, sparklines, robot assistant ===== */
(function(){
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DEMO = document.body.dataset.demo || '';
  const accent = getComputedStyle(document.body).getPropertyValue('--accent').trim() || '#22d3ee';

  /* ---- particle network ---- */
  const curAccent = () => getComputedStyle(document.body).getPropertyValue('--accent').trim() || accent;
  function particles(){
    const c = document.getElementById('fx'); if (!c || !c.getContext) return;
    const ctx = c.getContext('2d'); let w, h, pts = [], raf = null;
    function size(){ const dpr = Math.min(window.devicePixelRatio || 1, 2); w = innerWidth; h = innerHeight; c.width = w*dpr; c.height = h*dpr; c.style.width = w+'px'; c.style.height = h+'px'; ctx.setTransform(dpr,0,0,dpr,0,0);
      const n = Math.min(70, Math.round(w*h/26000)); pts = Array.from({length:n}, () => ({x:Math.random()*w, y:Math.random()*h, vx:(Math.random()-.5)*.25, vy:(Math.random()-.5)*.25})); }
    function frame(){
      ctx.clearRect(0,0,w,h);
      for (const p of pts){ p.x += p.vx; p.y += p.vy; if (p.x<0||p.x>w) p.vx*=-1; if (p.y<0||p.y>h) p.vy*=-1; }
      for (let i=0;i<pts.length;i++) for (let j=i+1;j<pts.length;j++){ const dx=pts[i].x-pts[j].x, dy=pts[i].y-pts[j].y, d=Math.hypot(dx,dy); if (d<130){ ctx.globalAlpha = (1-d/130)*.35; ctx.strokeStyle = curAccent(); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(pts[i].x,pts[i].y); ctx.lineTo(pts[j].x,pts[j].y); ctx.stroke(); } }
      ctx.globalAlpha = .8; ctx.fillStyle = curAccent(); for (const p of pts){ ctx.beginPath(); ctx.arc(p.x,p.y,1.4,0,Math.PI*2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    size(); frame();
    let t; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (raf) cancelAnimationFrame(raf); size(); frame(); }, 150); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = null; } else if (!document.hidden && !reduce && !raf) frame(); });
  }

  /* ---- HUD hero: move page head into a HUD frame ---- */
  const HUD = {
    'timeclock-modern-ui-demo': ['Module <b>TIME·01</b>', 'Mode <b>Live punches</b>', 'AI <b>Anomaly scan</b>'],
    'courier-client-portal-demo': ['Module <b>DISPATCH·02</b>', 'Mode <b>Live tracking</b>', 'AI <b>ETA summary</b>'],
    'document-review-modern-ui-demo': ['Module <b>REVIEW·03</b>', 'Mode <b>Proof v3</b>', 'AI <b>Feedback digest</b>'],
    'client-progress-portal-demo': ['Module <b>CASE·04</b>', 'Mode <b>Goals & notes</b>', 'AI <b>Note drafting</b>'],
    'safety-incident-portal-demo': ['Module <b>EHS·05</b>', 'Mode <b>Mobile report</b>', 'AI <b>Categorisation</b>'],
    'course-evaluation-survey-demo': ['Module <b>SURVEY·06</b>', 'Mode <b>Mobile first</b>', 'AI <b>Theme mining</b>'],
    'invoicing-web-companion-demo': ['Module <b>FINANCE·07</b>', 'Mode <b>Web companion</b>', 'AI <b>Reminders</b>'],
    'distributor-ordering-portal-demo': ['Module <b>B2B·08</b>', 'Mode <b>Self-service</b>', 'AI <b>Suggestions</b>'],
  };
  function hud(){
    const head = document.querySelector('main > .page-head'); if (!head) return;
    const box = document.createElement('div'); box.className = 'wrap';
    const h = document.createElement('div'); h.className = 'hud';
    const clock = new Date().toLocaleTimeString('en-GB', {hour:'2-digit', minute:'2-digit'});
    h.innerHTML = '<div class="hud-scan" aria-hidden="true"></div><div class="hud-top"><span>92 Logics · Vision 2050 interface concept</span><span class="live">System online</span><span class="hud-clock" aria-hidden="true">' + clock + '</span></div>';
    head.parentNode.insertBefore(box, head); box.appendChild(h); h.appendChild(head);
    const m = document.createElement('div'); m.className = 'hud-metrics'; m.setAttribute('aria-hidden', 'true');
    m.innerHTML = (HUD[DEMO] || []).map(s => '<span>' + s + '</span>').join('');
    h.appendChild(m);
  }

  /* ---- KPI dials ---- */
  let gid = 0;
  function dialFor(stat){
    if (stat.querySelector('.dial')) return;
    const n = stat.querySelector('.n'); if (!n) return;
    const txt = n.textContent.trim(); let pct = null;
    const pm = txt.match(/^(\d+(?:\.\d+)?)%$/); const money = txt.match(/^\$([\d,]+(?:\.\d+)?)$/); const int = txt.match(/^\d+$/); const dec = txt.match(/^\d+\.\d+$/);
    if (pm) pct = Math.min(100, parseFloat(pm[1]));
    else if (money) pct = null;
    else if (int) pct = null;
    const count = int && pct == null;
    if (dec) pct = Math.min(100, parseFloat(txt) / 5 * 100);
    const status = pct == null && !money && !count;
    // money: show the formatted amount inside the ring (compact for large sums, e.g. $48.2k)
    let moneyTxt = '';
    if (money) { const v = parseFloat(money[1].replace(/,/g, '')); moneyTxt = v >= 10000 ? '$' + (v / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : txt; }
    const good = /up to date|paid|ok/i.test(txt);
    const d = document.createElement('div'); d.className = 'dial'; d.setAttribute('aria-hidden', 'true');
    const id = 'dialGrad';
    d.innerHTML = '<svg viewBox="0 0 120 120"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + accent + '"/><stop offset="1" stop-color="#a78bfa"/></linearGradient></defs>' +
      '<circle class="ticks" cx="60" cy="60" r="52" pathLength="100" stroke-dasharray="0.5 3.66"/>' +
      '<circle class="trk" cx="60" cy="60" r="42" pathLength="100"/>' +
      (pct != null ? '<circle class="val" cx="60" cy="60" r="42" pathLength="100"/>' : status ? '<circle class="val" cx="60" cy="60" r="42" pathLength="100" stroke-dasharray="' + (good ? '75' : '40') + ' 100"' + (good ? ' style="stroke:#5ee6a0"' : ' style="stroke:#ffd166"') + '/>' : '<circle class="val spin" cx="60" cy="60" r="42" pathLength="100" stroke-dasharray="18 82"/>') + '</svg>' +
      '<span class="in">' + (pct != null ? Math.round(pct) + '%' : count ? esc(txt) : money ? esc(moneyTxt) : status ? (good ? '✓' : '!') : 'LIVE') + '</span>';
    stat.insertBefore(d, stat.firstChild); stat.classList.add('dialed'); if (status) stat.classList.add('status-dial');
    // count and money dials: the value sits inside the ring, so only the label stays below (kept for screen readers)
    if (count) stat.classList.add('count-dial'); if (money) { stat.classList.add('money-dial'); if (moneyTxt.length > 6) d.classList.add('long'); }
    if (pct != null){ const v = d.querySelector('.val'); requestAnimationFrame(() => requestAnimationFrame(() => { v.style.strokeDasharray = (pct*0.75).toFixed(1) + ' 100'; })); if (reduce) v.style.strokeDasharray = (pct*0.75).toFixed(1) + ' 100'; }
  }
  function dials(){ document.querySelectorAll('.stat').forEach(dialFor); }

  /* ---- sparklines for KPI cards ---- */
  const SPARK = {
    'course-evaluation-survey-demo': [[3.6,3.9,3.7,4.0,4.1,3.9,4.2],[3.8,4.0,3.9,4.1,4.0,4.2,4.1],[70,74,72,78,80,79,83],[8,9,11,10,12,11,13]],
    'invoicing-web-companion-demo': [[7900,8600,7500,9200,8100,5300],[600,800,700,900,975],[900,1200,1500,1700,2050],[1,0,2,1,3,2]],
  };
  function spark(data){
    const W = 160, H = 44, mn = Math.min(...data), mx = Math.max(...data), r = (mx - mn) || 1;
    const pts = data.map((v,i) => [i*(W/(data.length-1)), H - 4 - (v-mn)/r*(H-10)]);
    const ln = pts.map((p,i) => (i?'L':'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    return '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="ar" d="' + ln + ' L' + W + ' ' + H + ' L0 ' + H + ' Z"/><path class="ln" d="' + ln + '"/></svg>';
  }
  function sparks(){
    const sets = SPARK[DEMO]; if (!sets) return;
    document.querySelectorAll('.g4 > .card.stat').forEach((c,i) => { if (sets[i] && !c.querySelector('.spark')) c.insertAdjacentHTML('beforeend', spark(sets[i])); });
  }

  /* ---- robot assistant ---- */
  const AI_OUT = {
    'timeclock-modern-ui-demo': ['#aiOut'],
    'courier-client-portal-demo': ['#aiEta', '#bookMsg'],
    'document-review-modern-ui-demo': ['#sumOut'],
    'client-progress-portal-demo': ['#draftOut'],
    'safety-incident-portal-demo': ['#catOut'],
    'course-evaluation-survey-demo': ['#themeOut'],
    'invoicing-web-companion-demo': ['#remOut'],
    'distributor-ordering-portal-demo': ['#sugg'],
  };
  const GREET = {
    'timeclock-modern-ui-demo': 'Hi, I\'m the 92 Logics assistant. Open "AI check" and run it, and I\'ll summarise any missed clock-outs or unusual entries here.',
    'courier-client-portal-demo': 'Hi, I\'m the 92 Logics assistant. Pick a job under "Live status & tracking" and I\'ll relay its ETA and notes summary here.',
    'document-review-modern-ui-demo': 'Hi, I\'m the 92 Logics assistant. Click "Summarise feedback" and I\'ll present the grouped comments and open items here.',
    'client-progress-portal-demo': 'Hi, I\'m the 92 Logics assistant. Click "Draft progress note" and I\'ll show the draft summary here for staff to review.',
    'safety-incident-portal-demo': 'Hi, I\'m the 92 Logics assistant. Describe an incident and click "AI: suggest category", and I\'ll show the suggested category here.',
    'course-evaluation-survey-demo': 'Hi, I\'m the 92 Logics assistant. Open "Results dashboard" and click "Find themes", and I\'ll present the comment themes here.',
    'invoicing-web-companion-demo': 'Hi, I\'m the 92 Logics assistant. Open "Invoices" and click "Draft reminders", and I\'ll summarise the reminder drafts here.',
    'distributor-ordering-portal-demo': 'Hi, I\'m the 92 Logics assistant. Open "Quote cart" and I\'ll present product suggestions for the cart here.',
  };
  let botMsg, botCard, typeT, lastText = '';
  function robot(){
    const wrap = document.createElement('div'); wrap.className = 'bot';
    wrap.innerHTML = '<div class="bot-card" id="botCard" role="region" aria-label="AI assistant messages" hidden>' +
      '<div class="bot-head"><span class="bot-name">AI assistant · simulated</span><button type="button" class="bot-close" id="botClose" aria-label="Close assistant message">✕</button></div>' +
      '<div class="bot-msg" id="botMsg"></div><p class="bot-foot">Rule-based demo output. Example data only.</p></div>' +
      '<button type="button" class="bot-avatar" id="botBtn" aria-expanded="false" aria-controls="botCard" aria-label="Open AI assistant">' +
      '<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><circle class="ring" cx="32" cy="32" r="30"/>' +
      '<line x1="32" y1="8" x2="32" y2="14" stroke="' + accent + '" stroke-width="2"/><circle cx="32" cy="7" r="2.5" fill="' + accent + '"/>' +
      '<rect x="13" y="14" width="38" height="28" rx="10" fill="#0d1430" stroke="' + accent + '" stroke-width="1.6"/>' +
      '<rect x="18" y="19" width="28" height="17" rx="6" fill="#050814"/>' +
      '<circle class="eye" cx="26" cy="27.5" r="3" fill="' + accent + '"/><circle class="eye" cx="38" cy="27.5" r="3" fill="' + accent + '"/>' +
      '<rect x="9" y="23" width="4" height="10" rx="2" fill="' + accent + '" opacity=".8"/><rect x="51" y="23" width="4" height="10" rx="2" fill="' + accent + '" opacity=".8"/>' +
      '<path d="M20 44 h24 a6 6 0 0 1 6 6 v4 H14 v-4 a6 6 0 0 1 6-6z" fill="#0d1430" stroke="' + accent + '" stroke-width="1.6"/>' +
      '<circle class="core" cx="32" cy="49" r="3.6" fill="#f472d0"/></svg></button>';
    document.body.appendChild(wrap);
    botMsg = wrap.querySelector('#botMsg'); botCard = wrap.querySelector('#botCard');
    const btn = wrap.querySelector('#botBtn');
    const setOpen = (o) => {
      botCard.hidden = !o; btn.setAttribute('aria-expanded', o ? 'true' : 'false'); btn.setAttribute('aria-label', o ? 'Close AI assistant' : 'Open AI assistant');
      // docked layout: desktop side panel pushes content left, mobile bottom sheet adds padding below, so the card never covers content
      wrap.classList.toggle('open', o); document.body.classList.toggle('bot-open', o);
      if (o) requestAnimationFrame(measure);
    };
    const measure = () => { document.documentElement.style.setProperty('--bot-sheet-h', wrap.classList.contains('open') ? Math.ceil(wrap.getBoundingClientRect().height) + 'px' : '0px'); };
    if (window.ResizeObserver) new ResizeObserver(measure).observe(wrap);
    addEventListener('resize', measure);
    btn.addEventListener('click', () => { const o = botCard.hidden; setOpen(o); if (o && !botMsg.textContent) type(GREET[DEMO] || 'Hi, I\'m the 92 Logics assistant.'); });
    wrap.querySelector('#botClose').addEventListener('click', () => { setOpen(false); btn.focus(); });
    wrap.addEventListener('keydown', e => { if (e.key === 'Escape' && !botCard.hidden) { setOpen(false); btn.focus(); } });
    wrap._open = setOpen;
    // observe AI outputs
    const sels = AI_OUT[DEMO] || [];
    const read = () => {
      for (const s of sels){ const el = document.querySelector(s); if (!el) continue;
        let t = '';
        if (s === '#draftOut' || s === '#remOut') { t = Array.from(el.querySelectorAll('textarea')).map(x => x.value).join('\n\n'); }
        if (!t) t = textOf(el);
        if (t && t !== lastText && !/Checking/.test(t)) { lastText = t; setOpen(true); type(t); return; }
      }
    };
    const mo = new MutationObserver(() => { clearTimeout(read._t); read._t = setTimeout(read, 250); });
    sels.forEach(s => { const el = document.querySelector(s); if (el) mo.observe(el, {childList:true, subtree:true, characterData:true}); });
    // initial content (e.g. courier ETA summary, distributor suggestions)
    setTimeout(() => { for (const s of sels){ const el = document.querySelector(s); if (el && textOf(el)) { lastText = textOf(el); } } }, 300);
    // courier: update when a different job is picked
    if (DEMO === 'courier-client-portal-demo') document.addEventListener('click', e => { if (e.target.closest('[data-job]')) setTimeout(() => { const t = textOf(document.querySelector('#aiEta')); if (t && t !== lastText) { lastText = t; setOpen(true); type(t); } }, 50); });
  }
  function textOf(el){
    if (!el) return '';
    const clone = el.cloneNode(true);
    clone.querySelectorAll('textarea').forEach(t => { const s = document.createElement('span'); s.textContent = t.value; t.replaceWith(s); });
    clone.querySelectorAll('li').forEach(li => li.append('\n'));
    clone.querySelectorAll('p,div.thread,br').forEach(p => p.append('\n'));
    return clone.textContent.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  }
  function type(text){
    clearInterval(typeT);
    text = text.length > 700 ? text.slice(0, 700) + '…' : text;
    if (reduce) { botMsg.textContent = text; return; }
    let i = 0; botMsg.textContent = '';
    const cur = document.createElement('span'); cur.className = 'cursor'; cur.textContent = '|'; cur.setAttribute('aria-hidden', 'true');
    const span = document.createElement('span'); botMsg.append(span, cur);
    const step = Math.max(1, Math.round(text.length / 160));
    typeT = setInterval(() => { i += step; span.textContent = text.slice(0, i); botMsg.scrollTop = botMsg.scrollHeight; if (i >= text.length) { clearInterval(typeT); cur.remove(); } }, 18);
  }

  /* ---- active pin styling without inline colours ---- */
  function pins(){
    if (DEMO !== 'document-review-modern-ui-demo') return;
    const fix = () => document.querySelectorAll('.pin').forEach(p => { if (p.style.background) { p.classList.add('active'); p.style.background = ''; } });
    new MutationObserver(fix).observe(document.getElementById('proof'), {childList:true});
    fix();
  }


  /* ---- theme switcher: 2050 Neon / Executive Light / Nordic Minimal / Warm Pro ---- */
  const THEMES = [['neon', '2050 Neon'], ['light', 'Executive Light'], ['nordic', 'Nordic Minimal'], ['warm', 'Warm Pro']];
  const THEME_DEFAULT = {
    'timeclock-modern-ui-demo': 'neon', 'courier-client-portal-demo': 'light', 'document-review-modern-ui-demo': 'nordic',
    'client-progress-portal-demo': 'light', 'safety-incident-portal-demo': 'nordic', 'course-evaluation-survey-demo': 'light',
    'invoicing-web-companion-demo': 'warm', 'distributor-ordering-portal-demo': 'neon',
  };
  const THEME_KEY = '92logics-demo-theme';
  const validTheme = t => THEMES.some(x => x[0] === t);
  function currentTheme(){
    let q = null; try { q = new URLSearchParams(location.search).get('theme'); } catch (e) {}
    if (validTheme(q)) return q;
    let sv = null; try { sv = localStorage.getItem(THEME_KEY); } catch (e) {}
    if (validTheme(sv)) return sv;
    return THEME_DEFAULT[DEMO] || 'neon';
  }
  function applyTheme(t, save){
    document.documentElement.setAttribute('data-theme', t);
    if (save) { try { localStorage.setItem(THEME_KEY, t); } catch (e) {} }
    document.querySelectorAll('.theme-switch [data-theme]').forEach(b => { b.setAttribute('aria-checked', b.dataset.theme === t ? 'true' : 'false'); b.tabIndex = b.dataset.theme === t ? 0 : -1; });
    const a = getComputedStyle(document.body).getPropertyValue('--accent').trim();
    if (!a) return;
    document.querySelectorAll('.bot-avatar svg [stroke]').forEach(el => { if (el.getAttribute('stroke') !== 'none') el.setAttribute('stroke', a); });
    document.querySelectorAll('.bot-avatar svg circle[fill]:not(.core)').forEach(el => el.setAttribute('fill', a));
    document.querySelectorAll('.bot-avatar svg rect[fill]').forEach(el => { const f = el.getAttribute('fill'); if (f !== '#0d1430' && f !== '#050814') el.setAttribute('fill', a); });
    document.querySelectorAll('.dial linearGradient stop:first-child').forEach(el => el.setAttribute('stop-color', a));
  }
  function themeSwitch(){
    const bar = document.querySelector('.top-in'); if (!bar) return;
    const g = document.createElement('div'); g.className = 'theme-switch'; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', 'Colour theme');
    g.innerHTML = '<span class="ts-label" aria-hidden="true">Theme</span>' + THEMES.map(([id, name]) => '<button type="button" role="radio" data-theme="' + id + '" aria-checked="false" aria-label="' + name + '" title="' + name + '"><span class="sw sw-' + id + '" aria-hidden="true"></span></button>').join('');
    bar.appendChild(g);
    const btns = Array.from(g.querySelectorAll('button'));
    btns.forEach((b, i) => {
      b.addEventListener('click', () => applyTheme(b.dataset.theme, true));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return; e.preventDefault(); const n = btns[(i + d + btns.length) % btns.length]; n.focus(); applyTheme(n.dataset.theme, true);
      });
    });
    applyTheme(currentTheme(), false);
  }
  applyTheme(currentTheme(), false);


  /* ---- scrollable table regions: keyboard focusable (WCAG 2.1.1) ---- */
  function scrollRegions(){
    document.querySelectorAll('.table-wrap').forEach(w => {
      if (w.scrollWidth > w.clientWidth + 1) {
        if (!w.hasAttribute('tabindex')) { w.setAttribute('tabindex', '0'); w.dataset.scrollTab = '1'; }
        if (!w.hasAttribute('role') && !w.hasAttribute('aria-label') && !w.hasAttribute('aria-labelledby')) {
          const t = w.querySelector('table'); const cap = t && (t.querySelector('caption')?.textContent.trim() || t.getAttribute('aria-label'));
          w.setAttribute('role', 'region'); w.setAttribute('aria-label', cap || 'Table'); w.dataset.scrollRole = '1';
        }
      } else if (w.dataset.scrollTab) {
        w.removeAttribute('tabindex'); delete w.dataset.scrollTab;
        if (w.dataset.scrollRole) { w.removeAttribute('role'); w.removeAttribute('aria-label'); delete w.dataset.scrollRole; }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    scrollRegions(); let srt; addEventListener('resize', () => { clearTimeout(srt); srt = setTimeout(scrollRegions, 150); }); document.addEventListener('click', () => setTimeout(scrollRegions, 50));
    themeSwitch();
    // the tab code writes the panel id into the URL hash, which makes the browser jump past the hero; stay at the top on first load
    if (!performance.getEntriesByType || performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') { window.scrollTo(0, 0); requestAnimationFrame(() => window.scrollTo(0, 0)); }
    hud(); particles();
    setTimeout(() => { dials(); sparks(); }, 0);
    robot(); pins();
    // re-apply dials when stats are re-rendered (client progress)
    const stats = document.querySelector('#clStats');
    if (stats) new MutationObserver(() => dials()).observe(stats, {childList:true});
    const kpis = document.querySelector('#kpis');
    if (kpis) new MutationObserver(() => { dials(); sparks(); }).observe(kpis, {childList:true});
  });
})();
