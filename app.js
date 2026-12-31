'use strict';

const el = id => document.getElementById(id);
const storageKey = 'id-pph21-ter.language';
const stateKey = 'id-pph21-ter.state.v1';
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  ptkpStatus: 'TK/0',
  monthlyGross: 10000000,
  thrBonus: 0,
  pensionMonthly: 0
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const raw = localStorage.getItem(storageKey === 'invalid' ? '' : stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    localStorage.setItem(stateKey, JSON.stringify({ ...state, schemaVersion: 1 }));
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatRp(amount) {
  const rounded = Math.round(Number(amount) || 0);
  const sign = rounded < 0 ? '−' : '';
  return sign + 'Rp ' + Math.abs(rounded).toLocaleString('id-ID');
}

function formatShortM(amount) {
  const m = amount / 1000000;
  return 'Rp ' + (Number.isInteger(m) ? m : m.toFixed(1)) + 'M';
}

function renderBoldText(node, raw) {
  node.replaceChildren();
  const parts = String(raw || '').split(/(\*\*[^*]+\*\*)/g);
  for (const part of parts) {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const strong = document.createElement('strong');
      strong.textContent = part.slice(2, -2);
      node.append(strong);
    } else if (part) {
      node.append(document.createTextNode(part));
    }
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  for (const node of document.querySelectorAll('[data-rich]')) {
    const key = node.dataset.rich;
    if (Object.hasOwn(t, key)) renderBoldText(node, t[key]);
  }
  const more = el('moreApps');
  if (more && t.moreAppsAria) more.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'id-pph21-ter', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderChart(res) {
  const svg = el('terSvg');
  if (!svg) return;
  const W = 640;
  const H = 216;
  const pad = { top: 22, right: 20, bottom: 28, left: 48 };
  const plotW = W - pad.left - pad.right;
  const plotH = H - pad.top - pad.bottom;

  const focusMax = Math.max(res.regularMonth.grossMonthly, res.hasThr ? res.thrMonth.grossMonthly : 0);
  const maxX = Math.max(25000000, Math.ceil((focusMax * 1.25) / 5000000) * 5000000);
  const segments = getTerChartSegments(res.category, maxX);
  const maxRate = Math.max(10, Math.ceil((segments[segments.length - 1]?.rate || 10) / 5) * 5);

  const xOf = g => pad.left + (Math.min(maxX, Math.max(0, g)) / maxX) * plotW;
  const yOf = r => pad.top + (1 - Math.min(maxRate, Math.max(0, r)) / maxRate) * plotH;

  const nodes = [];

  // Horizontal grid lines (0%, 25%, 50%, 75%, 100% of maxRate)
  for (let s = 0; s <= 4; s++) {
    const r = (maxRate * s) / 4;
    const y = yOf(r);
    nodes.push(svgEl('line', {
      x1: pad.left, y1: y, x2: W - pad.right, y2: y,
      stroke: '#e2e0d5', 'stroke-width': 1
    }));
    nodes.push(svgEl('text', {
      x: pad.left - 8, y: y + 4,
      'text-anchor': 'end', fill: '#5b665e', 'font-size': 11
    }, r.toFixed(0) + '%'));
  }

  // X-axis tick labels
  for (let s = 0; s <= 5; s++) {
    const g = (maxX * s) / 5;
    const x = xOf(g);
    const label = g === 0 ? '0' : (g / 1000000).toFixed(g % 1000000 === 0 ? 0 : 1) + 'M';
    nodes.push(svgEl('text', {
      x, y: H - 8, 'text-anchor': 'middle', fill: '#5b665e', 'font-size': 11
    }, label));
  }

  // Stepped TER polyline + shaded area
  const pts = [];
  for (const seg of segments) {
    const x1 = xOf(seg.start);
    const x2 = xOf(seg.end);
    const y = yOf(seg.rate);
    pts.push(`${x1.toFixed(1)},${y.toFixed(1)}`, `${x2.toFixed(1)},${y.toFixed(1)}`);
  }
  if (pts.length) {
    const areaPts = `${xOf(0).toFixed(1)},${yOf(0).toFixed(1)} ` + pts.join(' ') + ` ${xOf(maxX).toFixed(1)},${yOf(0).toFixed(1)}`;
    nodes.push(svgEl('polygon', { points: areaPts, fill: '#2f5746', 'fill-opacity': 0.09 }));
    nodes.push(svgEl('polyline', {
      fill: 'none', stroke: '#2f5746', 'stroke-width': 2.4,
      'stroke-linejoin': 'miter', points: pts.join(' ')
    }));
  }

  // Regular month marker
  const rx = xOf(res.regularMonth.grossMonthly);
  const ry = yOf(res.regularMonth.ratePercent);
  nodes.push(svgEl('line', {
    x1: rx, y1: pad.top, x2: rx, y2: H - pad.bottom,
    stroke: '#2f5746', 'stroke-width': 1.2, 'stroke-dasharray': '3 3'
  }));
  nodes.push(svgEl('circle', {
    cx: rx, cy: ry, r: 5.5,
    fill: '#2f5746', stroke: '#fffef9', 'stroke-width': 2
  }));
  const regLabelAnchor = rx < pad.left + 60 ? 'start' : 'end';
  const regLabelDx = regLabelAnchor === 'end' ? -8 : 8;
  nodes.push(svgEl('text', {
    x: rx + regLabelDx, y: Math.max(pad.top + 12, ry - 9),
    'text-anchor': regLabelAnchor, fill: '#252f28', 'font-size': 11, 'font-weight': 700,
    stroke: '#f5f3ec', 'stroke-width': 3.5, 'paint-order': 'stroke'
  }, res.regularMonth.ratePercent + '%'));

  // THR month marker (when THR > 0)
  if (res.hasThr) {
    const tx = xOf(res.thrMonth.grossMonthly);
    const ty = yOf(res.thrMonth.ratePercent);
    nodes.push(svgEl('line', {
      x1: tx, y1: pad.top, x2: tx, y2: H - pad.bottom,
      stroke: '#9a5b13', 'stroke-width': 1.2, 'stroke-dasharray': '3 3'
    }));
    nodes.push(svgEl('circle', {
      cx: tx, cy: ty, r: 5.5,
      fill: '#9a5b13', stroke: '#fffef9', 'stroke-width': 2
    }));
    const thrAnchor = tx > W - 95 ? 'end' : 'start';
    const thrDx = thrAnchor === 'end' ? -8 : 8;
    nodes.push(svgEl('text', {
      x: tx + thrDx, y: Math.max(pad.top + 12, ty - 9),
      'text-anchor': thrAnchor, fill: '#9a5b13', 'font-size': 11, 'font-weight': 700,
      stroke: '#f5f3ec', 'stroke-width': 3.5, 'paint-order': 'stroke'
    }, res.thrMonth.ratePercent + '%'));
  }

  svg.replaceChildren(...nodes);
}

function render() {
  const code = currentLang();
  const t = messages[code];
  const res = computeAnnualReconciliation(state);
  state = res.config;

  // Law review-due notice (R130/R196): stays open, displays subtle yellow banner past reviewDue.
  const reviewBanner = el('reviewBanner');
  if (reviewBanner) {
    const notice = typeof checkLawReview === 'function' ? checkLawReview() : res.reviewNotice;
    if (notice && notice.due) {
      reviewBanner.hidden = false;
      reviewBanner.textContent = t.reviewDueBanner.replace('{date}', LAW_META.reviewDue);
    } else {
      reviewBanner.hidden = true;
      reviewBanner.textContent = '';
    }
  }

  // Hero card
  const catBadge = el('catBadge');
  catBadge.dataset.cat = res.category;
  catBadge.textContent = t.catBadge
    .replace('{cat}', res.category)
    .replace('{rate}', String(res.regularMonth.ratePercent));

  el('monthlyTaxValue').textContent = formatRp(res.regularMonth.tax);
  el('takeHomeLine').textContent = t.takeHomeLabel.replace('{net}', formatRp(res.regularMonth.netMonthly));
  el('janNovValue').textContent = formatRp(res.janNovWithheld);

  const decLabel = el('decAdjLabel');
  const decValue = el('decAdjValue');
  decValue.classList.remove('is-refund', 'is-due');
  if (res.decemberTax < 0) {
    decLabel.textContent = t.decRefundLabel;
    decValue.textContent = '−' + formatRp(res.decemberAbs);
    decValue.classList.add('is-refund');
  } else if (res.decemberTax > 0) {
    decLabel.textContent = t.decDueLabel;
    decValue.textContent = '+' + formatRp(res.decemberTax);
    decValue.classList.add('is-due');
  } else {
    decLabel.textContent = t.decEvenLabel;
    decValue.textContent = formatRp(0);
  }

  // PTKP pills
  for (const btn of document.querySelectorAll('[data-ptkp]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.ptkp === state.ptkpStatus));
  }
  el('ptkpLimitText').textContent = t.ptkpLimit
    .replace('{amount}', formatShortM(res.ptkp))
    .replace('{cat}', res.category);

  // Inputs sync
  const grossInput = el('gross');
  if (document.activeElement !== grossInput) grossInput.value = String(state.monthlyGross);
  el('grossDisplay').textContent = formatRp(state.monthlyGross);
  syncAmountRange(el('grossRange'), state.monthlyGross, 3000000, 60000000, 250000);

  const thrInput = el('thr');
  if (document.activeElement !== thrInput) thrInput.value = String(state.thrBonus);
  el('thrZero').setAttribute('aria-pressed', String(state.thrBonus === 0));
  el('thrOneMonth').setAttribute('aria-pressed', String(state.thrBonus > 0 && state.thrBonus === state.monthlyGross));

  const pensionInput = el('pension');
  if (document.activeElement !== pensionInput) pensionInput.value = String(state.pensionMonthly);
  const autoBpjs = estimateStandardBpjsPension(state.monthlyGross);
  el('pensionZero').setAttribute('aria-pressed', String(state.pensionMonthly === 0));
  el('pensionAuto').setAttribute('aria-pressed', String(state.pensionMonthly > 0 && state.pensionMonthly === autoBpjs));

  // THR callout
  const thrCallout = el('thrImpactNote');
  const thrLegend = el('thrLegend');
  if (res.hasThr) {
    thrCallout.hidden = false;
    thrLegend.hidden = false;
    thrCallout.textContent = t.thrNote
      .replace('{gross}', formatRp(res.thrMonth.grossMonthly))
      .replace('{rate}', String(res.thrMonth.ratePercent))
      .replace('{tax}', formatRp(res.thrMonth.tax));
  } else {
    thrCallout.hidden = true;
    thrLegend.hidden = true;
  }

  // Chart & next bracket info
  el('chartTitle').textContent = t.chartTitle.replace('{cat}', res.category);
  const br = res.regularMonth.bracket;
  if (br.nextThreshold !== null) {
    el('nextBracketNote').textContent = t.nextBracketInfo
      .replace('{nextRate}', String(br.nextRatePercent))
      .replace('{limit}', formatRp(br.upperInclusive))
      .replace('{headroom}', formatRp(br.headroomToNext));
  } else {
    el('nextBracketNote').textContent = t.topBracketInfo;
  }
  renderChart(res);

  // Breakdown
  el('bdAnnualGross').textContent = formatRp(res.annualGross);
  el('bdDeductions').textContent = '−' + formatRp(res.biayaJabatan + res.annualPension);
  el('bdPkp').textContent = formatRp(res.pkp);
  el('bdAnnualTax').textContent = formatRp(res.annualTaxPasal17);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-ptkp]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, ptkpStatus: btn.dataset.ptkp });
    saveState();
    render();
  };
}

