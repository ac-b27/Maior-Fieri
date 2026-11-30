// Loads resources.json and renders a searchable, filterable list.
// Every item: id, title, type, level, topic, tags[], url, notes, related[] (ids), added
const $ = s => document.querySelector(s);
let items = [];

async function load() {
  try {
    const r = await fetch('resources.json');
    if (!r.ok) throw new Error(r.status);
    items = (await r.json()).resources || [];
  } catch (e) {
    $('#list').innerHTML = '<p class="empty">Could not load resources.json. Check the file exists and is valid JSON.</p>';
    return;
  }
  fill('#f-type', 'type'); fill('#f-level', 'level'); fill('#f-topic', 'topic');
  ['#q', '#f-type', '#f-level', '#f-topic'].forEach(s => $(s).addEventListener('input', render));
  render();
}

function fill(sel, key) {
  [...new Set(items.map(i => i[key]).filter(Boolean))].sort()
    .forEach(v => $(sel).insertAdjacentHTML('beforeend', `<option>${esc(v)}</option>`));
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function render() {
  const q = $('#q').value.trim().toLowerCase();
  const t = $('#f-type').value, l = $('#f-level').value, p = $('#f-topic').value;
  const out = items.filter(i =>
    (!t || i.type === t) && (!l || i.level === l) && (!p || i.topic === p) &&
    (!q || [i.title, i.notes, ...(i.tags || [])].join(' ').toLowerCase().includes(q)));
  $('#count').textContent = `${out.length} of ${items.length} resources`;
  $('#list').innerHTML = out.length ? out.map(card).join('') : '<p class="empty">No matches. Clear a filter or try another word.</p>';
}

function card(i) {
  const title = i.url ? `<a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.title)}</a>` : esc(i.title);
  const rel = (i.related || []).map(id => items.find(x => x.id === id)).filter(Boolean)
    .map(x => `<a onclick="jump('${esc(x.id)}')">${esc(x.title)}</a>`).join(', ');
  return `<article class="item" id="${esc(i.id)}">
    <h2>${title}</h2>
    <div class="meta">${[i.type, i.level, i.topic].filter(Boolean).map(esc).join(' · ')}</div>
    ${i.notes ? `<p>${esc(i.notes)}</p>` : ''}
    <div class="tags">${(i.tags || []).map(t => `<span>${esc(t)}</span>`).join('')}</div>
    ${rel ? `<div class="related">Related: ${rel}</div>` : ''}
  </article>`;
}

function jump(id) {
  ['#q', '#f-type', '#f-level', '#f-topic'].forEach(s => $(s).value = '');
  render();
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({behavior: 'smooth', block: 'center'});
}

load();
