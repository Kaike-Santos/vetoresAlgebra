/* storage.js — progresso salvo no navegador (localStorage).
 * Tudo dentro de try/catch: em modo privado ou com o armazenamento
 * bloqueado, o site continua funcionando, só não lembra o progresso. */
var Vetores = (function (g) { return g.Vetores || (g.Vetores = {}); })(
  typeof globalThis !== 'undefined' ? globalThis : window
);

(function (V) {
  'use strict';
  var PREFIXO = 'vetores-param:';

  function ler(chave, padrao) {
    try {
      var s = window.localStorage.getItem(PREFIXO + chave);
      return s === null ? padrao : JSON.parse(s);
    } catch (e) {
      return padrao;
    }
  }

  function gravar(chave, valor) {
    try {
      window.localStorage.setItem(PREFIXO + chave, JSON.stringify(valor));
      return true;
    } catch (e) {
      return false;
    }
  }

  function remover(chave) {
    try { window.localStorage.removeItem(PREFIXO + chave); } catch (e) { /* ignora */ }
  }

  V.storage = { ler: ler, gravar: gravar, remover: remover };
})(Vetores);
