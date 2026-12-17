'use strict';
// Save the original document before adding any personalized state or rendered examples.
const pristine = '<!doctype html>\n' + document.documentElement.outerHTML;
const DB = JSON.parse(document.querySelector('#payload').textContent);
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const pad = n => String(n).padStart(2, '0');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params = new URLSearchParams(location.search);
const native = params.has('native');
let lang = params.get('lang') === 'en' ? 'en' : 'zh';
let kit = params.get('kit') === 'ui' ? 'ui' : 'swift';
let mode = 'dark';
let chapter = 0;
let selectedFault = 0;
let filter = '';
let menuOpen = false;
let noticeTimer;
const checks = new Set();
const t = (zh, en) => lang === 'zh' ? zh : en;
const icon = (name, size=20) => {
  const paths = {
    search:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
    menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
    close:'<path d="m5 5 14 14M19 5 5 19"/>',
    down:'<path d="M12 2v13m-5-5 5 5 5-5M3 16v4h18v-4"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
    moon:'<path d="M21 14A9 9 0 0 1 10 3a9.1 9.1 0 1 0 11 11Z"/>',
    globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4.4" ry="9"/><path d="M3 12h18"/>',
    arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    back:'<path d="M20 12H4m7-7-7 7 7 7"/>',
    out:'<path d="M6 18 18 6M7 6h11v11"/>',
    more:'<path d="m8 5 7 7-7 7"/>',
    expand:'<path d="M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 5V3H4v13h1"/>',
    play:'<path d="m7 4 13 8-13 8z" fill="currentColor"/>',
    book:'<path d="M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1Zm0 0v14"/>',
    ruler:'<path d="m3 15 12-12 6 6L9 21zM13 6l2 2m-5 1 3 3m-6 0 2 2"/>',
    reset:'<path d="M4 5v6h6M4 11a8 8 0 1 1 1.5 6"/>',
    compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-3 6-6 3 3-6z"/>',
    map:'<path d="m4 17 5-9 6 4 5-8"/><circle cx="4" cy="17" r="2"/><circle cx="9" cy="8" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="20" cy="4" r="2"/>',
    saved:'<path d="M6 3h12v18l-6-4-6 4z"/>',
    gear:'<path d="M10 2h4l.6 2.5 1.6.7 2.1-1.2 2.8 3-1.2 2.2.6 1.4 2 .4v3l-2.3.5-.7 1.6 1.3 2.1-3 2.7-2.1-1.2-1.6.7L14 22h-4l-.6-2-1.6-.7-2.1 1.2-2.7-2.8 1.2-2.1-.7-1.6L1.5 14v-3l2.3-.7.7-1.6L3 6.8 6 4l2.1 1.2 1.5-.7z"/><circle cx="12" cy="12" r="3.6"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h1m3 0h1m3 0h1M8 17h1m3 0h1"/>',
    plus:'<path d="M4 12h16M12 4v16"/>',
    check:'<path d="m4 12 5 5L20 6"/>',
    swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
    pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>'
  };
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name]||''}</svg>`;
};
const button = (action, text, cls='', label='') =>
  `<button type="button" data-act="${action}" class="${cls}" ${label?`aria-label="${esc(label)}" title="${esc(label)}"`:''}>${text}</button>`;
const chapterLink = n => '#ch' + pad(n);
const showNotice = s => {
  const toast = $('#notice');
  toast.textContent=s;
  toast.classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>toast.classList.remove('visible'),3000);
};
const download = (name, text, mime) => {
  const anchor=document.createElement('a');
  anchor.download=name;
  anchor.href=URL.createObjectURL(new Blob([text], {type:mime}));
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(()=>URL.revokeObjectURL(anchor.href),1500);
};
function showDialog(title, content, name='') {
  const modal=$('#overlay');
  modal.className=name;
  modal.setAttribute('aria-label',title);
  modal.innerHTML=`<div class="dialog-top"><strong>${title}</strong>${button('close', icon('close'), 'icon-btn', t('关闭','Close'))}</div><div id="modal-body">${content}</div>`;
  if (!modal.open) modal.showModal();
  document.body.classList.add('dialog-open');
}
$('#overlay').addEventListener('close',()=>{ document.body.classList.remove('dialog-open'); $('#overlay').replaceChildren(); });
$('#overlay').addEventListener('click',e=>{ if(e.target===$('#overlay')) e.target.close(); });