function updateGross(next) {
  state = normalizeConfig({ ...state, monthlyGross: next });
  saveState();
  render();
}

el('grossDown').onclick = () => updateGross(Math.max(0, state.monthlyGross - 500000));
el('grossUp').onclick = () => updateGross(state.monthlyGross + 500000);
el('gross').oninput = () => {
  const v = Number(el('gross').value);
  if (Number.isFinite(v) && v >= 0) updateGross(v);
};
el('gross').onblur = () => { el('gross').value = String(state.monthlyGross); };
el('grossRange').oninput = () => updateGross(Number(el('grossRange').value));

function updateThr(next) {
  state = normalizeConfig({ ...state, thrBonus: next });
  saveState();
  render();
}

el('thr').oninput = () => {
  const v = Number(el('thr').value);
  if (Number.isFinite(v) && v >= 0) updateThr(v);
};
el('thr').onblur = () => { el('thr').value = String(state.thrBonus); };
el('thrZero').onclick = () => updateThr(0);
el('thrOneMonth').onclick = () => updateThr(state.monthlyGross);

function updatePension(next) {
  state = normalizeConfig({ ...state, pensionMonthly: next });
  saveState();
  render();
}

el('pension').oninput = () => {
  const v = Number(el('pension').value);
  if (Number.isFinite(v) && v >= 0) updatePension(v);
};
el('pension').onblur = () => { el('pension').value = String(state.pensionMonthly); };
el('pensionZero').onclick = () => updatePension(0);
el('pensionAuto').onclick = () => updatePension(estimateStandardBpjsPension(state.monthlyGross));

