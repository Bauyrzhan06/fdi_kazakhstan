/* ============================================================
   compare.js — страница «Сравнение стран» (Всемирный банк, WDI)
   ============================================================ */
(function () {
  'use strict';
  var W = window.FDI.wb, FL = window.FDI.flows, C = F.C, esc = Util.esc, nf1 = Util.nf1, nf2 = Util.nf2;
  var Y = W.years, CO = W.countries;
  // последний год, за который есть данные по Казахстану
  var n = Y.length - 1;
  while (n > 0 && CO.KAZ.v[n] == null) n--;
  var y = Y[n];

  /* Цвет закреплён за страной (не за местом), Казахстан — золотой */
  // подобрано так, чтобы внутри каждой группы цвета не повторялись
  var COLOR = {
    KAZ: C.gold,
    UZB: '#00803d', KGZ: '#2563eb', TJK: '#7c3aed', TKM: '#db2777',
    RUS: '#003318', BLR: '#0891b2', ARM: '#db2777',
    CHN: '#0891b2', AZE: '#7c3aed', GEO: '#db2777', MNG: '#2563eb', TUR: '#65a30d',
    POL: '#00803d', ROU: '#b45309', CHL: '#d97706', SAU: '#003318', ARE: '#0891b2', IDN: '#db2777', VNM: '#65a30d', UKR: '#6b7280'
  };

  document.getElementById('badge').textContent = 'Всемирный банк · WDI · обновлено ' + W.updated.split('-').reverse().join('.');

  function v(code, i) { return CO[code] ? CO[code].v[i] : null; }
  function sum(code, a, b) { var s = 0; for (var i = a; i <= b; i++) s += v(code, i) || 0; return s; }
  function rankIn(codes, i) {
    var arr = codes.filter(function (c) { return v(c, i) != null; }).sort(function (a, b) { return v(b, i) - v(a, i); });
    return arr;
  }

  /* ---------- KPI ---------- */
  var ca = W.groups[0].codes, i92 = 0;
  var caRank = rankIn(ca, n).indexOf('KAZ') + 1;
  var cum = sum('KAZ', i92, n), caCum = ca.reduce(function (a, c) { return a + sum(c, i92, n); }, 0);
  var w5 = sum('KAZ', n - 4, n) / sum('WLD', n - 4, n) * 100;
  F.kpis('kpis', [
    { label: 'Чистый приток ' + y, value: F.usd(v('KAZ', n)), note: Y[n - 1] + ': ' + F.usd(v('KAZ', n - 1)), tone: v('KAZ', n) >= 0 ? 'pos' : 'neg' },
    { label: 'Место в Центральной Азии', value: caRank + '-е из ' + rankIn(ca, n).length, note: 'по итогам ' + y + ' года', tone: caRank === 1 ? 'pos' : 'neg' },
    { label: 'Накоплено с ' + Y[i92], value: F.usd(cum), note: nf1.format(cum / caCum * 100) + '% притока в ЦА', tone: 'gold' },
    { label: 'Доля в мире, ' + (y - 4) + '–' + y, value: nf2.format(w5) + '%', note: 'от мирового чистого притока' }
  ]);

  /* ---------- Состояние ---------- */
  var group = W.groups[0], from = Y.indexOf(2000);

  function drawLine() {
    var labels = Y.slice(from, n + 1).map(String);
    var codes = group.codes.slice().sort(function (a, b) { return a === 'KAZ' ? -1 : b === 'KAZ' ? 1 : 0; });
    Charts.line('chLine', labels, codes.map(function (c) {
      return { name: CO[c].name, data: CO[c].v.slice(from, n + 1), color: COLOR[c], width: c === 'KAZ' ? 3.5 : 2 };
    }));
  }

  var tblYears = [n - 2, n - 1, n];
  var csvRows = [];
  function drawTable() {
    document.getElementById('tblTitle').textContent = group.name;
    document.getElementById('tblHead').innerHTML = '<tr><th>#</th><th>Страна</th>' +
      tblYears.map(function (i) { return '<th class="num">' + Y[i] + '</th>'; }).join('') +
      '<th class="num">Ср. ' + Y[n - 4] + '–' + y + '</th><th class="num">Сумма с ' + Y[i92] + '</th><th>Доля в группе, ' + y + '</th></tr>';
    var order = rankIn(group.codes, n);
    var pos = order.reduce(function (a, c) { return a + Math.max(v(c, n), 0); }, 0);
    var max = Math.max.apply(null, order.map(function (c) { return F.share(Math.max(v(c, n), 0), pos); }));
    csvRows = [];
    document.getElementById('tbl').innerHTML = order.map(function (c, j) {
      var avg = sum(c, n - 4, n) / 5, all = sum(c, i92, n), sh = F.share(Math.max(v(c, n), 0), pos);
      csvRows.push([CO[c].name].concat(tblYears.map(function (i) { return v(c, i); }), [Math.round(avg), Math.round(all)]));
      return '<tr' + (c === 'KAZ' ? ' class="kz-row"' : '') + '><td><span class="rank ' + (['rank--1', 'rank--2', 'rank--3'][j] || '') + '">' + (j + 1) + '</span></td>' +
        '<td class="name"><i class="rk-swatch" style="background:' + COLOR[c] + '"></i>' + esc(CO[c].name) + '</td>' +
        tblYears.map(function (i) {
          var x = v(c, i);
          return '<td class="num' + (x < 0 ? ' neg' : '') + '">' + (i === n ? '<strong>' + F.num(x) + '</strong>' : F.num(x)) + '</td>';
        }).join('') +
        '<td class="num">' + F.num(avg) + '</td><td class="num">' + F.num(all) + '</td>' +
        '<td>' + F.bar(sh, max) + '</td></tr>';
    }).join('');
  }

  function drawRank() {
    var yrs = []; for (var i = n - 9; i <= n; i++) yrs.push(i);
    var order = rankIn(group.codes, n);
    var S = order.map(function (c) {
      return [CO[c].name, yrs.map(function (i) { var r = rankIn(group.codes, i).indexOf(c); return r >= 0 ? r + 1 : 0; }),
        yrs.map(function (i) { return (v(c, i) || 0) * 1e6; })];
    });
    document.getElementById('rankSub').textContent = group.name + ' · место по чистому притоку, ' + Y[yrs[0]] + '–' + y;
    var host = document.getElementById('rank');
    host.innerHTML = '';
    host.appendChild(Util.rankChart(S, yrs.map(function (i) { return "'" + String(Y[i]).slice(2); }), { top: Math.min(5, S.length), head: 'Страна', colors: order.map(function (c) { return COLOR[c]; }) }));
  }

  function drawShare() {
    var items = group.codes.map(function (c) { return { name: CO[c].name, value: Math.round(sum(c, n - 4, n)), color: COLOR[c] }; })
      .filter(function (i) { return i.value > 0; }).sort(function (a, b) { return b.value - a.value; });
    document.getElementById('shareSub').textContent = group.name + ' · чистый приток ' + Y[n - 4] + '–' + y;
    Charts.doughnut('chShare', 'lgShare', items, { cutout: '62%' });
  }

  function drawAll() { drawLine(); drawTable(); drawRank(); drawShare(); }

  F.seg(document.getElementById('segGroup'), W.groups.map(function (g) { return [g.id, g.name]; }), group.id, function (id) {
    group = W.groups.filter(function (g) { return g.id === id; })[0];
    drawAll();
  });
  F.seg(document.getElementById('segPeriod'), [['2000', 'С 2000'], ['1992', 'С 1992'], ['2015', 'С 2015']], '2000', function (yy) {
    from = Y.indexOf(+yy);
    drawLine();
  });
  drawAll();

  /* ---------- История Казахстана ---------- */
  var kzv = CO.KAZ.v.slice(0, n + 1);
  Charts.bars('chKz', Y.slice(0, n + 1).map(String), [{ name: 'Чистый приток', data: kzv, colors: kzv.map(function (x) { return x >= 0 ? C.gold : C.red; }) }], { legend: false });
  var wsh = Y.slice(0, n + 1).map(function (_, i) { return v('WLD', i) ? Math.round(v('KAZ', i) / v('WLD', i) * 10000) / 100 : null; });
  Charts.line('chWorld', Y.slice(0, n + 1).map(String), [{ name: 'Доля Казахстана', data: wsh, color: C.gold, fill: true, width: 2.5 }],
    { legend: false, unit: '%', axis: function (x) { return nf1.format(x) + '%'; } });

  /* ---------- Методика ---------- */
  var nb = FL.y['in'][FL.years.indexOf(y)];
  document.getElementById('method').innerHTML =
    '<b>О методике.</b> Всемирный банк (показатель BX.KLT.DINV.CD.WD) показывает ПИИ по принципу активов и обязательств. ' +
    'Национальный банк РК на страницах «Накопленные ПИИ» и «Потоки и доходы» — по направлению вложения. Поэтому цифры по Казахстану могут расходиться. ' +
    'Например, ' + y + ': WB — ' + esc(F.usd(v('KAZ', n))) + ', НБРК — ' + esc(F.usd(nb)) + '. ' +
    'Данные по Казахстану Всемирный банк тоже получает от НБРК, но может отражать более раннюю редакцию.';

  document.getElementById('csv').addEventListener('click', function () {
    Util.downloadCsv('pii_sravnenie_' + group.id + '.csv',
      ['Страна'].concat(tblYears.map(function (i) { return String(Y[i]) + ', млн $'; }), ['Среднее ' + Y[n - 4] + '–' + y, 'Сумма с ' + Y[i92]]), csvRows);
  });
})();
