/* app.js — menu fixo, rolagem e destaque da seção ativa. */
var Vetores = (function (g) { return g.Vetores || (g.Vetores = {}); })(
  typeof globalThis !== 'undefined' ? globalThis : window
);

(function (V) {
  'use strict';

  function iniciarMenu() {
    var menu = document.getElementById('menu');
    var botao = document.getElementById('menu-botao');
    var links = Array.prototype.slice.call(menu.querySelectorAll('a[href^="#"]'));

    // Menu recolhível no celular
    botao.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      botao.setAttribute('aria-expanded', aberto ? 'true' : 'false');
    });
    links.forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('aberto');
        botao.setAttribute('aria-expanded', 'false');
      });
    });

    // Destaque da seção visível
    var secoes = links.map(function (a) { return document.querySelector(a.getAttribute('href')); })
      .filter(Boolean);

    function marcar(id) {
      links.forEach(function (a) {
        var ativo = a.getAttribute('href') === '#' + id;
        a.classList.toggle('ativo', ativo);
        if (ativo) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    }

    function atualizar() {
      var topo = window.innerHeight * 0.3;
      var atual = secoes[0];
      secoes.forEach(function (s) {
        if (s.getBoundingClientRect().top <= topo) atual = s;
      });
      // no fim da página, a última seção fica ativa
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        atual = secoes[secoes.length - 1];
      }
      if (atual) marcar(atual.id);
    }

    var agendado = false;
    window.addEventListener('scroll', function () {
      if (agendado) return;
      agendado = true;
      window.requestAnimationFrame(function () { agendado = false; atualizar(); });
    }, { passive: true });
    window.addEventListener('resize', atualizar);
    atualizar();
  }

  document.addEventListener('DOMContentLoaded', function () {
    iniciarMenu();
    if (V.desafio) V.desafio.iniciar();
    if (V.quiz) V.quiz.iniciar();
  });
})(Vetores);
