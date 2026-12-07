/* ============================================================
   charts.js — обёртки над Chart.js (стиль сайта)
   Charts.doughnut(canvasId, legendId, items, opts)   items: [{ name, value, color }]
   Charts.line(canvasId, labels, series, opts)        series: [{ name, data, color, dash?, fill? }]
   Charts.bars(canvasId, labels, series, opts)        series: [{ name, data, color }]; opts.stacked, opts.horizontal, opts.allLabels
   opts.unit — подпись в подсказке (по умолчанию «млн $»)
   Требует подключённый Chart.js (CDN).
   ============================================================ */
(function () {
  'use strict';
  var registry = {};
  var nf0 = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 });
  var nf1 = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });

  function ready(canvasId) {
    var canvas = document.getElementById(canvasId);
    if (typeof Chart === 'undefined') {
      if (canvas && canvas.parentNode) {
        canvas.parentNode.innerHTML = '<p class="empty">Не удалось загрузить библиотеку графиков (Chart.js). Проверьте интернет-соединение.</p>';
      }
      return null;
    }
    if (registry[canvasId]) { registry[canvasId].destroy(); delete registry[canvasId]; }
    Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
    Chart.defaults.color = '#6b706c';
    return canvas.getContext('2d');
  }

  /** Короткая подпись оси: 12 000 -> «12 тыс.», 150 000 -> «150 тыс.» (значения в млн $) */
  function axisMln(v) {
    var a = Math.abs(v);
    if (a >= 1000) return nf1.format(v / 1000) + ' млрд';
    return nf0.format(v);
  }
  function fmtVal(v, unit) {
    if (v == null || isNaN(v)) return '—';
    return (Math.abs(v) >= 100 ? nf0 : nf1).format(v) + ' ' + (unit || 'млн $');
  }

  function baseOptions(opts) {
    return {
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          display: opts.legend !== false, position: 'top', align: 'start',
          labels: { usePointStyle: true, pointStyle: 'rectRounded', boxWidth: 10, boxHeight: 10, padding: 16, font: { size: 13 }, color: '#2b2b2b' }
        },
        tooltip: {
          backgroundColor: '#ffffff', titleColor: '#2b2b2b', bodyColor: '#2b2b2b', borderColor: '#e6e3de', borderWidth: 1,
          padding: 12, boxPadding: 4, usePointStyle: true,
          titleFont: { weight: '700' },
          callbacks: { label: function (c) { return ' ' + c.dataset.label + ': ' + fmtVal(c.parsed.y, opts.unit); } }
        }
      },
      scales: {
        x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: true, autoSkipPadding: 14 } },
        y: {
          stacked: !!opts.stacked, beginAtZero: opts.zero !== false,
          grid: { color: function (c) { return c.tick && c.tick.value === 0 ? '#b9b5ae' : 'rgba(0,0,0,.05)'; } },
          border: { display: false },
          ticks: { callback: opts.axis || axisMln }
        }
      },
      animation: { duration: 600 }
    };
  }

  function line(canvasId, labels, series, opts) {
    opts = opts || {};
    var ctx = ready(canvasId);
    if (!ctx) return;
    var o = baseOptions(opts);
    o.elements = { point: { radius: 0, hoverRadius: 5, hitRadius: 12 } };
    registry[canvasId] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: labels,
        datasets: series.map(function (s) {
          return {
            label: s.name, data: s.data, borderColor: s.color, backgroundColor: s.fill ? s.color + '22' : s.color,
            borderWidth: s.width || 2, borderDash: s.dash || [], fill: s.fill ? 'origin' : false, tension: .25,
            spanGaps: false, pointBackgroundColor: s.color, pointBorderColor: '#fff', pointBorderWidth: 2
          };
        })
      },
      options: o
    });
    return registry[canvasId];
  }

  function bars(canvasId, labels, series, opts) {
    opts = opts || {};
    var ctx = ready(canvasId);
    if (!ctx) return;
    var o = baseOptions(opts);
    o.scales.x.stacked = !!opts.stacked;
    if (opts.allLabels) o.scales.x.ticks.autoSkip = false;
    if (opts.horizontal) {
      // категории по вертикали, значения по горизонтали
      o.indexAxis = 'y';
      var cat = o.scales.x, val = o.scales.y;
      cat.ticks.autoSkip = false;
      cat.ticks.callback = function (v) { var l = this.getLabelForValue(v); return l.length > 34 ? l.slice(0, 33) + '…' : l; };
      val.grid = { color: function (c) { return c.tick && c.tick.value === 0 ? '#b9b5ae' : 'rgba(0,0,0,.05)'; } };
      o.scales = { x: val, y: cat };
      o.plugins.tooltip.callbacks.label = function (c) { return ' ' + c.dataset.label + ': ' + fmtVal(c.parsed.x, opts.unit); };
    }
    if (opts.legend === undefined && series.length < 2) o.plugins.legend.display = false;
    registry[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: series.map(function (s) {
          return {
            label: s.name, data: s.data, backgroundColor: s.colors || s.color,
            borderRadius: 4, borderSkipped: opts.stacked ? false : 'start', borderColor: '#ffffff', borderWidth: opts.stacked ? 1 : 0,
            maxBarThickness: 34, categoryPercentage: .78, barPercentage: .9
          };
        })
      },
      options: o
    });
    return registry[canvasId];
  }

  function doughnut(canvasId, legendId, items, opts) {
    opts = opts || {};
    var ctx = ready(canvasId);
    var ul = document.getElementById(legendId);
    if (ul) ul.innerHTML = '';
    if (!ctx) return;
    var total = items.reduce(function (a, b) { return a + b.value; }, 0);
    registry[canvasId] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: items.map(function (i) { return i.name; }),
        datasets: [{ data: items.map(function (i) { return i.value; }), backgroundColor: items.map(function (i) { return i.color; }),
          borderWidth: 3, borderColor: '#ffffff', hoverOffset: 6 }]
      },
      options: {
        cutout: opts.cutout || '64%', maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: function (c) { return ' ' + c.label + ': ' + fmtVal(c.parsed, opts.unit) + ' · ' + nf1.format(c.parsed / total * 100) + '%'; } } }
        },
        animation: { duration: 700 }
      }
    });
    if (!ul) return;
    ul.innerHTML = items.map(function (i) {
      return '<li class="legend__item">' +
        '<span class="legend__dot" style="background:' + i.color + '"></span>' +
        '<span class="legend__name">' + Util.esc(i.name) + '</span>' +
        '<span class="legend__pct">' + nf1.format(i.value / total * 100) + '%</span></li>';
    }).join('');
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      Object.keys(registry).forEach(function (k) { if (registry[k]) registry[k].update('none'); });
    });
  }

  window.Charts = { line: line, bars: bars, doughnut: doughnut, fmtVal: fmtVal };
})();
