
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let toastT;
function toast(msg){ let t = $('#toast'); if(!t){ t = document.createElement('div'); t.id='toast'; t.className='toast'; t.setAttribute('role','status'); document.body.appendChild(t);} t.textContent = msg; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>{t.hidden=true;}, 3500); }
function initTabs(){
  const tabs = $$('[role=tab]');
  function show(tab, focus){
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
    if (focus) tab.focus();
    if (history.replaceState) history.replaceState(null, '', '#' + tab.getAttribute('aria-controls'));
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); show(tabs[j], true); }
    });
  });
  const h = location.hash.slice(1);
  const start = tabs.find(t => t.getAttribute('aria-controls') === h) || tabs[0];
  if (start) show(start);
}
document.addEventListener('DOMContentLoaded', initTabs);


const EMP = ['A. Morgan (Warehouse)', 'J. Patel (Front desk)', 'S. Nguyen (Kitchen)', 'L. Garcia (Delivery)'];
const punches = [
  {e: EMP[0], in: '07:58', out: '16:32'},
  {e: EMP[1], in: '08:45', out: '17:05'},
  {e: EMP[2], in: '06:30', out: ''},
];
const ts = [
  {e: EMP[0], d: 'Mon 14 Dec', in: '07:58', out: '16:32', st: 'pending'},
  {e: EMP[0], d: 'Tue 15 Dec', in: '08:01', out: '16:20', st: 'approved'},
  {e: EMP[1], d: 'Mon 14 Dec', in: '08:45', out: '', st: 'pending'},
  {e: EMP[1], d: 'Tue 15 Dec', in: '08:40', out: '17:10', st: 'pending'},
  {e: EMP[2], d: 'Wed 16 Dec', in: '06:30', out: '19:15', st: 'pending'},
  {e: EMP[2], d: 'Thu 17 Dec', in: '06:35', out: '14:40', st: 'approved'},
  {e: EMP[3], d: 'Thu 17 Dec', in: '04:20', out: '12:05', st: 'pending'},
  {e: EMP[3], d: 'Fri 18 Dec', in: '09:00', out: '09:35', st: 'pending'},
  {e: EMP[0], d: 'Fri 18 Dec', in: '07:55', out: '15:50', st: 'pending'},
];
const mins = t => { if(!t) return null; const [h,m] = t.split(':').map(Number); return h*60+m; };
const hrs = r => { const a = mins(r.in), b = mins(r.out); return (a==null||b==null) ? null : (b-a)/60; };
function flagsFor(r){
  const f = []; const h = hrs(r);
  if (!r.out) f.push({k:'Missed clock-out', fix:'Ask the employee to confirm the leaving time; suggested 16:30 based on their usual shift.'});
  if (h != null && h > 12) f.push({k:'Long shift (' + h.toFixed(1) + ' h)', fix:'Check whether a break or a second punch is missing.'});
  if (h != null && h < 1) f.push({k:'Very short shift (' + Math.round(h*60) + ' min)', fix:'Possible double punch; confirm with the employee.'});
  if (mins(r.in) < 300) f.push({k:'Unusual clock-in (' + r.in + ')', fix:'Confirm this early start was scheduled.'});
  return f;
}
function renderClock(){
  const sel = $('#emp'); if (!sel.options.length) EMP.forEach(e => sel.add(new Option(e, e)));
  const e = sel.value; const open = punches.find(p => p.e === e && !p.out);
  $('#clockStatus').innerHTML = open ? '<span class="badge b-ok">Clocked in</span> since ' + esc(open.in) : '<span class="badge b-muted">Clocked out</span>';
  $('#clockBtn').textContent = open ? 'Clock out' : 'Clock in';
  $('#punchRows').innerHTML = punches.map(p => { const h = hrs(p); return '<tr><td>' + esc(p.e) + '</td><td>' + esc(p.in) + '</td><td>' + (p.out ? esc(p.out) : '<span class="badge b-warn">Still in</span>') + '</td><td>' + (h==null ? '—' : h.toFixed(2)) + '</td></tr>'; }).join('');
}
function tick(){ const n = new Date(); $('#clockNow').textContent = n.toLocaleTimeString('en-GB'); }
function nowHM(){ const n = new Date(); return String(n.getHours()).padStart(2,'0') + ':' + String(n.getMinutes()).padStart(2,'0'); }
let filter = 'all';
function renderTs(){
  const rows = ts.map((r, i) => ({r, i})).filter(({r}) => filter === 'all' || (filter === 'pending' && r.st === 'pending') || (filter === 'flag' && flagsFor(r).length));
  $('#tsRows').innerHTML = rows.map(({r, i}) => { const h = hrs(r); const fl = flagsFor(r);
    const st = r.st === 'approved' ? '<span class="badge b-ok">Approved</span>' : '<span class="badge b-warn">Pending</span>';
    return '<tr><td>' + esc(r.e) + (fl.length ? ' <span class="badge b-bad" title="' + esc(fl.map(f=>f.k).join(', ')) + '">Flag</span>' : '') + '</td><td>' + r.d + '</td><td>' + r.in + '</td><td>' + (r.out || '<span class="muted">missing</span>') + '</td><td>' + (h==null?'—':h.toFixed(2)) + '</td><td>' + st + '</td><td>' + (r.st === 'pending' ? '<button type="button" class="small" data-appr="' + i + '">Approve</button>' : '') + '</td></tr>'; }).join('') || '<tr><td colspan="7" class="muted">No entries match this filter.</td></tr>';
  const p = ts.filter(r => r.st === 'pending').length;
  $('#tsSummary').textContent = p + ' of ' + ts.length + ' entries still pending approval.';
}
document.addEventListener('DOMContentLoaded', () => {
  renderClock(); tick(); setInterval(tick, 1000);
  $('#emp').addEventListener('change', renderClock);
  $('#clockBtn').addEventListener('click', () => {
    const e = $('#emp').value; const open = punches.find(p => p.e === e && !p.out);
    if (open) { open.out = nowHM(); toast(e + ' clocked out at ' + open.out); }
    else { punches.push({e, in: nowHM(), out: ''}); toast(e + ' clocked in'); }
    renderClock();
  });
  $('#flt').addEventListener('change', ev => { filter = ev.target.value; renderTs(); });
  $('#tsRows').addEventListener('click', ev => { const b = ev.target.closest('[data-appr]'); if(!b) return; ts[+b.dataset.appr].st = 'approved'; renderTs(); toast('Entry approved'); });
  $('#approveAll').addEventListener('click', () => { let n = 0; ts.forEach(r => { if (r.st === 'pending' && !flagsFor(r).length) { r.st = 'approved'; n++; } }); renderTs(); toast(n + ' unflagged entries approved'); });
  renderTs();
  $('#runAi').addEventListener('click', () => {
    const out = $('#aiOut'); out.innerHTML = '<p class="muted">Checking ' + ts.length + ' entries…</p>';
    setTimeout(() => {
      const found = ts.map(r => ({r, f: flagsFor(r)})).filter(x => x.f.length);
      out.innerHTML = '<p><strong>' + found.length + ' entries need a look</strong> out of ' + ts.length + '.</p><ul class="list">' +
        found.map(x => '<li><strong>' + esc(x.r.e) + '</strong> · ' + x.r.d + '<br>' + x.f.map(f => '<span class="badge b-bad">' + esc(f.k) + '</span> <span class="small">' + esc(f.fix) + '</span>').join('<br>') + '</li>').join('') + '</ul>';
    }, 600);
  });
});
