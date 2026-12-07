/* ============================================================
   components.js — общая шапка и подвал для всех страниц
   На странице нужны два пустых блока:
     <div id="app-header" data-active="stock"></div>
     <div id="app-footer"></div>
   data-active: index | stock | flows | investors | compare | world
   Чтобы добавить пункт меню — допишите его в массив NAV.
   ============================================================ */
(function () {
  'use strict';

  var NAV = [
    ['index',   'index.html',   'Главная'],
    ['stock',   'stock.html',   'Накопленные ПИИ'],
    ['flows',   'flows.html',   'Потоки и доходы'],
    ['investors', 'investors.html', 'Инвесторы и отрасли'],
    ['compare', 'compare.html', 'Сравнение стран'],
    ['world',   'world.html',   'ПИИ в мире']
  ];

  function header(active) {
    var links = NAV.map(function (n) {
      return '<a href="' + n[1] + '"' + (n[0] === active ? ' aria-current="page"' : '') + '>' + n[2] + '</a>';
    }).join('');
    return '' +
      '<header class="site-header"><div class="container site-header__inner">' +
        '<a class="brand" href="index.html" aria-label="Холдинг «Байтерек» — на главную">' +
          '<img class="brand__logo" src="assets/img/baiterek_logo.png" alt="Холдинг «Байтерек»">' +
          '<span class="brand__sep" aria-hidden="true"></span>' +
          '<span class="brand__prod"><b>Аналитика инвестиций</b>Прямые иностранные инвестиции · РК</span>' +
        '</a>' +
        '<nav class="nav" id="main-nav" aria-label="Основное меню">' + links + '</nav>' +
        '<button class="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="main-nav"><span></span></button>' +
      '</div></header>';
  }

  function footer() {
    return '' +
      '<footer class="site-footer"><div class="container site-footer__inner">' +
        '<span>Источники: <b>Национальный банк РК</b> (прямые инвестиции по направлению вложения) · <b>Всемирный банк</b> (WDI)</span>' +
        '<nav aria-label="Разделы">' +
          NAV.map(function (n) { return '<a href="' + n[1] + '">' + n[2] + '</a>'; }).join('') +
        '</nav>' +
        '<p class="site-footer__note"><b>Дисклеймер.</b> Материалы сайта носят информационно-аналитический характер и не являются официальной позицией АО «НИХ «Байтерек», официальной статистикой или рекомендацией к принятию коммерческих и инвестиционных решений. Данные получены из открытых источников (Национальный банк РК, Всемирный банк) и могут пересматриваться. Часть показателей — расчётные. <a href="index.html#disclaimer">Подробнее</a></p>' +
        '<div class="site-footer__copy">© 2026 АО «НИХ «Байтерек». Все права защищены</div>' +
      '</div></footer>';
  }

  var h = document.getElementById('app-header');
  if (h) {
    h.outerHTML = header(h.getAttribute('data-active'));
    var burger = document.querySelector('.burger');
    var nav = document.getElementById('main-nav');
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', String(open));
    });
  }
  var f = document.getElementById('app-footer');
  if (f) f.outerHTML = footer();
})();
