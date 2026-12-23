/* Notes de révision MANA — copie figée ; les notes partent par Web3Forms seulement quand on clique sur « envoyer » */
(() => {
  const DEST = 'fabianbaezalopez@gmail.com';                     // courriel de réception (facultatif)
  const CLE = 'bebc5fdc-12f5-436e-a0ea-4bf0377a0def';                        // clé d'accès publique Web3Forms ; vide = envoi par la messagerie
  const REV = document.currentScript.dataset.rev;
  const PAGE = /Movil/.test(location.pathname) ? 'Mobile' : /Tablette/.test(location.pathname) ? 'Tablette' : 'Ordinateur';
  const KEY = 'mana-notes-' + REV;
  let notes = [], mode = false, open = false, draft = null, lastFocus = null;
  try { notes = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(notes)); } catch (e) {} };

  const host = document.createElement('div');
  host.id = 'mana-notes'; host.lang = 'fr';
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none';
  const R = host.attachShadow({ mode: 'open' });
  R.innerHTML = `<style>
  *{box-sizing:border-box;font-family:'DM Sans',system-ui,sans-serif;margin:0}
  button{cursor:pointer;border:0;font-size:15px;line-height:1.2;border-radius:999px;min-height:44px;padding:0 20px;transition:background .3s cubic-bezier(.2,.7,.2,1),color .3s}
  button:focus-visible,textarea:focus-visible{outline:2px solid #1A6AB2;outline-offset:2px}
  [hidden]{display:none!important}
  .bar{position:fixed;right:20px;bottom:20px;display:flex;gap:8px;pointer-events:auto;background:#0A2342;padding:6px;border-radius:999px;box-shadow:0 10px 30px rgba(10,35,66,.28)}
  .m .bar{right:12px;bottom:92px}
  .add{background:#F2BB1A;color:#0A2342}.add:hover{background:#ffcc3d}
  .list{background:transparent;color:#fff}.list:hover{background:rgba(255,255,255,.14)}
  .veil{position:fixed;inset:0;pointer-events:auto;cursor:crosshair;background:rgba(26,106,178,.07)}
  .hint{position:fixed;left:50%;top:20px;transform:translateX(-50%);background:#0A2342;color:#fff;border-radius:999px;padding:6px 6px 6px 22px;display:flex;gap:14px;align-items:center;font-size:15px;pointer-events:auto;width:max-content;max-width:calc(100vw - 24px)}
  .hint button{background:rgba(255,255,255,.16);color:#fff}.hint button:hover{background:rgba(255,255,255,.28)}
  .pin{position:fixed;left:0;top:0;width:44px;height:44px;min-height:0;padding:0;margin:-22px 0 0 -22px;background:none;pointer-events:auto;transition:none}
  .pin i{display:grid;place-items:center;width:32px;height:32px;margin:6px;border-radius:50%;background:#F2BB1A;color:#0A2342;font-style:normal;font-weight:600;font-size:15px;border:2px solid #fff;box-shadow:0 4px 14px rgba(10,35,66,.35)}
  .card{position:fixed;width:min(340px,calc(100vw - 24px));background:#fff;color:#0A2342;border-radius:20px;padding:20px;pointer-events:auto;box-shadow:0 20px 60px rgba(10,35,66,.3)}
  .card label,.panel h2{display:block;font-size:20px;font-weight:500;letter-spacing:-.01em}
  textarea{display:block;width:100%;height:112px;resize:none;margin:12px 0;border:1px solid #b9c4d2;border-radius:12px;padding:12px;font-size:16px;line-height:1.4;color:#0A2342;background:#fff}
  .row{display:flex;gap:8px;flex-wrap:wrap}
  .pri{background:#1A6AB2;color:#fff}.pri:hover{background:#0A2342}
  .pri:disabled{background:#dfe6ee;color:#44566c;cursor:default}
  .sec{background:#EAF1F8;color:#0A2342}.sec:hover{background:#d6e4f2}
  .panel{position:fixed;right:20px;bottom:88px;width:min(400px,calc(100vw - 24px));max-height:min(560px,calc(100vh - 110px));display:flex;flex-direction:column;background:#fff;color:#0A2342;border-radius:24px;padding:24px;pointer-events:auto;box-shadow:0 20px 60px rgba(10,35,66,.3)}
  .m .panel{right:12px;bottom:160px;max-height:calc(100vh - 180px)}
  .panel p{font-size:15px;line-height:1.45;color:#44566c;margin:8px 0 0}
  ol{list-style:none;padding:0;margin:16px 0;overflow:auto;flex:1 1 auto;min-height:0;overscroll-behavior:contain}
  li{border-top:1px solid #dfe6ee;padding:12px 0}
  li b{font-weight:600;font-size:14px;color:#1A6AB2}li div{font-size:16px;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere;margin:4px 0}
  li button{background:none;color:#0A2342;text-decoration:underline;text-underline-offset:3px;padding:0 14px 0 0;font-size:14px}
  .out{height:120px;font-size:14px}
  </style>
  <div class="root ${PAGE === 'Mobile' ? 'm' : ''}">
    <div class="veil" hidden></div><div class="pins"></div>
    <div class="hint" hidden><span>Touchez l’endroit à commenter</span><button class="cancel">annuler</button></div>
    <div class="panel" role="dialog" aria-label="Mes notes" hidden></div>
    <form class="card" role="dialog" aria-label="Note" hidden><label for="t">Votre note</label><textarea id="t"></textarea>
      <div class="row"><button class="pri" type="submit">enregistrer</button><button class="sec drop" type="button">annuler</button></div></form>
    <div class="bar"><button class="add">laisser une note</button><button class="list" aria-expanded="false"></button></div>
  </div>`;
  const $ = s => R.querySelector(s);
  const [veil, pins, hint, panel, card, area, bar] = ['.veil', '.pins', '.hint', '.panel', '.card', '#t', '.bar'].map($);

  /* repère : élément sous le doigt + position relative dans cet élément */
  const path = el => { const p = []; while (el && el !== document.body && el.parentElement) { p.unshift([...el.parentElement.children].indexOf(el)); el = el.parentElement; } return p; };
  const find = p => { let e = document.body; for (const i of p) { e = e && e.children[i]; } return e; };
  const clean = s => (s || '').replace(/\s+/g, ' ').trim().slice(0, 70);
  const describe = el => {
    const im = el.closest('img,video') || (el.querySelector && el.querySelector('img'));
    const own = clean(el.innerText);
    let sec = '', n = el;
    while (n && n !== document.body && !sec) { const h = n.querySelector && n.querySelector('h1,h2,h3'); if (h) sec = clean(h.innerText || h.textContent); n = n.parentElement; }
    return { sec: sec || 'Page', what: own || (im && im.alt ? 'image « ' + clean(im.alt) + ' »' : '') };
  };
  const place = () => {
    for (const b of pins.children) {
      const n = notes.find(x => x.id === b.dataset.id); if (!n) continue;
      const e = find(n.path), r = e && e.getBoundingClientRect();
      const ok = r && r.width > 0 && r.height > 0 && !open && !mode;
      const x = ok ? r.left + n.fx * r.width : -99, y = ok ? r.top + n.fy * r.height : -99;
      const seen = ok && x > 0 && x < innerWidth && y > 0 && y < innerHeight;
      b.style.visibility = seen ? 'visible' : 'hidden';
      if (seen) b.style.transform = `translate(${x}px,${y}px)`;
    }
    if (pins.children.length) requestAnimationFrame(place); else running = false;
  };
  let running = false;

  const render = () => {
    save();
    pins.textContent = '';
    notes.forEach((n, i) => { if (n.page !== PAGE) return;
      const b = document.createElement('button'); b.className = 'pin'; b.dataset.id = n.id; b.style.visibility = 'hidden';
      b.setAttribute('aria-label', 'Note ' + (i + 1) + ' : ' + n.text); b.innerHTML = '<i>' + (i + 1) + '</i>';
      b.onclick = e => edit(n, e.clientX || innerWidth / 2, e.clientY || innerHeight / 2); pins.append(b); });
    if (!running && pins.children.length) { running = true; requestAnimationFrame(place); }
    const l = $('.list'); l.textContent = 'mes notes (' + notes.length + ')'; l.hidden = !notes.length; l.setAttribute('aria-expanded', open);
    if (!notes.length) open = false;
    panel.hidden = !open;
    if (open) {
      panel.innerHTML = '<h2>Mes notes</h2><p>Elles restent sur cet appareil jusqu’à l’envoi. ' + (CLE ? 'La livraison passe par le service Web3Forms.' : '') + '</p><ol tabindex="0"></ol><div class="row"><button class="pri go"></button><button class="sec copy">copier</button></div><p class="msg" role="status" hidden></p>';
      const ol = panel.querySelector('ol');
      notes.forEach((n, i) => { const li = document.createElement('li');
        li.innerHTML = '<b></b><div></div><button class="e">modifier</button><button class="d">supprimer</button>';
        li.querySelector('b').textContent = (i + 1) + '. ' + n.sec + ' · ' + n.page + (n.sent ? ' · envoyée' : ''); li.querySelector('div').textContent = n.text;
        li.querySelector('.e').onclick = () => { open = false; edit(n, innerWidth / 2, innerHeight / 2); render(); };
        li.querySelector('.d').onclick = () => { notes = notes.filter(x => x !== n); render(); }; ol.append(li); });
      const go = panel.querySelector('.go'), left = notes.filter(n => !n.sent).length; go.textContent = left ? 'envoyer' + (CLE ? (left < notes.length ? ' (' + left + ')' : '') : ' par courriel') : 'déjà envoyées'; go.disabled = !left; go.onclick = CLE ? post : send; panel.querySelector('.copy').onclick = () => copy();
    }
  };
  const text = only => 'Notes sur la page d’accueil MANA (révision ' + REV + ')\n\n' + notes.filter(n => !only || !n.sent).map(n =>
    (notes.indexOf(n) + 1) + '. [' + n.page + '] ' + n.sec + (n.what && n.what !== n.sec ? '\n   Élément : ' + n.what : '') +
    '\n   Position : ' + n.y + ' px du haut, ' + n.x + ' % de la largeur (écran ' + n.w + ' px)\n   Note : ' + n.text).join('\n\n');
  const say = t => { const m = panel.querySelector('.msg'); m.hidden = false; m.textContent = t; };
  const copy = async quiet => {
    let ok = false;
    try { await navigator.clipboard.writeText(text()); ok = true; } catch (e) {}
    if (!ok) { let o = panel.querySelector('.out'); if (!o) { o = document.createElement('textarea'); o.className = 'out'; o.readOnly = true; o.setAttribute('aria-label', 'Texte des notes'); panel.append(o); } o.value = text(); o.focus(); o.select(); }
    if (!quiet) say(ok ? 'Notes copiées. Collez-les dans un message.' : 'Sélectionnez le texte ci-dessous et copiez-le.');
    return ok;
  };
  const post = async () => {
    const go = panel.querySelector('.go'), batch = notes.filter(n => !n.sent), body = text(true);
    go.disabled = true; go.textContent = 'envoi en cours…';
    let ok = false;
    try {
      const c = new AbortController(), t = setTimeout(() => c.abort(), 20000);
      const q = await fetch('https://api.web3forms.com/submit', { method: 'POST', signal: c.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ access_key: CLE, from_name: 'Révision MANA', subject: 'Notes sur la page d’accueil MANA (' + batch.length + ')', message: body }) });
      clearTimeout(t); const j = await q.json(); ok = q.ok && String(j.success) === 'true';
    } catch (e) {}
    if (ok) batch.forEach(n => { n.sent = true; });
    open = true; render();
    if (ok) say('Notes envoyées. Merci !');
    else { say('L’envoi n’a pas fonctionné. Vos notes sont conservées : réessayez, copiez-les ou passez par votre messagerie.');
      const b = document.createElement('button'); b.className = 'sec mail'; b.textContent = 'ouvrir ma messagerie'; b.onclick = send; panel.querySelector('.row').append(b); }
  };
  const send = async () => {
    const ok = await copy(true), long = encodeURIComponent(text()).length > 1800;
    const body = long && ok ? 'Collez ici vos notes : elles sont déjà copiées.' : text();
    say((ok ? 'Votre messagerie s’ouvre. Si rien ne se passe, collez les notes dans un message : elles sont déjà copiées.' : 'Votre messagerie s’ouvre. Si rien ne se passe, copiez le texte ci-dessous.'));
    location.href = 'mailto:' + DEST + '?subject=' + encodeURIComponent('Notes sur la page d’accueil MANA') + '&body=' + encodeURIComponent(body);
  };
  const setMode = v => { mode = v; veil.hidden = hint.hidden = !v; bar.hidden = v; if (v) { open = false; panel.hidden = true; $('.cancel').focus({ preventScroll: true }); } };
  const edit = (n, x, y) => {
    draft = n; lastFocus = R.activeElement; area.value = n.text || ''; card.hidden = false; bar.hidden = true;
    const w = card.offsetWidth, h = card.offsetHeight;
    card.style.left = Math.max(12, Math.min(x + 16, innerWidth - w - 12)) + 'px';
    card.style.top = Math.max(12, Math.min(y + 16, (PAGE === 'Ordinateur' ? innerHeight : innerHeight * .6) - h - 12)) + 'px';
    area.focus({ preventScroll: true });
  };
  const close = () => { card.hidden = true; bar.hidden = false; draft = null; render(); (lastFocus && lastFocus.isConnected ? lastFocus : $('.add')).focus({ preventScroll: true }); };

  $('.add').onclick = () => setMode(true);
  $('.cancel').onclick = () => { setMode(false); $('.add').focus({ preventScroll: true }); };
  $('.list').onclick = () => { open = !open; render(); };
  $('.drop').onclick = close;
  veil.onclick = e => {
    host.style.display = 'none'; const el = document.elementFromPoint(e.clientX, e.clientY) || document.body; host.style.display = '';
    const r = el.getBoundingClientRect(), d = describe(el);
    setMode(false);
    edit({ id: String(Date.now()), page: PAGE, path: path(el), fx: (e.clientX - r.left) / (r.width || 1), fy: (e.clientY - r.top) / (r.height || 1),
      x: Math.round(e.clientX / innerWidth * 100), y: Math.round(e.clientY + scrollY), w: innerWidth, sec: d.sec, what: d.what, text: '' }, e.clientX, e.clientY);
  };
  card.onsubmit = e => { e.preventDefault(); const t = area.value.trim(); if (!t) { area.focus(); return; } if (draft.text !== t) draft.sent = false; draft.text = t; if (!notes.includes(draft)) notes.push(draft); close(); };
  /* la page ne doit pas réagir à ce qui se passe dans l'outil */
  ['click', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup', 'keypress'].forEach(t => R.addEventListener(t, e => {
    if (t === 'keydown' && e.key === 'Escape') { if (!card.hidden) close(); else if (mode) $('.cancel').click(); else if (open) { open = false; render(); $('.list').focus(); } }
    e.stopPropagation(); }, { passive: true }));
  const start = () => { document.documentElement.append(host); render(); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', start) : start();
})();
