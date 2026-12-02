/* mat.js — funções matemáticas puras (sem DOM).
 * Vetores são arrays [x, y] ou [x, y, z]. */
var Vetores = (function (g) { return g.Vetores || (g.Vetores = {}); })(
  typeof globalThis !== 'undefined' ? globalThis : window
);

(function (V) {
  'use strict';

  function dot(u, v) {
    var s = 0;
    for (var i = 0; i < u.length; i++) s += u[i] * v[i];
    return s;
  }

  function norma(u) { return Math.sqrt(dot(u, u)); }

  function soma(u, v) { return u.map(function (x, i) { return x + v[i]; }); }

  function sub(u, v) { return u.map(function (x, i) { return x - v[i]; }); }

  function esc(k, u) { return u.map(function (x) { return k * x; }); }

  function cos(u, v) {
    var nu = norma(u), nv = norma(v);
    if (nu === 0 || nv === 0) return NaN;
    return dot(u, v) / (nu * nv);
  }

  function anguloGraus(u, v) {
    var c = cos(u, v);
    if (isNaN(c)) return NaN;
    return Math.acos(Math.min(1, Math.max(-1, c))) * 180 / Math.PI;
  }

  function cruz(u, v) {
    return [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0]
    ];
  }

  function ehOrtogonal(u, v, tol) {
    if (tol === undefined) tol = 1e-9;
    return Math.abs(dot(u, v)) <= tol;
  }

  /* Lê a resposta digitada pelo aluno.
   * Aceita: 4, -4, −4, 1,5, 1.5, -1/3, √14, 2√3, -√14, sqrt(14), raiz(14).
   * Retorna número ou NaN. */
  function parseNumero(str) {
    if (typeof str === 'number') return str;
    if (typeof str !== 'string') return NaN;
    var s = str.trim()
      .replace(/[−–—]/g, '-')   // − – —
      .replace(/\s+/g, '')
      .replace(/,/g, '.')
      .replace(/^\+/, '')
      .toLowerCase()
      .replace(/(sqrt|raiz)\(([^)]*)\)/g, '√$2')
      .replace(/√\(([^)]*)\)/g, '√$1');
    if (s === '') return NaN;

    var num = '\\d+(?:\\.\\d+)?|\\.\\d+';
    var m;

    m = s.match(new RegExp('^-?(?:' + num + ')$'));
    if (m) return Number(s);

    m = s.match(new RegExp('^(-?(?:' + num + '))/(-?(?:' + num + '))$'));
    if (m) {
      var den = Number(m[2]);
      if (den === 0) return NaN;
      return Number(m[1]) / den;
    }

    m = s.match(new RegExp('^(-?)(' + num + ')?\\*?√(' + num + ')$'));
    if (m) {
      var sinal = m[1] === '-' ? -1 : 1;
      var coef = m[2] !== undefined ? Number(m[2]) : 1;
      return sinal * coef * Math.sqrt(Number(m[3]));
    }

    return NaN;
  }

  /* ---------- Formatação (texto, sem DOM) ---------- */

  // Número em pt-BR: vírgula decimal e sinal de menos Unicode.
  function fmt(x, casas) {
    if (typeof x !== 'number' || isNaN(x)) return '—';
    if (casas === undefined) casas = 2;
    var f = Math.pow(10, casas);
    var r = Math.round(x * f) / f;
    if (r === 0) r = 0; // evita "−0"
    var s = String(r).replace('.', ',');
    return s.replace('-', '−');
  }

  // Número entre parênteses se for negativo: usado em contas "3·(−6)".
  function termo(x, casas) {
    var s = fmt(x, casas);
    return x < 0 ? '(' + s + ')' : s;
  }

  function fmtVetor(u, casas) {
    return '(' + u.map(function (x) { return fmt(x, casas); }).join(', ') + ')';
  }

  function mdc(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a;
  }

  // Fração num/den simplificada, como texto.
  function fmtFracao(num, den) {
    if (den === 0) return '—';
    if (den < 0) { num = -num; den = -den; }
    var g = mdc(num, den) || 1;
    num /= g; den /= g;
    if (den === 1) return fmt(num, 0);
    return fmt(num, 0) + '/' + den;
  }

  V.dot = dot;
  V.norma = norma;
  V.soma = soma;
  V.sub = sub;
  V.esc = esc;
  V.cos = cos;
  V.anguloGraus = anguloGraus;
  V.cruz = cruz;
  V.ehOrtogonal = ehOrtogonal;
  V.parseNumero = parseNumero;
  V.fmt = fmt;
  V.termo = termo;
  V.fmtVetor = fmtVetor;
  V.mdc = mdc;
  V.fmtFracao = fmtFracao;
})(Vetores);

if (typeof module !== 'undefined') module.exports = Vetores;