function buildShareSummary() {
  const code = currentLang();
  const t = messages[code];
  const res = computeAnnualReconciliation(state);
  const thrLine = res.hasThr
    ? t.shareThrLine
      .replace('{thrGross}', formatRp(res.thrMonth.grossMonthly))
      .replace('{thrRate}', String(res.thrMonth.ratePercent))
      .replace('{thrTax}', formatRp(res.thrMonth.tax))
    : '';
  const decLine = res.decemberTax < 0
    ? t.shareDecRefund.replace('{amount}', formatRp(res.decemberAbs))
    : t.shareDecDue.replace('{amount}', formatRp(res.decemberTax));
  return t.shareText
    .replace('{ptkp}', res.config.ptkpStatus)
    .replace('{cat}', res.category)
    .replace('{gross}', formatRp(res.regularMonth.grossMonthly))
    .replace('{rate}', String(res.regularMonth.ratePercent))
    .replace('{monthTax}', formatRp(res.regularMonth.tax))
    .replace('{thrLine}', thrLine)
    .replace('{janNov}', formatRp(res.janNovWithheld))
    .replace('{annualTax}', formatRp(res.annualTaxPasal17))
    .replace('{decLine}', decLine);
}

el('shareBtn').onclick = async () => {
  const t = messages[currentLang()];
  const text = buildShareSummary();
  const shareUrl = location.protocol === 'https:' ? 'https://peterkuo.github.io/id-pph21-ter/' : '';
  if (navigator.share) {
    try {
      await navigator.share({
        title: t.appTitle,
        text: shareUrl ? text + '\n' + shareUrl : text
      });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  try {
    if ((navigator.clipboard?.writeText || typeof document.execCommand === 'function')) {
      await copyWithSelection(shareUrl ? text + '\n' + shareUrl : text);
      showToast(t.shareCopied);
    } else {
      showToast(t.shareFailed);
    }
  } catch {
    showToast(t.shareFailed);
  }
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

// Global keyboard shortcut '?' to open Help when not typing in an input
document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

// Global error boundary fallback
window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Try the selected text below. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
