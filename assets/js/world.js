/* ============================================================
   world.js — страница «ПИИ в мире» (API Всемирного банка)
   W.econ: [ISO3, ISO2, название (англ.), регион, приток[годы], отток[годы]]
   ============================================================ */
(function () {
  'use strict';
  var W = window.FDI.world, C = F.C, esc = Util.esc, nf1 = Util.nf1;
  var Y = W.years;

  /* ---------- Названия стран по-русски (стандарт браузера + уточнения) ---------- */
  var RU = {
    US: 'США', GB: 'Великобритания', AE: 'ОАЭ', HK: 'Гонконг (Китай)', MO: 'Макао (Китай)', KR: 'Республика Корея',
    KP: 'КНДР', VG: 'Британские Виргинские о-ва', KY: 'Каймановы о-ва', CD: 'ДР Конго', CG: 'Конго',
    RU: 'Россия', CZ: 'Чехия', XK: 'Косово', PS: 'Палестина', TR: 'Турция', MK: 'Северная Македония'
  };
  var dn = null;
  try { dn = new Intl.DisplayNames(['ru'], { type: 'region' }); } catch (e) { /* старый браузер */ }
  function name(e) {
    if (RU[e[1]]) return RU[e[1]];
    try { var s = dn && dn.of(e[1]); if (s && s !== e[1]) return s; } catch (e2) { /* нет кода */ }
    return e[2];
  }
  var REG = {
    EAS: 'Восточная Азия и Тихий океан', ECS: 'Европа и Центральная Азия', LCN: 'Латинская Америка и Карибы',
    MEA: 'Ближний Восток и Северная Африка', NAC: 'Северная Америка', SAS: 'Южная Азия', SSF: 'Африка южнее Сахары'
  };
  var REG_COLOR = { EAS: C.green, ECS: C.blue, NAC: C.dark, LCN: C.orange, MEA: C.violet, SAS: C.teal, SSF: C.pink };
  /* Транзитные финансовые центры: большая часть потоков идёт через холдинги и SPV, а не в реальную экономику */
  var HUB = { VGB: 1, CYM: 1, BMU: 1, BHS: 1, LUX: 1, NLD: 1, MLT: 1, CYP: 1, MUS: 1, JEY: 1, GGY: 1, IMN: 1 };

  var E = W.econ.map(function (e) { return { iso3: e[0], name: name(e), region: e[3], v: { 'in': e[4], out: e[5] } }; });
  var byIso = {}; E.forEach(function (e) { byIso[e.iso3] = e; });

  /* Цвета по месту в топ-10 (одинаковые в диаграмме и в таблице раздела); Казахстан — золотой */
  var PAL = [C.green, C.blue, C.dark, C.violet, C.teal, C.orange, C.pink, C.lime, '#b45309', '#0f766e'];
  function color(iso, j) { return iso === 'KAZ' ? C.gold : (j < 10 ? PAL[j] : '#d5d2cd'); }

  // последний год, где есть мировые данные
  var yi = Y.length - 1;
  while (yi > 0 && W.world['in'][yi] == null) yi--;
  document.getElementById('badge').textContent = 'Всемирный банк · WDI · обновлено ' + W.updated.split('-').reverse().join('.');

  function ranked(key, i) {
    return E.filter(function (e) { return e.v[key][i] != null; })
      .sort(function (a, b) { return b.v[key][i] - a.v[key][i]; });
  }
  function hubMark(e) { return HUB[e.iso3] ? ' <span class="badge badge--gold" title="Транзитный финансовый центр">транзит</span>' : ''; }

  /* ---------- KPI ---------- */
  function drawKpis(i) {
    var wi = W.world['in'], wo = W.world.out;
    var inR = ranked('in', i), outR = ranked('out', i);
    var kzPos = inR.map(function (e) { return e.iso3; }).indexOf('KAZ') + 1;
    var dIn = F.pctChange(wi[i - 1], wi[i]);
    F.kpis('kpis', [
      { label: 'Мировой приток ПИИ ' + Y[i], value: F.usd(wi[i]), note: i > 0 ? F.pctText(dIn) + ' к ' + Y[i - 1] : '', tone: dIn >= 0 ? 'pos' : 'neg' },
      { label: 'Мировой отток ПИИ ' + Y[i], value: F.usd(wo[i]), note: i > 0 ? F.pctText(F.pctChange(wo[i - 1], wo[i])) + ' к ' + Y[i - 1] : '', tone: wo[i] >= wo[i - 1] ? 'pos' : 'neg' },
      { label: 'Крупнейший инвестор', value: outR[0].name, note: F.usd(outR[0].v.out[i]) + ' · ' + nf1.format(F.share(outR[0].v.out[i], wo[i])) + '% мира', tone: 'gold' },
      { label: 'Крупнейший получатель', value: inR[0].name, note: F.usd(inR[0].v['in'][i]) + ' · ' + nf1.format(F.share(inR[0].v['in'][i], wi[i])) + '% мира', tone: 'gold' },
      { label: 'Казахстан в мире', value: kzPos ? kzPos + '-е место' : '—', note: 'по притоку ПИИ из ' + inR.length + ' экономик' + (byIso.KAZ ? ' · ' + F.usd(byIso.KAZ.v['in'][i]) : ''), tone: byIso.KAZ && byIso.KAZ.v['in'][i] < 0 ? 'neg' : '' }
    ]);
  }

  /* ---------- Круговые: топ-10 + остальные (доля в мировом итоге) ---------- */
  function pie(canvas, legend, key, i) {
    var top = ranked(key, i).slice(0, 10);
    var items = top.map(function (e, j) { return { name: e.name, value: Math.round(e.v[key][i]), color: color(e.iso3, j) }; });
    var rest = W.world[key][i] - top.reduce(function (a, e) { return a + e.v[key][i]; }, 0);
    if (rest > 0) items.push({ name: 'Остальные страны', value: Math.round(rest), color: '#d5d2cd' });
    Charts.doughnut(canvas, legend, items, { cutout: '58%' });
  }

  function regionPie(i) {
    var items = W.regions.filter(function (r) { return r[2][i] > 0; })
      .map(function (r) { return { name: REG[r[0]] || r[1], value: Math.round(r[2][i]), color: REG_COLOR[r[0]] }; })
      .sort(function (a, b) { return b.value - a.value; });
    Charts.doughnut('chRegPie', 'lgRegPie', items, { cutout: '58%' });
    document.getElementById('subRegPie').textContent = 'Чистый приток ПИИ по регионам, ' + Y[i] + ' · доля в сумме регионов';
  }

  function regionBars(i) {
    var R = W.regions.slice().sort(function (a, b) { return (b[3][i] || 0) - (a[3][i] || 0); });
    var SHORT = { EAS: ['Вост. Азия', 'и Тих. океан'], ECS: ['Европа', 'и Центр. Азия'], NAC: ['Северная', 'Америка'], LCN: ['Латинская', 'Америка'],
      MEA: ['Бл. Восток', 'и Сев. Африка'], SAS: ['Южная', 'Азия'], SSF: ['Африка', 'юж. Сахары'] };
    Charts.bars('chRegions', R.map(function (r) { return SHORT[r[0]] || r[1]; }), [
      { name: 'Отток (инвестируют)', data: R.map(function (r) { return r[3][i]; }), color: C.green },
      { name: 'Приток (получают)', data: R.map(function (r) { return r[2][i]; }), color: C.gold }
    ], { allLabels: true });
  }

  /* ---------- Таблицы ---------- */
  var csv = { 'in': [], out: [] };
  function table(key, i) {
    var other = key === 'in' ? 'out' : 'in';
    var head = document.getElementById(key === 'in' ? 'headIn' : 'headOut');
    var body = document.getElementById(key === 'in' ? 'tblIn' : 'tblOut');
    var label = key === 'in' ? 'Приток' : 'Отток';
    head.innerHTML = '<tr><th>#</th><th>Страна</th><th class="num">' + label + ' ' + (Y[i - 1] || '') + '</th><th class="num">' + label + ' ' + Y[i] +
      '</th><th class="num">Δ</th><th class="num">' + (key === 'in' ? 'Отток' : 'Приток') + ' ' + Y[i] + '</th><th>Доля в мире</th></tr>';
    var all = ranked(key, i), top = all.slice(0, 20);
    var kz = all.map(function (e) { return e.iso3; }).indexOf('KAZ');
    var rows = top.map(function (e, j) { return [e, j]; });
    if (kz >= 20) rows.push([byIso.KAZ, kz]);
    var tot = W.world[key][i], max = F.share(top[0].v[key][i], tot);
    csv[key] = [];
    body.innerHTML = rows.map(function (r) {
      var e = r[0], j = r[1], a = i > 0 ? e.v[key][i - 1] : null, b = e.v[key][i];
      var d = a != null ? b - a : null;
      csv[key].push([j + 1, e.name, a, b, e.v[other][i], Math.round(F.share(b, tot) * 10) / 10]);
      return (j >= 20 ? '<tr><td colspan="7" class="small">…</td></tr>' : '') +
        '<tr' + (e.iso3 === 'KAZ' ? ' class="kz-row"' : '') + '><td><span class="rank ' + (['rank--1', 'rank--2', 'rank--3'][j] || '') + '">' + (j + 1) + '</span></td>' +
        '<td class="name"><i class="rk-swatch" style="background:' + color(e.iso3, j) + '"></i>' + esc(e.name) + hubMark(e) + '</td>' +
        '<td class="num">' + F.num(a) + '</td><td class="num"><strong>' + F.num(b) + '</strong></td>' +
        '<td class="num ' + F.cls(d) + '">' + F.signed(d) + '</td>' +
        '<td class="num">' + F.num(e.v[other][i]) + '</td>' +
        '<td>' + (b > 0 ? F.bar(F.share(b, tot), max) : '<span class="small">—</span>') + '</td></tr>';
    }).join('');
    document.getElementById(key === 'in' ? 'subInTbl' : 'subOutTbl').textContent =
      (key === 'in' ? 'Чистый приток' : 'Чистый отток') + ' ПИИ, млн $, ' + Y[i] + ' · доля — от мирового итога ' + F.usd(tot);
  }

  /* ---------- Поиск страны ---------- */
  var findYears = [];
  for (var k = Math.max(0, Y.length - 6); k < Y.length; k++) findYears.push(k);
  document.getElementById('headFind').innerHTML = '<tr><th>Страна</th><th>Показатель</th>' + findYears.map(function (k) { return '<th class="num">' + Y[k] + '</th>'; }).join('') + '</tr>';
  function drawFind(q) {
    q = (q || '').trim().toLowerCase();
    var list = q ? E.filter(function (e) { return e.name.toLowerCase().indexOf(q) >= 0 || e.iso3.toLowerCase() === q; }).slice(0, 8) : [byIso.KAZ];
    document.getElementById('tblFind').innerHTML = list.length ? list.map(function (e) {
      return ['in', 'out'].map(function (key, m) {
        return '<tr' + (e.iso3 === 'KAZ' ? ' class="kz-row"' : '') + '>' + (m === 0 ? '<td class="name" rowspan="2">' + esc(e.name) + hubMark(e) + '</td>' : '') +
          '<td class="small">' + (key === 'in' ? 'Приток' : 'Отток') + '</td>' +
          findYears.map(function (k) { var x = e.v[key][k]; return '<td class="num' + (x < 0 ? ' neg' : '') + '">' + F.num(x) + '</td>'; }).join('') + '</tr>';
      }).join('');
    }).join('') : '<tr><td colspan="8" class="empty">Ничего не найдено.</td></tr>';
  }
  document.getElementById('find').addEventListener('input', function (e) { drawFind(e.target.value); });
  drawFind('');

  /* ---------- Мировая динамика ---------- */
  Charts.line('chWorld', Y.map(String), [
    { name: 'Мировой приток ПИИ', data: W.world['in'], color: C.gold, width: 2.5 },
    { name: 'Мировой отток ПИИ', data: W.world.out, color: C.green, width: 2.5 }
  ]);

  /* ---------- Год ---------- */
  function drawYear(i) {
    drawKpis(i);
    document.getElementById('subOutPie').textContent = 'Доля в мировом оттоке ПИИ, ' + Y[i];
    document.getElementById('subInPie').textContent = 'Доля в мировом притоке ПИИ, ' + Y[i];
    pie('chOutPie', 'lgOutPie', 'out', i);
    pie('chInPie', 'lgInPie', 'in', i);
    regionPie(i);
    regionBars(i);
    table('out', i);
    table('in', i);
  }
  var yearOpts = [];
  for (var q = yi; q >= Math.max(1, yi - 5); q--) yearOpts.push([String(q), String(Y[q])]);
  F.seg(document.getElementById('segYear'), yearOpts, String(yi), function (v) { drawYear(+v); });
  drawYear(yi);

  document.getElementById('csvOut').addEventListener('click', function () {
    Util.downloadCsv('pii_mir_investory.csv', ['Место', 'Страна', 'Отток пред. год, млн $', 'Отток, млн $', 'Приток, млн $', 'Доля в мире, %'], csv.out);
  });
  document.getElementById('csvIn').addEventListener('click', function () {
    Util.downloadCsv('pii_mir_poluchateli.csv', ['Место', 'Страна', 'Приток пред. год, млн $', 'Приток, млн $', 'Отток, млн $', 'Доля в мире, %'], csv['in']);
  });

  document.getElementById('method').innerHTML =
    '<b>Источник и методика.</b> Всемирный банк, World Development Indicators: «Foreign direct investment, net inflows» (BX.KLT.DINV.CD.WD) и «net outflows» (BM.KLT.DINV.CD.WD), текущие доллары США, платёжный баланс (МВФ, BPM6). ' +
    'Отток — чистые вложения резидентов страны в зарубежные предприятия, приток — чистые вложения нерезидентов в страну; значения бывают отрицательными (изъятие капитала). ' +
    'Пометка «транзит» — финансовые центры, через которые проходят вложения холдингов и SPV; конечный инвестор там часто из другой страны. ' +
    'Цифры могут отличаться от <a href="https://unctad.org/publication/world-investment-report-2026-international-investment-turbulent-era" target="_blank" rel="noopener">World Investment Report 2026 (ЮНКТАД)</a>: ЮНКТАД исключает часть транзитных потоков и использует направленный принцип.';
})();
