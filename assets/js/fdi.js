/* ============================================================
   fdi.js — общие функции страниц ПИИ
   Данные — window.FDI (data/fdi.js, создаётся build_data.py)
   ============================================================ */
(function () {
  'use strict';
  var nf0 = Util.nf0, nf1 = Util.nf1, esc = Util.esc;

  /* Цвета: зелёный — в Казахстан, тёмно-зелёный — из Казахстана, золото — выделение Казахстана */
  var C = {
    green: '#00803d', dark: '#003318', gold: '#cca25e', blue: '#2563eb', violet: '#7c3aed',
    teal: '#0891b2', orange: '#d97706', pink: '#db2777', lime: '#65a30d', gray: '#9aa09b', red: '#c0392b'
  };
  var SERIES = [C.green, C.blue, C.violet, C.teal, C.orange, C.pink, C.lime, C.dark, '#b45309', C.gray];

  var MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  /** '2026-07-01' -> '01.07.2026' */
  function dshort(s) { var p = s.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  /** '2026-07-01' -> '1 июля 2026' */
  function dlong(s) { var p = s.split('-'); return (+p[2]) + ' ' + MONTHS[+p[1] - 1] + ' ' + p[0]; }
  /** 'II-26' -> 'II кв. 2026' */
  function qlong(q) { var p = q.split('-'); return p[0] + ' кв. 20' + p[1]; }

  /** млн $ -> «157,7 млрд $» / «897 млн $» */
  function usd(m) {
    if (m == null) return '—';
    var a = Math.abs(m), sign = m < 0 ? '−' : '';
    if (a >= 1e6) return sign + Util.nf2.format(a / 1e6) + ' трлн $';
    if (a >= 1000) return sign + nf1.format(a / 1000) + ' млрд $';
    return sign + nf0.format(a) + ' млн $';
  }
  /** млн $ для таблиц: 157 742 */
  function num(m) {
    if (m == null) return '—';
    return (m < 0 ? '−' : '') + nf0.format(Math.abs(m));
  }
  function signed(m) {
    if (m == null) return '—';
    return (m > 0 ? '+' : m < 0 ? '−' : '') + nf0.format(Math.abs(m));
  }
  function cls(m) { return m > 0 ? 'pos' : m < 0 ? 'neg' : 'zero'; }
  function pctChange(a, b) {
    if (a == null || b == null || a === 0) return null;
    return (b / a - 1) * 100;
  }
  function pctText(p) {
    if (p == null) return '—';
    return (p >= 0 ? '+' : '−') + nf1.format(Math.abs(p)) + '%';
  }
  function share(a, b) { return b ? a / b * 100 : 0; }

  function kpis(id, list) {
    document.getElementById(id).innerHTML = list.map(function (k) {
      return '<div class="kpi"><div class="kpi__label">' + esc(k.label) + '</div>' +
        '<div class="kpi__value">' + esc(k.value) + '</div>' +
        '<div class="kpi__note ' + (k.tone || '') + '">' + esc(k.note || '') + '</div></div>';
    }).join('');
  }

  function bar(sharePct, max, color) {
    var w = Math.max(1, Math.min(sharePct / (max || 100) * 100, 100));
    return '<div class="bar"><div class="bar__track"><div class="bar__fill" style="width:' + w + '%' + (color ? ';background:' + color : '') + '"></div></div>' +
      '<span class="bar__val">' + nf1.format(sharePct) + '%</span></div>';
  }

  /** Сегментный переключатель: seg(el, [[value, label]], current, onChange) */
  function seg(host, options, current, onChange) {
    host.className = 'seg';
    host.setAttribute('role', 'group');
    function draw() {
      host.innerHTML = options.map(function (o) {
        return '<button type="button" data-v="' + esc(o[0]) + '" aria-pressed="' + (String(o[0]) === String(current)) + '">' + esc(o[1]) + '</button>';
      }).join('');
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      current = b.getAttribute('data-v');
      draw();
      onChange(current);
    });
    draw();
  }

  /** Индексы позиций на 1 января (годовые точки) */
  function yearEnds(dates) {
    var out = [];
    dates.forEach(function (d, i) { if (d.slice(5) === '01-01') out.push(i); });
    return out;
  }

  window.F = {
    C: C, SERIES: SERIES, dshort: dshort, dlong: dlong, qlong: qlong, usd: usd, num: num, signed: signed,
    cls: cls, pctChange: pctChange, pctText: pctText, share: share, kpis: kpis, bar: bar, seg: seg, yearEnds: yearEnds
  };
})();
