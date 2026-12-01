/* ============================================================
   stock.js — страница «Накопленные ПИИ» (позиция на конец периода)
   ============================================================ */
(function () {
  'use strict';
  var P = window.FDI.pos, C = F.C, esc = Util.esc, nf1 = Util.nf1;
  var n = P.dates.length - 1, last = P.dates[n];
  var yearAgo = P.dates.indexOf((+last.slice(0, 4) - 1) + last.slice(4));
  var ends = F.yearEnds(P.dates);

  document.getElementById('badge').textContent = 'Национальный банк РК · на ' + F.dshort(last);

  /* ---------- KPI ---------- */
  var dIn = F.pctChange(P['in'][yearAgo], P['in'][n]);
  var eqShare = F.share(P.in_eq[n], P['in'][n]);
  F.kpis('kpis', [
    { label: 'ПИИ в Казахстан', value: F.usd(P['in'][n]), note: F.pctText(dIn) + ' за год', tone: dIn >= 0 ? 'pos' : 'neg' },
    { label: 'Капитал', value: F.usd(P.in_eq[n]), note: nf1.format(eqShare) + '% позиции', tone: 'gold' },
    { label: 'Долговые инструменты', value: F.usd(P.in_debt[n]), note: nf1.format(100 - eqShare) + '% позиции' },
    { label: 'ПИИ Казахстана за рубеж', value: F.usd(P.out[n]), note: F.pctText(F.pctChange(P.out[yearAgo], P.out[n])) + ' за год', tone: P.out[n] >= P.out[yearAgo] ? 'pos' : 'neg' },
    { label: 'Чистая позиция', value: F.usd(P.net[n]), note: 'иностранцы вложили больше', tone: 'neg' }
  ]);

  /* ---------- Главное ---------- */
  var peak = 0;
  P['in'].forEach(function (v, i) { if (v > P['in'][peak]) peak = i; });
  var i2015 = P.dates.indexOf('2015-01-01'), i2006 = P.dates.indexOf('2006-01-01');
  var ratio = P['in'][n] / P.out[n];
  var cagr10 = i2015 >= 0 ? (Math.pow(P['in'][n] / P['in'][i2015], 1 / ((n - i2015) / 4)) - 1) * 100 : null;
  var cagr0 = (Math.pow(P['in'][i2015] / P['in'][i2006], 1 / 9) - 1) * 100;
  document.getElementById('insights').innerHTML = [
    ['', 'Рост почти остановился',
      'С 2006 по 2015 год позиция росла в среднем на ' + nf1.format(cagr0) + '% в год, а после 2015 года — лишь на ' + nf1.format(cagr10) +
      '% в год. Максимум: ' + F.usd(P['in'][peak]) + ' на ' + F.dshort(P.dates[peak]) + '.'],
    ['insight--gold', 'Капитал вырос до половины',
      'Доля участия в капитале выросла с ' + nf1.format(F.share(P.in_eq[i2015], P['in'][i2015])) + '% (2015) до ' + nf1.format(eqShare) +
      '%. Остальное — займы от материнских и сестринских компаний.'],
    ['insight--red', 'Входящих ПИИ в ' + nf1.format(ratio) + ' раза больше исходящих',
      'Казахстанские компании держат за рубежом ' + F.usd(P.out[n]) + ' прямых инвестиций. Поэтому чистая позиция страны — ' +
      F.usd(P.net[n]) + ': Казахстан в первую очередь получатель капитала.']
  ].map(function (x) {
    return '<div class="insight ' + x[0] + '"><h3>' + esc(x[1]) + '</h3><p>' + esc(x[2]) + '</p></div>';
  }).join('');

  /* ---------- Динамика ---------- */
  function drawPos(mode) {
    var idx = mode === 'year' ? ends.concat(ends[ends.length - 1] === n ? [] : [n]) : P.dates.map(function (_, i) { return i; });
    var pick = function (arr) { return idx.map(function (i) { return arr[i]; }); };
    var labels = idx.map(function (i) { return mode === 'year' ? (P.dates[i].slice(5) === '01-01' ? P.dates[i].slice(0, 4) : F.dshort(P.dates[i])) : F.dshort(P.dates[i]); });
    Charts.line('chPos', labels, [
      { name: 'ПИИ в Казахстан', data: pick(P['in']), color: C.green, fill: true, width: 2.5 },
      { name: 'в т. ч. капитал', data: pick(P.in_eq), color: C.gold },
      { name: 'ПИИ Казахстана за рубеж', data: pick(P.out), color: C.dark }
    ]);
  }
  F.seg(document.getElementById('segView'), [['q', 'Поквартально'], ['year', 'На 1 января']], 'q', drawPos);
  drawPos('q');

  /* ---------- Структура ---------- */
  document.getElementById('structSub').textContent = 'Позиция на ' + F.dshort(last) + ', млн $';
  Charts.doughnut('chStruct', 'lgStruct', [
    { name: 'Участие в капитале', value: P.in_eq[n], color: C.green },
    { name: 'Долговые инструменты (нетто)', value: P.in_debt[n], color: C.gold }
  ]);

  /* ---------- Изменение за год ---------- */
  var yrs = [], dv = [];
  for (var k = 1; k < ends.length; k++) {
    yrs.push(P.dates[ends[k - 1]].slice(0, 4));
    dv.push(Math.round(P['in'][ends[k]] - P['in'][ends[k - 1]]));
  }
  Charts.bars('chDelta', yrs, [{ name: 'Изменение позиции', data: dv, colors: dv.map(function (v) { return v >= 0 ? C.green : C.red; }) }], { legend: false });

  /* ---------- Капитал и долг ---------- */
  Charts.bars('chEqDebt', ends.map(function (i) { return P.dates[i].slice(0, 4); }), [
    { name: 'Капитал', data: ends.map(function (i) { return P.in_eq[i]; }), color: C.green },
    { name: 'Долговые инструменты', data: ends.map(function (i) { return P.in_debt[i]; }), color: C.gold }
  ], { stacked: true });

  /* ---------- Таблица ---------- */
  var rowsIdx = ends.slice().reverse();
  if (rowsIdx[0] !== n) rowsIdx.unshift(n);
  var csvRows = [];
  document.getElementById('tbl').innerHTML = rowsIdx.map(function (i) {
    var prev = P.dates.indexOf((+P.dates[i].slice(0, 4) - 1) + P.dates[i].slice(4));
    var d = prev >= 0 ? P['in'][i] - P['in'][prev] : null;
    var sh = F.share(P.in_eq[i], P['in'][i]);
    csvRows.push([F.dshort(P.dates[i]), P['in'][i], P.in_eq[i], P.in_debt[i], d == null ? '' : Math.round(d * 10) / 10, P.out[i], P.net[i]]);
    return '<tr' + (i === n ? ' class="kz-row"' : '') + '><td class="name">' + F.dshort(P.dates[i]) + '</td>' +
      '<td class="num"><strong>' + F.num(P['in'][i]) + '</strong></td>' +
      '<td class="num">' + F.num(P.in_eq[i]) + '</td><td class="num">' + F.num(P.in_debt[i]) + '</td>' +
      '<td class="num ' + F.cls(d) + '">' + F.signed(d) + '</td>' +
      '<td class="num">' + F.num(P.out[i]) + '</td><td class="num">' + F.num(P.net[i]) + '</td>' +
      '<td>' + F.bar(sh, 100) + '</td></tr>';
  }).join('');
  document.getElementById('csv').addEventListener('click', function () {
    Util.downloadCsv('pii_pozitsiya.csv', ['Дата', 'ПИИ в Казахстан, млн $', 'Капитал', 'Долг', 'Изменение за год', 'ПИИ за рубеж', 'Нетто'], csvRows);
  });
})();
