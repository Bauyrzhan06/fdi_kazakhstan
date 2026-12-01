/* ============================================================
   flows.js — страница «Потоки и доходы»
   ============================================================ */
(function () {
  'use strict';
  var FL = window.FDI.flows, INC = window.FDI.income, C = F.C, esc = Util.esc, nf1 = Util.nf1, nf0 = Util.nf0;
  var Y = FL.years, n = Y.length - 1, y = Y[n];
  var lastQ = FL.quarters[FL.quarters.length - 1];

  document.getElementById('badge').textContent = 'Национальный банк РК · ' + Y[0] + '–' + y + ' и до ' + F.qlong(lastQ);

  /* Ряды за период: mode 'y' — годы, 'q' — кварталы (последние 5 лет), 'q-all' — все кварталы */
  function series(mode) {
    if (mode === 'y') return { labels: Y.map(String), f: FL.y, i: INC.y };
    var from = mode === 'q' ? Math.max(0, FL.quarters.length - 22) : 0;
    var sl = function (o) { var r = {}; Object.keys(o).forEach(function (k) { r[k] = o[k].slice(from); }); return r; };
    return { labels: FL.quarters.slice(from).map(function (q) { return q.replace('-', ' кв. ’'); }), f: sl(FL.q), i: sl(INC.q), quarters: FL.quarters.slice(from) };
  }

  /* ---------- KPI (последний полный год) ---------- */
  var g = FL.y.gross_in, net = FL.y['in'];
  var dG = F.pctChange(g[n - 1], g[n]);
  F.kpis('kpis', [
    { label: 'Валовый приток ' + y, value: F.usd(g[n]), note: F.pctText(dG) + ' к ' + Y[n - 1], tone: dG >= 0 ? 'pos' : 'neg' },
    { label: 'Чистый приток ' + y, value: F.usd(net[n]), note: Y[n - 1] + ': ' + F.usd(net[n - 1]), tone: net[n] >= 0 ? 'pos' : 'neg' },
    { label: 'Реинвестированные доходы', value: F.usd(FL.y.in_reinv[n]), note: Y[n - 1] + ': ' + F.usd(FL.y.in_reinv[n - 1]), tone: FL.y.in_reinv[n] >= 0 ? 'pos' : 'neg' },
    { label: 'Доходы инвесторов ' + y, value: F.usd(INC.y['in'][n]), note: 'дивиденды ' + F.usd(INC.y.in_div[n]), tone: 'gold' },
    { label: 'Приток за ' + F.qlong(lastQ), value: F.usd(FL.q.gross_in[FL.q.gross_in.length - 1]), note: 'чистый: ' + F.usd(FL.q['in'][FL.q['in'].length - 1]) }
  ]);

  /* ---------- Главное ---------- */
  document.getElementById('insSub').textContent = 'По итогам ' + y + ' года и в сравнении с прошлыми годами';
  var last5 = function (arr) { return arr.slice(n - 4, n + 1).reduce(function (a, b) { return a + b; }, 0); };
  var keep = F.share(last5(net), last5(g));
  var peakNet = 0; net.forEach(function (v, i) { if (v > net[peakNet]) peakNet = i; });
  var divShare = F.share(INC.y.in_div[n], INC.y['in'][n]);
  document.getElementById('insights').innerHTML = [
    ['', 'Большой валовый, малый чистый приток',
      'За ' + Y[n - 4] + '–' + y + ' годы валовый приток составил ' + F.usd(last5(g)) + ', а чистый — только ' + F.usd(last5(net)) +
      ' (' + nf1.format(keep) + '%). Почти всё уходит на погашение внутрикорпоративных займов и выкуп долей.'],
    ['insight--gold', 'Инвесторы выводят прибыль',
      'В ' + y + ' году иностранные инвесторы получили ' + F.usd(INC.y['in'][n]) + ' дохода, ' + nf0.format(divShare) +
      '% из них — дивидендами. Заново в капитал вернулось ' + F.usd(FL.y.in_reinv[n]) + ' (реинвестированные доходы): прибыль выводится, а не вкладывается.'],
    ['insight--red', 'Пик притока — ' + Y[peakNet] + ' год',
      'Тогда чистый приток достиг ' + F.usd(net[peakNet]) + '. В ' + y + ' году он ' + (net[n] < 0 ? 'стал отрицательным: ' : 'составил ') + F.usd(net[n]) +
      ', хотя валовый приток почти не изменился.']
  ].map(function (x) {
    return '<div class="insight ' + x[0] + '"><h3>' + esc(x[1]) + '</h3><p>' + esc(x[2]) + '</p></div>';
  }).join('');

  /* ---------- Валовый и чистый ---------- */
  function drawFlow(mode) {
    var s = series(mode);
    Charts.bars('chFlow', s.labels, [
      { name: 'Валовый приток', data: s.f.gross_in, color: C.green },
      { name: 'Чистый приток', data: s.f['in'], color: C.gold }
    ]);
  }
  /* ---------- Компоненты ---------- */
  function drawComp(mode) {
    var s = series(mode);
    Charts.bars('chComp', s.labels, [
      { name: 'Капитал (без реинвестиций)', data: s.f.in_eq, color: C.green },
      { name: 'Реинвестированные доходы', data: s.f.in_reinv, color: C.gold },
      { name: 'Долговые инструменты', data: s.f.in_debt, color: C.blue }
    ], { stacked: true });
  }
  var modes = [['y', 'По годам'], ['q', 'Кварталы, 5 лет']];
  F.seg(document.getElementById('segFlow'), modes, 'y', drawFlow);
  F.seg(document.getElementById('segComp'), modes, 'y', drawComp);
  drawFlow('y');
  drawComp('y');

  /* ---------- Доходы ---------- */
  Charts.bars('chInc', Y.map(String), [
    { name: 'Дивиденды', data: INC.y.in_div, color: C.green },
    { name: 'Реинвестированные доходы', data: INC.y.in_reinv, color: C.gold },
    { name: 'Проценты по долгу', data: INC.y.in_int, color: C.blue }
  ], { stacked: true });
  Charts.line('chIncFlow', Y.map(String), [
    { name: 'Доходы иностранных инвесторов', data: INC.y['in'], color: C.gold, width: 2.5 },
    { name: 'Валовый приток', data: g, color: C.green, width: 2.5 },
    { name: 'Чистый приток', data: net, color: C.dark, dash: [5, 4] }
  ]);

  /* ---------- Таблица ---------- */
  var csvRows = [];
  function drawTable(mode) {
    var s = mode === 'y'
      ? { labels: Y.map(String), f: FL.y, i: INC.y }
      : { labels: FL.quarters.map(F.qlong), f: FL.q, i: INC.q };
    var order = s.labels.map(function (_, i) { return i; }).reverse();
    csvRows = [];
    document.getElementById('tbl').innerHTML = order.map(function (i) {
      var r = [s.f.gross_in[i], s.f['in'][i], s.f.in_eq[i], s.f.in_reinv[i], s.f.in_debt[i], s.i['in'][i], s.i.in_div[i], s.f.out[i]];
      csvRows.push([s.labels[i]].concat(r));
      return '<tr><td class="name">' + esc(s.labels[i]) + '</td>' +
        '<td class="num"><strong>' + F.num(r[0]) + '</strong></td>' +
        '<td class="num ' + F.cls(r[1]) + '">' + F.num(r[1]) + '</td>' +
        r.slice(2, 5).map(function (v) { return '<td class="num ' + (v < 0 ? 'neg' : '') + '">' + F.num(v) + '</td>'; }).join('') +
        '<td class="num">' + F.num(r[5]) + '</td><td class="num">' + F.num(r[6]) + '</td><td class="num">' + F.num(r[7]) + '</td></tr>';
    }).join('');
  }
  var tblMode = 'y';
  F.seg(document.getElementById('segTbl'), [['y', 'По годам'], ['q', 'По кварталам']], 'y', function (m) { tblMode = m; drawTable(m); });
  drawTable('y');
  document.getElementById('csv').addEventListener('click', function () {
    Util.downloadCsv(tblMode === 'y' ? 'pii_potoki_po_godam.csv' : 'pii_potoki_po_kvartalam.csv',
      ['Период', 'Валовый приток, млн $', 'Чистый приток', 'Капитал', 'Реинвестированные доходы', 'Долговые инструменты', 'Доходы инвесторов', 'Дивиденды', 'ПИИ за рубеж (чистый отток)'], csvRows);
  });
})();
