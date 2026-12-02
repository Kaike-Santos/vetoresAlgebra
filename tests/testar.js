/* Rode com:  node tests/testar.js
 * Confere o módulo matemático e, para cada gerador, 2000 sementes. */
'use strict';
var path = require('path');
var V = require(path.join(__dirname, '..', 'js', 'mat.js'));
require(path.join(__dirname, '..', 'js', 'geradores.js'));

var falhas = [];
var casos = 0;

function checar(cond, msg) {
  casos++;
  if (!cond) falhas.push(msg);
}
function perto(a, b, tol) { return Math.abs(a - b) <= (tol === undefined ? 1e-9 : tol); }

/* ---------- mat.js: casos feitos à mão ---------- */
checar(V.dot([2, -1, 3], [1, 4, 0]) === -2, 'dot([2,-1,3],[1,4,0]) deveria ser -2');
checar(V.dot([3, 2], [4, -6]) === 0, 'dot([3,2],[4,-6]) deveria ser 0');
checar(V.norma([3, 4]) === 5, 'norma([3,4]) deveria ser 5');
checar(perto(V.norma([1, 2, 3]), Math.sqrt(14)), 'norma([1,2,3]) deveria ser √14');
checar(String(V.soma([1, 2, 3], [4, 5, 6])) === '5,7,9', 'soma');
checar(String(V.sub([1, 2, 3], [4, 5, 6])) === '-3,-3,-3', 'sub');
checar(String(V.esc(2, [1, -2])) === '2,-4', 'esc');
checar(perto(V.cos([1, 0], [0, 1]), 0), 'cos de vetores ortogonais');
checar(perto(V.anguloGraus([1, 3], [2, 1]), 45), 'ângulo entre (1,3) e (2,1) deveria ser 45°');
checar(perto(V.anguloGraus([1, 3], [2, -4]), 135), 'ângulo entre (1,3) e (2,-4) deveria ser 135°');
checar(perto(V.anguloGraus([1, 1], [2, 2]), 0, 1e-5),'ângulo de vetores paralelos (clamp do acos)');
checar(isNaN(V.anguloGraus([0, 0], [1, 2])), 'ângulo com vetor nulo deveria ser NaN');
checar(String(V.cruz([1, 0, 0], [0, 1, 0])) === '0,0,1', 'cruz(i, j) = k');
checar(V.ehOrtogonal([3, 2], [4, -6]), 'ehOrtogonal cena 1 do desafio');
checar(!V.ehOrtogonal([3, 2], [4.1, -6]), 'ehOrtogonal falso');
// Aplicações (seção 4.2)
checar(V.dot([2, -1, -1], [3, 4, 2]) === 0, 'aplicação 1: F·d = 0 com a = −1');
checar(V.dot([4, 3, 0], [-3, 4, 5]) === 0, 'aplicação 2: AB·AC = 0 com m = 4');
// Desafio
checar(V.dot([6, 2, -4], [3, 1 - 6, 2]) === 0, 'desafio cena 3: a = 6 dá u·v = 0');

// parseNumero
var p = V.parseNumero;
checar(perto(p('−1/3'), -1 / 3), "parseNumero('−1/3')");
checar(perto(p('-1/3'), -1 / 3), "parseNumero('-1/3')");
checar(p('1,5') === 1.5, "parseNumero('1,5')");
checar(p('1.5') === 1.5, "parseNumero('1.5')");
checar(perto(p('√14'), Math.sqrt(14)), "parseNumero('√14')");
checar(perto(p('-√14'), -Math.sqrt(14)), "parseNumero('-√14')");
checar(perto(p('2√3'), 2 * Math.sqrt(3)), "parseNumero('2√3')");
checar(perto(p('sqrt(14)'), Math.sqrt(14)), "parseNumero('sqrt(14)')");
checar(p(' 4 ') === 4, "parseNumero(' 4 ')");
checar(p('−4') === -4, "parseNumero('−4')");
checar(p('+7') === 7, "parseNumero('+7')");
checar(isNaN(p('')), "parseNumero('') é NaN");
checar(isNaN(p('abc')), "parseNumero('abc') é NaN");
checar(isNaN(p('1/0')), "parseNumero('1/0') é NaN");
checar(isNaN(p('1,2,3')), "parseNumero('1,2,3') é NaN");

// Formatação
checar(V.fmt(-6, 0) === '−6', 'fmt usa sinal de menos Unicode');
checar(V.fmt(1.5) === '1,5', 'fmt usa vírgula');
checar(V.fmtFracao(-8, 2) === '−4', 'fmtFracao(-8, 2)');
checar(V.fmtFracao(3, -6) === '−1/2', 'fmtFracao(3, -6)');
checar(V.exprLinear(-12, 3) === '−12 + 3a', 'exprLinear(-12, 3)');
checar(V.exprLinear(1, -1) === '1 − a', 'exprLinear(1, -1)');
checar(V.exprQuadratica(1, 3, -4) === 'a² + 3a − 4', 'exprQuadratica(1, 3, -4)');

