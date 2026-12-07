/* ============================================================
   investors.js — страница «Инвесторы и отрасли»
   Данные: FDI.gross (НБРК, валовый приток/отток по странам, отраслям, регионам)
     in.cty.rows: [страна, [годы]]  in.ind.rows: [код, название, родитель, [годы]]  in.reg.rows: [регион, [годы], подстрока]
   ============================================================ */
(function () {
  'use strict';
  var G = window.FDI.gross, C = F.C, esc = Util.esc, nf1 = Util.nf1;
  var HUB = {}; G.hubs.forEach(function (h) { HUB[h] = 1; });
  var PAL = [C.green, C.blue, C.dark, C.violet, C.teal, C.orange, C.pink, C.lime, '#b45309', '#0f766e'];
  var OTHER = '#d5d2cd';

  /* Короткие названия отраслей для графиков (по коду ОКЭД) */
  var SHORT = {
    A: 'Сельское хозяйство', B: 'Горнодобыча', C: 'Обрабатывающая пром.', D: 'Электроэнергия и газ', E: 'Водоснабжение и отходы',
    F: 'Строительство', G: 'Торговля', H: 'Транспорт и склады', I: 'Гостиницы и общепит', J: 'Информация и связь',
    K: 'Финансы и страхование', L: 'Недвижимость', M: 'Проф. и научная деятельность', N: 'Административные услуги',
    O: 'Госуправление', P: 'Образование, здравоохранение', S: 'Прочие услуги', T: 'Домашние хозяйства', U: 'Не классифицировано', Z: 'Не классифицировано'
  };
  function short(r) { return SHORT[r[0]] || r[1]; }

  var Y = G['in'].cty.years, last = Y.length - 1, nq = G['in'].nq;
  var partial = nq > 0 && nq < 4;
  var lastFull = partial ? last - 1 : last;
  function ylabel(i) { return partial && i === last ? (nq === 2 ? 'I пол. ' : nq + ' кв. ') + Y[i] : String(Y[i]); }
  function yi(key, kind, year) { return G[key][kind].years.indexOf(year); }

  document.getElementById('badge').textContent = 'Национальный банк РК · ' + Y[0] + '–' + ylabel(last);

  function val(row, i) { return row[i] == null ? null : row[i]; }
  function hub(name) { return HUB[name] ? ' <span class="badge badge--gold" title="Транзитный финансовый центр">транзит</span>' : ''; }

  /** Круговая: топ-10 положительных + остальные положительные */
  function pie(canvas, legend, items) {
    var pos = items.filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v; });
    var top = pos.slice(0, 10).map(function (x, j) { return { name: x.name, value: Math.round(x.v), color: PAL[j] }; });
    var rest = pos.slice(10).reduce(function (a, x) { return a + x.v; }, 0);
    if (rest > 0) top.push({ name: 'Остальные', value: Math.round(rest), color: OTHER });
    Charts.doughnut(canvas, legend, top, { cutout: '58%' });
  }

  /** Средний за n полных лет до lastFull включительно */
  function avg(vals, years, n) {
    var end = years.indexOf(Y[lastFull]), s = 0, k = 0;
    for (var i = end; i > end - n && i >= 0; i--) { if (vals[i] != null) { s += vals[i]; k++; } }
    return k ? s / k : null;
  }

  /* ---------- KPI ---------- */
  function drawKpis(year) {
    var gi = G['in'], ic = yi('in', 'cty', year), ii = yi('in', 'ind', year), ir = yi('in', 'reg', year);
    var tot = gi.cty.total[ic], prev = ic > 0 ? gi.cty.total[ic - 1] : null;
    var topC = gi.cty.rows.slice().sort(function (a, b) { return (b[1][ic] || 0) - (a[1][ic] || 0); })[0];
    var secs = gi.ind.rows.filter(function (r) { return !r[2]; });
    var topI = secs.slice().sort(function (a, b) { return (b[3][ii] || 0) - (a[3][ii] || 0); })[0];
    var regs = gi.reg.rows.filter(function (r) { return !r[2]; });
    var topR = ir >= 0 ? regs.slice().sort(function (a, b) { return (b[1][ir] || 0) - (a[1][ir] || 0); })[0] : null;
    var isPart = partial && ic === last;
    var cmp = isPart ? null : F.pctChange(prev, tot);
    // мин/макс за всю историю (полные годы)
    var full = gi.cty.total.slice(0, lastFull + 1), mx = 0, mn = 0;
    full.forEach(function (v, i) { if (v > full[mx]) mx = i; if (v < full[mn]) mn = i; });
    F.kpis('kpis', [
      { label: 'Валовый приток · ' + ylabel(ic), value: F.usd(tot), note: isPart ? 'неполный год: ' + nq + ' кв.' : F.pctText(cmp) + ' к ' + Y[ic - 1], tone: isPart ? '' : (cmp >= 0 ? 'pos' : 'neg') },
      { label: 'Крупнейший инвестор', value: topC[0], note: F.usd(topC[1][ic]) + ' · ' + nf1.format(F.share(topC[1][ic], tot)) + '%', tone: 'gold' },
      { label: 'Крупнейшая отрасль', value: short(topI), note: F.usd(topI[3][ii]) + ' · ' + nf1.format(F.share(topI[3][ii], tot)) + '%', tone: 'gold' },
      { label: 'Крупнейший регион', value: topR ? topR[0].replace(' область', ' обл.') : '—', note: topR ? F.usd(topR[1][ir]) + ' · ' + nf1.format(F.share(topR[1][ir], tot)) + '%' : 'данные с 2014 г.', tone: 'gold' },
      { label: 'Мин. / макс. за ' + Y[0] + '–' + Y[lastFull], value: F.usd(full[mn]).replace(' $', '') + ' / ' + F.usd(full[mx]), note: Y[mn] + ' / ' + Y[mx] + ' год' }
    ]);
  }

  /* ---------- Страны ---------- */
  var csvCty = [];
  function drawCountries(year) {
    var gi = G['in'].cty, i = gi.years.indexOf(year), tot = gi.total[i];
    var lab = ylabel(i);
    document.getElementById('subCtyPie').textContent = 'Доля в положительном валовом притоке, ' + lab;
    pie('chCtyPie', 'lgCtyPie', gi.rows.map(function (r) { return { name: r[0], v: r[1][i] || 0 }; }));

    var sorted = gi.rows.slice().sort(function (a, b) { return (b[1][i] || 0) - (a[1][i] || 0); });
    var prevLab = i > 0 ? ylabel(i - 1) : '';
    var head = '<tr><th>#</th><th>Страна</th><th class="num">' + prevLab + '</th><th class="num">' + lab + '</th><th class="num">Δ</th><th class="num">Ср. за 5 лет</th><th>Доля</th></tr>';
    document.getElementById('headCty').innerHTML = head;
    document.getElementById('subCtyTbl').textContent = 'Валовый приток, млн $ · доля от итога ' + F.usd(tot) + ' · среднее за ' + (Y[lastFull] - 4) + '–' + Y[lastFull];
    var top = sorted.slice(0, 15), max = F.share(top[0][1][i], tot);
    csvCty = [];
    document.getElementById('tblCty').innerHTML = top.map(function (r, j) {
      var a = i > 0 ? r[1][i - 1] : null, b = r[1][i], d = a != null && !(partial && i === last) ? b - a : null, av = avg(r[1], gi.years, 5);
      csvCty.push([j + 1, r[0], a, b, av == null ? '' : Math.round(av * 10) / 10]);
      return '<tr><td><span class="rank ' + (['rank--1', 'rank--2', 'rank--3'][j] || '') + '">' + (j + 1) + '</span></td>' +
        '<td class="name"><i class="rk-swatch" style="background:' + (j < 10 ? PAL[j] : OTHER) + '"></i>' + esc(r[0]) + hub(r[0]) + '</td>' +
        '<td class="num">' + F.num(a) + '</td><td class="num"><strong>' + F.num(b) + '</strong></td>' +
        '<td class="num ' + F.cls(d) + '">' + F.signed(d) + '</td><td class="num">' + F.num(av) + '</td>' +
        '<td>' + F.bar(Math.max(F.share(b, tot), 0), max) + '</td></tr>';
    }).join('');

    var neg = sorted.filter(function (r) { return r[1][i] < 0; }).reverse().slice(0, 5);
    document.getElementById('headNeg').innerHTML = '<tr><th>Страна</th><th class="num">' + lab + '</th><th class="num">' + prevLab + '</th><th class="num">Ср. за 5 лет</th></tr>';
    document.getElementById('tblNeg').innerHTML = neg.length ? neg.map(function (r) {
      return '<tr><td class="name">' + esc(r[0]) + hub(r[0]) + '</td><td class="num neg"><strong>' + F.num(r[1][i]) + '</strong></td>' +
        '<td class="num">' + F.num(i > 0 ? r[1][i - 1] : null) + '</td><td class="num">' + F.num(avg(r[1], gi.years, 5)) + '</td></tr>';
    }).join('') : '<tr><td colspan="4" class="empty">В этом периоде отрицательного притока нет.</td></tr>';
  }

  function drawCountryLine() {
    var gi = G['in'].cty, end = gi.years.indexOf(Y[lastFull]), from = Math.max(0, end - 9);
    var sum = function (r) { var s = 0; for (var k = from; k <= end; k++) s += r[1][k] || 0; return s; };
    var top = gi.rows.slice().sort(function (a, b) { return sum(b) - sum(a); }).slice(0, 5);
    document.getElementById('subCtyLine').textContent = 'Топ-5 по сумме за ' + gi.years[from] + '–' + gi.years[end] + ', млн $';
    Charts.line('chCtyLine', gi.years.slice(from, end + 1).map(String), top.map(function (r, j) {
      return { name: r[0], data: r[1].slice(from, end + 1), color: PAL[j], width: 2.5 };
    }));
  }

  /* ---------- Отрасли ---------- */
  var csvInd = [], openSec = {};
  function drawIndustries(year) {
    var gi = G['in'].ind, i = gi.years.indexOf(year), tot = gi.total[i], lab = ylabel(i);
    var secs = gi.rows.filter(function (r) { return !r[2]; });
    document.getElementById('subIndPie').textContent = 'Доля в положительном валовом притоке, ' + lab;
    pie('chIndPie', 'lgIndPie', secs.map(function (r) { return { name: short(r), v: r[3][i] || 0 }; }));

    var srt = secs.filter(function (r) { return r[3][i] != null; }).sort(function (a, b) { return b[3][i] - a[3][i]; });
    // для «лидеров и аутсайдеров» — только отрасли, где были инвестиции
    var ranked = srt.filter(function (r) { return Math.abs(r[3][i]) >= 0.5; });
    document.getElementById('subTopBottom').textContent = 'По валовому притоку, ' + lab + ', млн $';
    var li = function (r, cls) { return '<li><span>' + esc(short(r)) + '</span><b class="' + cls + '">' + F.num(r[3][i]) + '</b></li>'; };
    document.getElementById('topBottom').innerHTML =
      '<div><h4>Больше всего инвестиций</h4><ol class="tb__list">' + ranked.slice(0, 5).map(function (r) { return li(r, 'pos'); }).join('') + '</ol></div>' +
      '<div><h4>Меньше всего</h4><ol class="tb__list">' + ranked.slice(-5).reverse().map(function (r) { return li(r, r[3][i] < 0 ? 'neg' : ''); }).join('') + '</ol></div>';

    var prevLab = i > 0 ? ylabel(i - 1) : '';
    document.getElementById('headInd').innerHTML = '<tr><th>Отрасль</th><th class="num">' + prevLab + '</th><th class="num">' + lab + '</th><th class="num">Δ</th><th class="num">Ср. за 5 лет</th><th>Доля</th></tr>';
    var max = Math.max.apply(null, secs.map(function (r) { return F.share(Math.max(r[3][i] || 0, 0), tot); }));
    csvInd = [];
    function row(r, sub) {
      var a = i > 0 ? r[3][i - 1] : null, b = r[3][i], d = a != null && b != null && !(partial && i === last) ? b - a : null, av = avg(r[3], gi.years, 5);
      csvInd.push([r[0], r[1], a, b, av == null ? '' : Math.round(av * 10) / 10]);
      var kids = !sub && gi.rows.some(function (x) { return x[2] === r[0]; });
      return '<tr' + (sub ? ' class="sub-row"' : (kids ? ' class="is-click" data-sec="' + r[0] + '" tabindex="0"' : '')) + '>' +
        '<td class="cell-name">' + (kids ? '<span class="caret">' + (openSec[r[0]] ? '▾' : '▸') + '</span> ' : '') + esc(sub ? r[1] : short(r)) +
        (sub ? '' : ' <span class="small">' + esc(r[0]) + '</span>') + '</td>' +
        '<td class="num">' + F.num(a) + '</td><td class="num">' + (sub ? F.num(b) : '<strong>' + F.num(b) + '</strong>') + '</td>' +
        '<td class="num ' + F.cls(d) + '">' + F.signed(d) + '</td><td class="num">' + F.num(av) + '</td>' +
        '<td>' + (sub ? '' : F.bar(Math.max(F.share(b || 0, tot), 0), max)) + '</td></tr>';
    }
    document.getElementById('tblInd').innerHTML = srt.concat(secs.filter(function (r) { return r[3][i] == null; })).map(function (r) {
      var h = row(r, false);
      if (openSec[r[0]]) gi.rows.filter(function (x) { return x[2] === r[0]; }).forEach(function (x) { h += row(x, true); });
      return h;
    }).join('') + '<tr class="kz-row"><td class="cell-name"><strong>Всего</strong></td><td class="num">' + F.num(i > 0 ? gi.total[i - 1] : null) +
      '</td><td class="num"><strong>' + F.num(tot) + '</strong></td><td></td><td class="num">' + F.num(avg(gi.total, gi.years, 5)) + '</td><td></td></tr>';
    document.querySelectorAll('#tblInd tr[data-sec]').forEach(function (tr) {
      var fn = function () { var c = tr.getAttribute('data-sec'); openSec[c] = !openSec[c]; drawIndustries(year); };
      tr.addEventListener('click', fn);
      tr.addEventListener('keydown', function (e) { if (e.key === 'Enter') fn(); });
    });
  }

  function drawAverages() {
    var gi = G['in'].ind, secs = gi.rows.filter(function (r) { return !r[2]; });
    var rows = secs.map(function (r) { return { name: short(r), a2: avg(r[3], gi.years, 2), a5: avg(r[3], gi.years, 5), a10: avg(r[3], gi.years, 10) }; })
      .filter(function (r) { return Math.abs(r.a10 || 0) >= 5 || Math.abs(r.a2 || 0) >= 5; })
      .sort(function (a, b) { return (b.a10 || 0) - (a.a10 || 0); });
    var y1 = Y[lastFull];
    document.getElementById('subAvg').textContent = 'По отраслям, млн $ в год · периоды заканчиваются ' + y1 + ' годом';
    Charts.bars('chAvg', rows.map(function (r) { return r.name; }), [
      { name: 'Ср. за 2 года (' + (y1 - 1) + '–' + y1 + ')', data: rows.map(function (r) { return Math.round(r.a2); }), color: C.gold },
      { name: 'Ср. за 5 лет (' + (y1 - 4) + '–' + y1 + ')', data: rows.map(function (r) { return Math.round(r.a5); }), color: C.green },
      { name: 'Ср. за 10 лет (' + (y1 - 9) + '–' + y1 + ')', data: rows.map(function (r) { return Math.round(r.a10); }), color: C.dark }
    ], { horizontal: true });
  }

  /* ---------- Регионы ---------- */
  function drawRegions(year) {
    var gr = G['in'].reg, i = gr.years.indexOf(year);
    if (i < 0) {
      document.getElementById('subReg').textContent = 'Данные по регионам публикуются с ' + gr.years[0] + ' года';
      Charts.bars('chReg', [], [], {});
      return;
    }
    var regs = gr.rows.filter(function (r) { return !r[2] && r[1][i] != null; }).sort(function (a, b) { return b[1][i] - a[1][i]; });
    document.getElementById('subReg').textContent = 'Валовый приток, млн $, ' + ylabel(G['in'].cty.years.indexOf(year));
    Charts.bars('chReg', regs.map(function (r) { return r[0].replace(' область', ' обл.'); }),
      [{ name: 'Валовый приток', data: regs.map(function (r) { return r[1][i]; }), colors: regs.map(function (r) { return r[1][i] >= 0 ? C.green : C.red; }) }],
      { horizontal: true, legend: false });
    var ifc = gr.rows.filter(function (r) { return r[2]; })[0], ast = gr.rows.filter(function (r) { return r[0] === 'г. Астана'; })[0];
    document.getElementById('regNote').textContent = ifc && ast && ifc[1][i] != null
      ? 'Из притока в г. Астана ' + F.usd(ifc[1][i]) + ' приходится на участников МФЦА (Международного финансового центра «Астана»). Отрицательный приток означает, что погашения займов и выплаты превысили новые вложения.'
      : 'Отрицательный приток означает, что погашения займов и выплаты превысили новые вложения.';
  }

  /* ---------- Отток ---------- */
  function drawOutflows(year) {
    var go = G.out, ic = go.cty.years.indexOf(year), ii = go.ind.years.indexOf(year), lab = ylabel(G['in'].cty.years.indexOf(year));
    document.getElementById('subOutPie').textContent = 'Доля в положительном валовом оттоке, ' + lab + ' · всего ' + F.usd(go.cty.total[ic]);
    pie('chOutPie', 'lgOutPie', go.cty.rows.map(function (r) { return { name: r[0], v: r[1][ic] || 0 }; }));
    var secs = go.ind.rows.filter(function (r) { return !r[2] && r[3][ii] != null && Math.abs(r[3][ii]) >= 1; }).sort(function (a, b) { return b[3][ii] - a[3][ii]; }).slice(0, 10);
    document.getElementById('subOutInd').textContent = 'Отрасль казахстанского инвестора, млн $, ' + lab;
    Charts.bars('chOutInd', secs.map(short), [{ name: 'Валовый отток', data: secs.map(function (r) { return r[3][ii]; }), colors: secs.map(function (r) { return r[3][ii] >= 0 ? C.green : C.red; }) }],
      { horizontal: true, legend: false });
  }

  /* ---------- Год ---------- */
  function drawYear(year) {
    drawKpis(year);
    drawCountries(year);
    drawIndustries(year);
    drawRegions(year);
    drawOutflows(year);
  }
  var opts = [];
  for (var k = last; k >= Math.max(0, last - 7); k--) opts.push([String(Y[k]), ylabel(k)]);
  F.seg(document.getElementById('segYear'), opts, String(Y[lastFull]), function (v) { drawYear(+v); });
  drawCountryLine();
  drawAverages();
  drawYear(Y[lastFull]);

  document.getElementById('csvCty').addEventListener('click', function () {
    Util.downloadCsv('pii_investory_po_stranam.csv', ['Место', 'Страна', 'Пред. год, млн $', 'Выбранный год, млн $', 'Ср. за 5 лет'], csvCty);
  });
  document.getElementById('csvInd').addEventListener('click', function () {
    Util.downloadCsv('pii_po_otraslyam.csv', ['Код', 'Отрасль', 'Пред. год, млн $', 'Выбранный год, млн $', 'Ср. за 5 лет'], csvInd);
  });

  document.getElementById('method').innerHTML =
    '<b>Источник и методика.</b> Национальный банк РК, «Валовый приток прямых инвестиций в Казахстан от иностранных прямых инвесторов» (по видам экономической деятельности резидентов, по странам, по регионам) и «Валовый отток прямых инвестиций за границу», ' +
    '<a href="https://nationalbank.kz/ru/news/pryamye-investicii-po-napravleniyu-vlozheniya" target="_blank" rel="noopener">nationalbank.kz</a>. ' +
    'Валовый приток = новые вложения в капитал + реинвестированные доходы + поступления по займам от прямых инвесторов. Он бывает отрицательным, когда доля инвестора в убытках или распределённой сверх прибыли сумме превышает новые вложения. ' +
    'Страна — страна непосредственного инвестора: «транзит» отмечает финансовые центры, через которые часто вкладывают компании из третьих стран. ' +
    (partial ? ylabel(last) + ' — предварительные данные за неполный год. ' : '') + 'Суммы по отраслям, странам и регионам совпадают с итогом потоков на странице «Потоки и доходы».';
})();