/* ---------- Geradores ---------- */
var SEMENTES = 2000;
var MAIOR_PORQUE = 0; // ≤ 72 caracteres ≈ 2 linhas numa tela de 360 px
var TEXTO_RUIM = /NaN|undefined|null|Infinity|\[object/;

function dentroDoIntervalo(u) {
  return u.every(function (x) { return Number.isInteger(x) && Math.abs(x) <= 6; });
}

function verificarCampos(q, id) {
  checar(typeof q.subtema === 'string', id + ': subtema');
  checar(q.tipo === 'numero' || q.tipo === 'escolha', id + ': tipo');
  checar(typeof q.enunciado === 'string' && q.enunciado.length > 0 && !TEXTO_RUIM.test(q.enunciado), id + ': enunciado inválido: ' + q.enunciado);
  checar(Array.isArray(q.passos) && q.passos.length > 0, id + ': passos vazio');
  (q.passos || []).forEach(function (s, i) {
    checar(typeof s === 'string' && s.length > 0 && !TEXTO_RUIM.test(s), id + ': passo ' + i + ' inválido: ' + s);
  });
  checar(typeof q.explicacao === 'string' && q.explicacao.length > 0, id + ': explicacao');
  // feedback de acerto: curto (1 a 2 linhas) e sem lixo
  var porque = typeof q.porque === 'string' ? q.porque.replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '_') : '';
  MAIOR_PORQUE = Math.max(MAIOR_PORQUE, porque.length);
  checar(porque.length > 0 && porque.length <= 72 &&!TEXTO_RUIM.test(porque), id + ': porque inválido (' + porque.length + ' car.): ' + porque);
  checar(typeof q.respostaTexto === 'string' && !TEXTO_RUIM.test(q.respostaTexto), id + ': respostaTexto');
  checar(Array.isArray(q.diagnosticos), id + ': diagnosticos');
  q.diagnosticos.forEach(function (d, i) {
    checar(typeof d.teste === 'function' && typeof d.dica === 'string' && !TEXTO_RUIM.test(d.dica), id + ': diagnóstico ' + i);
    // um diagnóstico nunca pode disparar na resposta certa
    checar(!d.teste(q.resposta), id + ': diagnóstico ' + i + ' dispara na resposta certa');
  });
  if (q.tipo === 'numero') {
    checar(typeof q.resposta === 'number' && isFinite(q.resposta), id + ': resposta numérica inválida');
    checar(typeof q.tolerancia === 'number' && q.tolerancia > 0, id + ': tolerancia');
  } else {
    checar(Array.isArray(q.opcoes) && q.opcoes.indexOf(q.resposta) !== -1, id + ': resposta fora das opções');
  }
  // a correção aceita a própria resposta (como o aluno digitaria)
  var entrada = q.tipo === 'numero' ? String(q.resposta).replace('.', ',') : q.resposta;
  var c = V.corrigir(q, entrada);
  checar(c.valido && c.correta, id + ': corrigir() não aceitou a resposta certa ' + entrada);
}

var verificadores = {
  'prod-escalar': function (q, id) {
    var u = q.dados.u, v = q.dados.v, esperado;
    checar(dentroDoIntervalo(u) && dentroDoIntervalo(v), id + ': componentes fora de [−6, 6]');
    if (q.dados.variante === 'dot') esperado = V.dot(u, v);
    else if (q.dados.variante === 'norma') esperado = V.norma(u);
    else esperado = V.dot(V.soma(u, v), V.sub(u, v));
    checar(perto(q.resposta, esperado), id + ': resposta ' + q.resposta + ' ≠ ' + esperado);
  },
  'angulo': function (q, id) {
    var u = q.dados.u, v = q.dados.v;
    checar(dentroDoIntervalo(u) && dentroDoIntervalo(v), id + ': componentes fora de [−6, 6]');
    checar(V.dot(u, v) !== 0 && V.norma(u) > 0 && V.norma(v) > 0, id + ': u·v ou normas nulas');
    checar(perto(q.resposta, V.anguloGraus(u, v)), id + ': ângulo errado');
  },
  'ortogonal': function (q, id) {
    if (q.dados.variante === 'simnao') {
      var u = q.dados.u, v = q.dados.v;
      checar(dentroDoIntervalo(u) && dentroDoIntervalo(v), id + ': componentes fora de [−6, 6]');
      var orto = V.dot(u, v) === 0;
      checar(q.resposta === (orto ? 'Sim' : 'Não'), id + ': gabarito Sim/Não errado');
    } else {
      var P = q.dados.P;
      checar(P.every(dentroDoIntervalo), id + ': coordenadas fora de [−6, 6]');
      var prods = [0, 1, 2].map(function (i) {
        var a = V.sub(P[(i + 1) % 3], P[i]), b = V.sub(P[(i + 2) % 3], P[i]);
        return V.dot(a, b);
      });
      var zeros = prods.filter(function (x) { return x === 0; }).length;
      checar(zeros <= 1, id + ': mais de um ângulo reto');
      var esperado = zeros === 0 ? 'nenhum' : ['A', 'B', 'C'][prods.indexOf(0)];
      checar(q.resposta === esperado, id + ': vértice errado (' + q.resposta + ' ≠ ' + esperado + ')');
    }
  },
  'param-ortog': function (q, id) {
    var a = q.resposta, u = q.dados.u(a), v = q.dados.v(a);
    checar(Number.isInteger(a) && a !== 0, id + ': raiz não é inteira não nula');
    checar(dentroDoIntervalo(u) && dentroDoIntervalo(v), id + ': componentes fora de [−6, 6]');
    checar(!u.every(function (x) { return x === 0; }) && !v.every(function (x) { return x === 0; }), id + ': vetor nulo');
    checar(perto(V.dot(u, v), 0), id + ': u·v ≠ 0 na resposta');
  },
  'param-angulo': function (q, id) {
    var a = q.resposta, alvo = q.dados.alvo;
    var u = q.dados.u(a), v = q.dados.v(a);
    checar(alvo === 45 || alvo === 135, id + ': alvo');
    checar(dentroDoIntervalo(u) && dentroDoIntervalo(v), id + ': componentes fora de [−6, 6]');
    checar(perto(V.anguloGraus(u, v), alvo), id + ': resposta não dá ' + alvo + '° (dá ' + V.anguloGraus(u, v) + ')');
    var f = q.dados.raizFalsa;
    var angFalsa = V.anguloGraus(q.dados.u(f), q.dados.v(f));
    checar(!perto(angFalsa, alvo, 1e-6), id + ': a raiz falsa também satisfaz o ângulo');
    checar(perto(angFalsa, 180 - alvo, 1e-6), id + ': a raiz falsa não dá o suplementar');
    var rz = q.dados.raizes.slice().sort(function (x, y) { return x - y; });
    var esp = [a, f].sort(function (x, y) { return x - y; });
    checar(perto(rz[0], esp[0]) && perto(rz[1], esp[1]), id + ': raízes de Báskara não batem');
    // o diagnóstico principal pega a raiz falsa
    var c = V.corrigir(q, String(f));
    checar(c.valido && !c.correta && /suplementar/.test(c.dica || ''), id + ': raiz falsa sem a dica certa');
  }
};

var porGerador = {};
Object.keys(V.GERADORES).forEach(function (nome) {
  var antes = casos;
  for (var s = 1; s <= SEMENTES; s++) {
    var id = nome + '#' + s;
    var q;
    try {
      q = V.GERADORES[nome].gerar(V.mulberry32(s));
    } catch (e) {
      checar(false, id + ': exceção ' + e.message);
      continue;
    }
    checar(q.subtema === nome, id + ': subtema trocado');
    verificarCampos(q, id);
    verificadores[nome](q, id);
  }
  porGerador[nome] = casos - antes;
});

// Reprodutibilidade: mesma semente → mesma questão
var q1 = V.GERADORES['param-angulo'].gerar(V.mulberry32(42));
var q2 = V.GERADORES['param-angulo'].gerar(V.mulberry32(42));
checar(q1.enunciado === q2.enunciado && q1.resposta === q2.resposta, 'semente não é reprodutível');

// Exemplo da seção 7.2: u = (1,3), r = 2, 45° → a = 1, raiz falsa −4
var achouExemplo = false;
for (var s = 1; s <= 20000 && !achouExemplo; s++) {
  var q = V.GERADORES['param-angulo'].gerar(V.mulberry32(s));
  if (q.dados.u()[0] === 1 && q.dados.u()[1] === 3 && q.dados.v(0)[0] === 2 && q.dados.alvo === 45) {
    achouExemplo = true;
    checar(q.resposta === 1 && perto(q.dados.raizFalsa, -4), 'exemplo (1,3), r=2: esperado a=1 e raiz falsa −4');
  }
}
checar(achouExemplo, 'exemplo (1,3), r=2, 45° não apareceu em 20000 sementes');

Object.keys(porGerador).forEach(function (n) {
  console.log('  ' + n + ': ' + SEMENTES + ' sementes, ' + porGerador[n] + ' verificações');
});

if (falhas.length === 0) {
  console.log('OK: ' + casos + ' casos');
} else {
  console.log('FALHAS (' + falhas.length + ' de ' + casos + '):');
  falhas.slice(0, 50).forEach(function (f) { console.log('  - ' + f); });
  if (falhas.length > 50) console.log('  ... e mais ' + (falhas.length - 50));
  process.exitCode = 1;
}
