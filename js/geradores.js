/* geradores.js — geradores de questões (sem DOM).
 * O gabarito vem sempre do código: cada questão é construída a partir
 * da resposta, resolvida aqui e conferida em tests/testar.js. */
var Vetores = (function (g) { return g.Vetores || (g.Vetores = {}); })(
  typeof globalThis !== 'undefined' ? globalThis : window
);
if (typeof module !== 'undefined' && !Vetores.dot) require('./mat.js');

(function (V) {
  'use strict';

  var MENOS = '−';
  var U = '<b>u</b>', W = '<b>v</b>';
  var fmt = V.fmt, termo = V.termo, fmtVetor = V.fmtVetor, fmtFracao = V.fmtFracao;

  /* ---------- Sorteio ---------- */

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function inteiro(rng, min, max) { return min + Math.floor(rng() * (max - min + 1)); }

  function escolher(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }

  function naoZero(rng, min, max) {
    var x;
    do { x = inteiro(rng, min, max); } while (x === 0);
    return x;
  }

  function vetor(rng, dim, min, max) {
    var u;
    do {
      u = [];
      for (var i = 0; i < dim; i++) u.push(inteiro(rng, min, max));
    } while (ehNulo(u));
    return u;
  }

  function ehNulo(u) { return u.every(function (x) { return x === 0; }); }

  function noIntervalo(u, lim) {
    if (lim === undefined) lim = 6;
    return u.every(function (x) { return Number.isInteger(x) && Math.abs(x) <= lim; });
  }

  // Repete fn até ela devolver algo diferente de null.
  function tentar(fn) {
    for (var i = 0; i < 20000; i++) {
      var r = fn();
      if (r) return r;
    }
    throw new Error('gerador não encontrou caso válido');
  }

  function perto(a, b, tol) { return Math.abs(a - b) <= (tol === undefined ? 0.01 : tol); }

  /* ---------- Texto ---------- */

  // "3·4 + 2·(−6)"
  function contaDot(u, v) {
    return u.map(function (x, i) { return termo(x, 2) + '·' + termo(v[i], 2); }).join(' + ');
  }

  // "√(3² + (−2)²)" → mostra a soma dos quadrados
  function contaQuadrados(u) {
    return u.map(function (x) { return termo(x, 2) + '²'; }).join(' + ');
  }

  // Raiz de n inteiro: "5" se for quadrado perfeito, senão "√14".
  function raizTexto(n) {
    var r = Math.round(Math.sqrt(n));
    return r * r === n ? fmt(r, 0) : '√' + fmt(n, 0);
  }

  function raizComAprox(n) {
    var r = Math.round(Math.sqrt(n));
    return r * r === n ? fmt(r, 0) : '√' + fmt(n, 0) + ' ≈ ' + fmt(Math.sqrt(n), 2);
  }

  // c0 + c1·x  →  "−12 + 3a", "a", "−a", "5"
  function exprLinear(c0, c1, x) {
    x = x || 'a';
    if (c1 === 0) return fmt(c0, 2);
    var abs = Math.abs(c1);
    var parteX = (abs === 1 ? '' : fmt(abs, 2)) + x;
    if (c0 === 0) return (c1 < 0 ? MENOS : '') + parteX;
    return fmt(c0, 2) + (c1 < 0 ? ' ' + MENOS + ' ' : ' + ') + parteX;
  }

  // A·x² + B·x + C → "3a² + 2a − 4"
  function exprQuadratica(A, B, C, x) {
    x = x || 'a';
    var partes = [];
    [[A, x + '²'], [B, x], [C, '']].forEach(function (par) {
      var c = par[0], s = par[1];
      if (c === 0) return;
      var abs = Math.abs(c);
      var corpo = (abs === 1 && s ? '' : fmt(abs, 0)) + s;
      if (partes.length === 0) partes.push((c < 0 ? MENOS : '') + corpo);
      else partes.push((c < 0 ? MENOS + ' ' : '+ ') + corpo);
    });
    return partes.join(' ') || '0';
  }

  /* Monta a questão final: diagnósticos só disparam em resposta errada. */
  function montar(q) {
    var correta = function (r) { return acertou(q, r); };
    q.diagnosticos = (q.diagnosticos || []).map(function (d) {
      return {
        teste: function (r) { return !correta(r) && !!d.teste(r); },
        dica: d.dica
      };
    });
    if (q.respostaTexto === undefined) {
      q.respostaTexto = q.tipo === 'numero' ? fmt(q.resposta, 2) : String(q.resposta);
    }
    return q;
  }

  /* r: número (tipo 'numero') ou string (tipo 'escolha'). */
  function acertou(q, r) {
    if (q.tipo === 'numero') {
      return typeof r === 'number' && !isNaN(r) && Math.abs(r - q.resposta) <= q.tolerancia;
    }
    return r === q.resposta;
  }

  /* Corrige a resposta digitada. valido=false → "formato inválido" (não conta). */
  function corrigir(q, entrada) {
    var valor = q.tipo === 'numero' ? V.parseNumero(String(entrada)) : entrada;
    if (q.tipo === 'numero' && isNaN(valor)) return { valido: false };
    var ok = acertou(q, valor);
    var dica = null;
    if (!ok) {
      for (var i = 0; i < q.diagnosticos.length; i++) {
        if (q.diagnosticos[i].teste(valor)) { dica = q.diagnosticos[i].dica; break; }
      }
    }
    return { valido: true, correta: ok, valor: valor, dica: dica };
  }

  /* =========================================================
   * 1. Produto escalar e módulo
   * ========================================================= */
  function gerarProdEscalar(rng) {
    var dim = escolher(rng, [2, 3]);
    var u = vetor(rng, dim, -6, 6), v = vetor(rng, dim, -6, 6);
    var variante = escolher(rng, ['dot', 'norma', 'somaDif']);
    var q;

    if (variante === 'dot') {
      var d = V.dot(u, v);
      var somaComp = u.concat(v).reduce(function (s, x) { return s + x; }, 0);
      q = {
        enunciado: 'Dados ' + U + ' = ' + fmtVetor(u) + ' e ' + W + ' = ' + fmtVetor(v) +
          ', calcule o produto escalar ' + U + '·' + W + '.',
        resposta: d,
        tolerancia: 0.001,
        passos: [
          'Multiplique as componentes correspondentes e some: ' + U + '·' + W + ' = ' + contaDot(u, v) + '.',
          'Resultado: ' + U + '·' + W + ' = ' + fmt(d) + '.'
        ],
        explicacao: 'O produto escalar soma os produtos das componentes de mesma posição (x com x, y com y' +
          (dim === 3 ? ', z com z' : '') + ').',
        porque: 'Produto escalar: ' + contaDot(u, v) + ' = ' + fmt(d) + '.',
        diagnosticos: [
          { teste: function (r) { return perto(r, somaComp, 0.001); },
            dica: 'Você somou as componentes. No produto escalar, primeiro se multiplica x₁·x₂, y₁·y₂' + (dim === 3 ? ', z₁·z₂' : '') + ' e só depois se soma.' },
          { teste: function (r) { return d !== 0 && perto(r, -d, 0.001); },
            dica: 'O valor está certo, mas o sinal não. Cuidado com o produto de dois negativos (dá positivo).' }
        ],
        dados: { variante: variante, u: u, v: v }
      };
    } else if (variante === 'norma') {
      var n = V.dot(u, u);
      var somaU = u.reduce(function (s, x) { return s + x; }, 0);
      q = {
        enunciado: 'Calcule o módulo |' + U + '| do vetor ' + U + ' = ' + fmtVetor(u) +
          '. Pode responder em decimal (ex.: 3,74) ou com raiz (ex.: √14).',
        resposta: Math.sqrt(n),
        respostaTexto: raizComAprox(n),
        tolerancia: 0.01,
        passos: [
          '|' + U + '| = √(' + contaQuadrados(u) + ')',
          '= √' + fmt(n, 0) + (raizTexto(n).charAt(0) === '√' ? '' : ' = ' + raizTexto(n)),
          raizTexto(n).charAt(0) === '√' ? '≈ ' + fmt(Math.sqrt(n), 2) : 'O módulo é ' + raizTexto(n) + '.'
        ],
        explicacao: 'O módulo é a raiz quadrada da soma dos quadrados das componentes; ele nunca é negativo.',
        porque: 'Módulo = raiz da soma dos quadrados: √' + fmt(n, 0) +
          (raizTexto(n).charAt(0) === '√' ? ' ≈ ' + fmt(Math.sqrt(n), 2) : ' = ' + raizTexto(n)) + '.',
        diagnosticos: [
          { teste: function (r) { return n > 1 && perto(r, n); },
            dica: 'Você calculou a soma dos quadrados (' + fmt(n, 0) + '), mas esqueceu de tirar a raiz quadrada.' },
          { teste: function (r) { return perto(r, somaU) || perto(r, Math.sqrt(Math.abs(somaU))); },
            dica: 'Cada componente precisa ser elevada ao quadrado antes de somar.' },
          { teste: function (r) { return r < 0; },
            dica: 'O módulo é um comprimento: nunca é negativo.' }
        ],
        dados: { variante: variante, u: u, v: v }
      };
    } else {
      var s = V.soma(u, v), df = V.sub(u, v), val = V.dot(s, df);
      var nu2 = V.dot(u, u), nv2 = V.dot(v, v);
      q = {
        enunciado: 'Dados ' + U + ' = ' + fmtVetor(u) + ' e ' + W + ' = ' + fmtVetor(v) +
          ', calcule (' + U + ' + ' + W + ')·(' + U + ' ' + MENOS + ' ' + W + ').',
        resposta: val,
        tolerancia: 0.001,
        passos: [
          U + ' + ' + W + ' = ' + fmtVetor(s),
          U + ' ' + MENOS + ' ' + W + ' = ' + fmtVetor(df),
          '(' + U + ' + ' + W + ')·(' + U + ' ' + MENOS + ' ' + W + ') = ' + contaDot(s, df) + ' = ' + fmt(val),
          'Confira: o resultado é igual a |' + U + '|² ' + MENOS + ' |' + W + '|² = ' + fmt(nu2) + ' ' + MENOS + ' ' + termo(nv2) + ' = ' + fmt(val) + '.'
        ],
        explicacao: 'Primeiro calcule os dois vetores (soma e diferença), depois faça o produto escalar entre eles.',
        porque: 'Soma e diferença, depois o produto escalar: dá |' +
          U + '|² ' + MENOS + ' |' + W + '|² = ' + fmt(val) + '.',
        diagnosticos: [
          { teste: function (r) { return val !== 0 && perto(r, -val, 0.001); },
            dica: 'Sinal trocado: confira se você fez ' + U + ' ' + MENOS + ' ' + W + ' (e não ' + W + ' ' + MENOS + ' ' + U + ').' },
          { teste: function (r) { return perto(r, nu2 + nv2, 0.001); },
            dica: 'Você somou |u|² com |v|². Na diferença u − v, as componentes de v entram com sinal trocado.' }
        ],
        dados: { variante: variante, u: u, v: v }
      };
    }
    q.subtema = 'prod-escalar';
    q.tipo = 'numero';
    return montar(q);
  }

  /* =========================================================
   * 2. Ângulo entre vetores
   * ========================================================= */
  function gerarAngulo(rng) {
    var par = tentar(function () {
      var dim = escolher(rng, [2, 3]);
      var u = vetor(rng, dim, -6, 6), v = vetor(rng, dim, -6, 6);
      var d = V.dot(u, v);
      if (d === 0) return null;
      var c = V.cos(u, v);
      if (Math.abs(c) > 0.9999) return null; // evita vetores paralelos
      return { u: u, v: v };
    });
    var u = par.u, v = par.v;
    var d = V.dot(u, v), nu2 = V.dot(u, u), nv2 = V.dot(v, v);
    var c = V.cos(u, v);
    var theta = V.anguloGraus(u, v);
    var rad = theta * Math.PI / 180;
    var acosSemModulo = Math.abs(d) <= 1 ? Math.acos(d) * 180 / Math.PI : NaN;
    var asinGraus = Math.asin(c) * 180 / Math.PI;

    return montar({
      subtema: 'angulo',
      tipo: 'numero',
      enunciado: 'Calcule o ângulo θ entre ' + U + ' = ' + fmtVetor(u) + ' e ' + W + ' = ' + fmtVetor(v) +
        '. Responda em graus, com 1 casa decimal.',
      resposta: theta,
      respostaTexto: fmt(theta, 1) + '°',
      tolerancia: 0.5,
      passos: [
        U + '·' + W + ' = ' + contaDot(u, v) + ' = ' + fmt(d),
        '|' + U + '| = √(' + contaQuadrados(u) + ') = ' + raizComAprox(nu2),
        '|' + W + '| = √(' + contaQuadrados(v) + ') = ' + raizComAprox(nv2),
        'cos θ = (' + U + '·' + W + ') / (|' + U + '|·|' + W + '|) = ' + fmt(d) + ' / (' + raizTexto(nu2) + '·' + raizTexto(nv2) + ') ≈ ' + fmt(c, 4),
        'θ = arccos(' + fmt(c, 4) + ') ≈ ' + fmt(theta, 1) + '°'
      ],
      explicacao: 'Use cos θ = (u·v)/(|u|·|v|) e depois aplique o arco-cosseno, com a calculadora em graus.',
      porque: 'cos θ = (' + U + '·' + W + ')/(|' + U + '|·|' + W + '|) ≈ ' + fmt(c, 4) + ' e arccos dá θ ≈ ' + fmt(theta, 1) + '°.',
      diagnosticos: [
        { teste: function (r) { return !isNaN(acosSemModulo) && perto(r, acosSemModulo, 0.5); },
          dica: 'Você aplicou arccos direto em u·v. Antes é preciso dividir pelo produto dos módulos |u|·|v|.' },
        { teste: function (r) { return perto(r, rad, 0.01); },
          dica: 'Essa resposta está em radianos (' + fmt(rad, 2) + ' rad). Converta para graus: multiplique por 180/π.' },
        { teste: function (r) { return perto(r, asinGraus, 0.5); },
          dica: 'Você usou arcsen. O ângulo entre vetores vem do cosseno: θ = arccos(...).' },
        { teste: function (r) { return perto(r, c, 0.01); },
          dica: 'Esse é o valor de cos θ. Falta aplicar o arco-cosseno para obter o ângulo.' }
      ],
      dados: { u: u, v: v }
    });
  }

  /* =========================================================
   * 3. Verificar ortogonalidade
   * ========================================================= */

  // Um vetor ortogonal a u (multiplicado por k), escolhendo onde fica o zero.
  function ortogonalA(rng, u, k) {
    if (u.length === 2) return [-u[1] * k, u[0] * k];
    var formas = [
      function () { return [u[1] * k, -u[0] * k, 0]; },
      function () { return [0, u[2] * k, -u[1] * k]; },
      function () { return [u[2] * k, 0, -u[0] * k]; }
    ];
    return escolher(rng, formas)();
  }

  function gerarOrtogonal(rng) {
    return rng() < 0.5 ? gerarOrtogonalSimNao(rng) : gerarTriangulo(rng);
  }

  function gerarOrtogonalSimNao(rng) {
    var orto = rng() < 0.5;
    var par = tentar(function () {
      var dim = escolher(rng, [2, 3]);
      var u = vetor(rng, dim, -6, 6);
      var k = escolher(rng, [1, -1, 2, -2]);
      var v = ortogonalA(rng, u, k);
      if (!orto) {
        var i = inteiro(rng, 0, dim - 1);
        v[i] += escolher(rng, [1, -1]);
      }
      if (ehNulo(v) || !noIntervalo(v)) return null;
      if (orto !== (V.dot(u, v) === 0)) return null;
      return { u: u, v: v };
    });
    var u = par.u, v = par.v, d = V.dot(u, v);
    var resposta = orto ? 'Sim' : 'Não';

    return montar({
      subtema: 'ortogonal',
      tipo: 'escolha',
      enunciado: 'Os vetores ' + U + ' = ' + fmtVetor(u) + ' e ' + W + ' = ' + fmtVetor(v) + ' são ortogonais?',
      opcoes: ['Sim', 'Não'],
      resposta: resposta,
      passos: [
        U + '·' + W + ' = ' + contaDot(u, v) + ' = ' + fmt(d),
        orto ? 'Como ' + U + '·' + W + ' = 0, os vetores são ortogonais.'
             : 'Como ' + U + '·' + W + ' = ' + fmt(d) + ' ≠ 0, os vetores não são ortogonais.'
      ],
      explicacao: 'Dois vetores não nulos são ortogonais exatamente quando o produto escalar é zero.',
      porque: orto ? U + '·' + W + ' = 0: produto escalar zero significa vetores ortogonais.'
                   : U + '·' + W + ' = ' + fmt(d) + ' ≠ 0: os vetores não formam 90°.',
      diagnosticos: [
        { teste: function (r) { return r === 'Sim'; },
          dica: 'Refaça a conta: ' + U + '·' + W + ' = ' + fmt(d) + '. Só é ortogonal se der exatamente zero; "quase zero" não vale.' },
        { teste: function (r) { return r === 'Não'; },
          dica: 'Confira os sinais: os produtos se cancelam e ' + U + '·' + W + ' dá exatamente 0.' }
      ],
      dados: { variante: 'simnao', u: u, v: v }
    });
  }

  var PERMUTACOES = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  var ROTULOS = ['A', 'B', 'C'];

  // Produto escalar dos dois vetores que saem do vértice i.
  function produtoNoVertice(P, i) {
    var a = P[(i + 1) % 3], b = P[(i + 2) % 3];
    return V.dot(V.sub(a, P[i]), V.sub(b, P[i]));
  }

  function gerarTriangulo(rng) {
    var nenhum = rng() < 0.2;
    var caso = tentar(function () {
      var dim = escolher(rng, [2, 3]);
      var A0 = [];
      for (var i = 0; i < dim; i++) A0.push(inteiro(rng, -2, 2));
      var p = vetor(rng, dim, -2, 2);
      var q = ortogonalA(rng, p, escolher(rng, [1, -1, 2, -2]));
      if (ehNulo(q)) return null;
      var reais = [A0, V.soma(A0, p), V.soma(A0, q)]; // o ângulo reto está em reais[0]
      if (nenhum) {
        var j = inteiro(rng, 1, 2), c = inteiro(rng, 0, dim - 1);
        reais[j] = reais[j].slice();
        reais[j][c] += escolher(rng, [1, -1]);
      }
      if (!reais.every(function (P) { return noIntervalo(P); })) return null;
      var e1 = V.sub(reais[1], reais[0]), e2 = V.sub(reais[2], reais[0]);
      var area = dim === 3 ? V.norma(V.cruz(e1, e2)) : Math.abs(e1[0] * e2[1] - e1[1] * e2[0]);
      if (area === 0) return null;
      var perm = escolher(rng, PERMUTACOES); // perm[rótulo] = índice real
      var P = perm.map(function (k) { return reais[k]; });
      var prods = [0, 1, 2].map(function (i) { return produtoNoVertice(P, i); });
      var zeros = prods.filter(function (x) { return x === 0; }).length;
      if (nenhum ? zeros !== 0 : zeros !== 1) return null;
      return { P: P, prods: prods };
    });

    var P = caso.P, prods = caso.prods;
    var idx = prods.indexOf(0);
    var resposta = idx === -1 ? 'nenhum' : ROTULOS[idx];
    var nomesPares = ['AB·AC', 'BA·BC', 'CA·CB'];
    var passos = [0, 1, 2].map(function (i) {
      var outros = [0, 1, 2].filter(function (j) { return j !== i; }); // ordem alfabética: em B → BA, BC
      var a = V.sub(P[outros[0]], P[i]), b = V.sub(P[outros[1]], P[i]);
      var nomeA = ROTULOS[i] + ROTULOS[outros[0]], nomeB = ROTULOS[i] + ROTULOS[outros[1]];
      return 'Em ' + ROTULOS[i] + ': ' + nomeA + ' = ' + fmtVetor(a) + ', ' + nomeB + ' = ' + fmtVetor(b) +
        ', ' + nomesPares[i] + ' = ' + contaDot(a, b) + ' = ' + fmt(prods[i]);
    });
    passos.push(idx === -1
      ? 'Nenhum dos três produtos é zero: o triângulo não é retângulo.'
      : 'O produto é zero no vértice ' + resposta + ': o ângulo reto está em ' + resposta + '.');

    return montar({
      subtema: 'ortogonal',
      tipo: 'escolha',
      enunciado: 'O triângulo de vértices A' + fmtVetor(P[0]) + ', B' + fmtVetor(P[1]) + ' e C' + fmtVetor(P[2]) +
        ' é retângulo em qual vértice?',
      opcoes: ['A', 'B', 'C', 'nenhum'],
      resposta: resposta,
      passos: passos,
      explicacao: 'Em cada vértice, use os dois vetores que SAEM dele. O ângulo é reto onde o produto escalar desses vetores é zero.',
      porque: idx === -1
        ? 'Em nenhum vértice o produto escalar dá zero: não há ângulo reto.'
        : 'Em ' + resposta + ', os vetores que saem do vértice têm produto escalar zero.',
      diagnosticos: [
        { teste: function (r) { return ROTULOS.indexOf(r) !== -1; },
          dica: 'No vértice escolhido, os vetores que saem dele não têm produto zero. Teste os três vértices, sempre com vetores que partem do mesmo ponto.' },
        { teste: function (r) { return r === 'nenhum'; },
          dica: 'Use vetores que partem do mesmo vértice: em B, use BA·BC (e não AB·BC, que troca o sinal de um deles). Um dos três produtos dá zero.' }
      ],
      dados: { variante: 'triangulo', P: P }
    });
  }

  /* =========================================================
   * 4. Parâmetro: ortogonalidade
   * ========================================================= */
  function gerarParamOrtog(rng) {
    return rng() < 0.5 ? gerarParamOrtogA(rng) : gerarParamOrtogB(rng);
  }

  // Tipo A: só u depende de a.  u = (p, a, q), v = (r, s, t)
  function gerarParamOrtogA(rng) {
    var c = tentar(function () {
      var a0 = naoZero(rng, -6, 6);
      var p = inteiro(rng, -6, 6), r = inteiro(rng, -6, 6), s = naoZero(rng, -6, 6);
      var q = escolher(rng, [1, -1, 2, -2]);
      for (var i = 0; i < 200; i++) {
        var t = -(p * r + a0 * s) / q;
        if (Number.isInteger(t) && Math.abs(t) <= 6) return { a0: a0, p: p, q: q, r: r, s: s, t: t };
        p = inteiro(rng, -6, 6); r = inteiro(rng, -6, 6);
      }
      return null;
    });
    var a0 = c.a0, p = c.p, q = c.q, r = c.r, s = c.s, t = c.t;
    var uDe = function (a) { return [p, a, q]; };
    var vDe = function () { return [r, s, t]; };
    var d = p * r + q * t; // termo constante: s·a + d = 0
    var u0 = uDe(a0), v0 = vDe(a0);
    var ignora1 = -(p * r) / s, ignora2 = -(q * t) / s;

    return montar({
      subtema: 'param-ortog',
      tipo: 'numero',
      enunciado: 'Determine <i>a</i> para que ' + U + ' = (' + fmt(p) + ', a, ' + fmt(q) + ') e ' + W + ' = ' +
        fmtVetor([r, s, t]) + ' sejam ortogonais.',
      resposta: a0,
      tolerancia: 0.01,
      passos: [
        'Condição: ' + U + '·' + W + ' = 0.',
        'Substituindo: ' + termo(p) + '·' + termo(r) + ' + a·' + termo(s) + ' + ' + termo(q) + '·' + termo(t) + ' = 0',
        'Simplificando: ' + exprLinear(d, s) + ' = 0',
        'Isolando: a = ' + fmtFracao(-d, s) + '.',
        'Conferindo com a = ' + fmt(a0) + ': ' + U + ' = ' + fmtVetor(u0) + ', ' + W + ' = ' + fmtVetor(v0) +
          ', ' + U + '·' + W + ' = ' + contaDot(u0, v0) + ' = ' + fmt(V.dot(u0, v0)) + ' ✔'
      ],
      explicacao: 'Escreva u·v = 0 com a letra no lugar, junte os termos e isole a. A equação é de 1º grau.',
      porque: 'Com a = ' + fmt(a0) + ', ' + U + '·' + W + ' = 0: produto escalar zero significa ortogonais.',
      diagnosticos: [
        { teste: function (r) { return perto(r, -a0); },
          dica: 'Erro de sinal ao isolar a: ao passar um termo para o outro lado, o sinal dele troca.' },
        { teste: function (r) { return perto(r, ignora1) || perto(r, ignora2); },
          dica: 'Parece que um dos termos constantes ficou de fora. Some todos os produtos x₁x₂ + y₁y₂ + z₁z₂ antes de isolar a.' }
      ],
      dados: { tipo: 'A', u: uDe, v: vDe, alvo: 'orto' }
    });
  }

  // Tipo B: os dois vetores dependem de a.  u = (a, u2, u3), v = (v1, k − m·a, v3)
  function gerarParamOrtogB(rng) {
    var c = tentar(function () {
      var a0 = naoZero(rng, -6, 6);
      var u2 = naoZero(rng, -6, 6), u3 = escolher(rng, [1, -1]);
      var v1 = inteiro(rng, -6, 6), k = inteiro(rng, -6, 6), m = naoZero(rng, -3, 3);
      var coef = v1 - u2 * m;
      if (coef === 0) return null;
      var v3 = -(coef * a0 + u2 * k) / u3;
      var v2a = k - m * a0;
      if (Math.abs(v3) > 6 || Math.abs(v2a) > 6) return null;
      if (v1 === 0 && v2a === 0 && v3 === 0) return null;
      return { a0: a0, u2: u2, u3: u3, v1: v1, k: k, m: m, v3: v3, coef: coef };
    });
    var a0 = c.a0, u2 = c.u2, u3 = c.u3, v1 = c.v1, k = c.k, m = c.m, v3 = c.v3, coef = c.coef;
    var uDe = function (a) { return [a, u2, u3]; };
    var vDe = function (a) { return [v1, k - m * a, v3]; };
    var d = u2 * k + u3 * v3;
    var u0 = uDe(a0), v0 = vDe(a0);
    var v2txt = exprLinear(k, -m);
    var ignora1 = -(u2 * k) / coef, ignora2 = -(u3 * v3) / coef;

    return montar({
      subtema: 'param-ortog',
      tipo: 'numero',
      enunciado: 'Determine <i>a</i> para que ' + U + ' = (a, ' + fmt(u2) + ', ' + fmt(u3) + ') e ' + W + ' = (' +
        fmt(v1) + ', ' + v2txt + ', ' + fmt(v3) + ') sejam ortogonais.',
      resposta: a0,
      tolerancia: 0.01,
      passos: [
        'Condição: ' + U + '·' + W + ' = 0 (aqui os dois vetores dependem de a).',
        'Substituindo: a·' + termo(v1) + ' + ' + termo(u2) + '·(' + v2txt + ') + ' + termo(u3) + '·' + termo(v3) + ' = 0',
        'Aplicando a distributiva: ' + exprLinear(0, v1) + ' + ' + '(' + exprLinear(u2 * k, -u2 * m) + ') + ' + termo(u3 * v3) + ' = 0',
        'Juntando os termos: ' + exprLinear(d, coef) + ' = 0',
        'Isolando: a = ' + fmtFracao(-d, coef) + '.',
        'Conferindo com a = ' + fmt(a0) + ': ' + U + ' = ' + fmtVetor(u0) + ', ' + W + ' = ' + fmtVetor(v0) +
          ', ' + U + '·' + W + ' = ' + contaDot(u0, v0) + ' = ' + fmt(V.dot(u0, v0)) + ' ✔'
      ],
      explicacao: 'Quando os dois vetores têm a, aplique a distributiva com cuidado e junte todos os termos com a antes de isolar.',
      porque: 'Com a = ' + fmt(a0) + ', ' + U + '·' + W + ' = 0: produto escalar zero significa ortogonais.',
      diagnosticos: [
        { teste: function (r) { return perto(r, -a0); },
          dica: 'Erro de sinal ao isolar a: ao passar um termo para o outro lado, o sinal dele troca.' },
        { teste: function (r) { return perto(r, ignora1) || perto(r, ignora2); },
          dica: 'Parece que um dos termos constantes ficou de fora. Faça a distributiva completa e some todos os termos.' }
      ],
      dados: { tipo: 'B', u: uDe, v: vDe, alvo: 'orto' }
    });
  }

  /* =========================================================
   * 5. Parâmetro: ângulo dado (45° ou 135°), com raiz falsa
   * ========================================================= */
  function gerarParamAngulo(rng) {
    var c = tentar(function () {
      var q = naoZero(rng, -6, 6), p = inteiro(rng, -6, 6);
      if (Math.abs(p) >= Math.abs(q)) return null; // garante uma só solução válida
      // k = 1/2 só quando p + q é par (r e a continuam inteiros); cobre o exemplo u = (1,3), r = 2.
      var alvo = escolher(rng, [45, 135]), k = escolher(rng, [0.5, 1, 2]);
      if (k === 0.5 && (p + q) % 2 !== 0) return null;
      var sg = alvo === 45 ? 1 : -1;
      var r = sg * k * (p + q), a2 = sg * k * (q - p);
      if (r === 0 || Math.abs(r) > 6 || Math.abs(a2) > 6) return null;
      return { p: p, q: q, r: r, a2: a2, alvo: alvo };
    });
    var p = c.p, q = c.q, r = c.r, a2 = c.a2, alvo = c.alvo;
    var uDe = function () { return [p, q]; };
    var vDe = function (a) { return [r, a]; };
    var n = p * p + q * q;

    // 2(pr + qa)² = n(r² + a²)  ⇔  (q² − p²)a² + 4pqr·a + (p² − q²)r² = 0
    var A = q * q - p * p, B = 4 * p * q * r, C = (p * p - q * q) * r * r;
    var S = 2 * Math.abs(r) * n; // √Δ
    var g = V.mdc(V.mdc(V.mdc(A, B), C), S) || 1;
    if (A / g < 0) g = -g;
    var A1 = A / g, B1 = B / g, C1 = C / g, S1 = S / g;
    var delta1 = B1 * B1 - 4 * A1 * C1;
    var raiz1 = (-B1 + S1) / (2 * A1), raiz2 = (-B1 - S1) / (2 * A1);
    var txt1 = fmtFracao(-B1 + S1, 2 * A1), txt2 = fmtFracao(-B1 - S1, 2 * A1);
    var a1 = perto(raiz1, a2, 1e-9) ? raiz2 : raiz1; // raiz falsa
    var a1txt = perto(raiz1, a2, 1e-9) ? txt2 : txt1;

    var dotBoa = p * r + q * a2, dotFalsa = p * r + q * a1;
    var cosTxt = alvo === 45 ? '√2/2' : MENOS + '√2/2';
    var precisa = alvo === 45 ? 'positivo' : 'negativo';
    var outro = alvo === 45 ? 135 : 45;

    return montar({
      subtema: 'param-angulo',
      tipo: 'numero',
      enunciado: 'Sejam ' + U + ' = ' + fmtVetor([p, q]) + ' e ' + W + ' = (' + fmt(r) + ', a). Determine <i>a</i> para que o ângulo entre ' +
        U + ' e ' + W + ' seja ' + alvo + '°.',
      resposta: a2,
      tolerancia: 0.01,
      passos: [
        'Condição: cos θ = (' + U + '·' + W + ') / (|' + U + '|·|' + W + '|), com cos ' + alvo + '° = ' + cosTxt + '.',
        U + '·' + W + ' = ' + termo(p) + '·' + termo(r) + ' + ' + termo(q) + '·a = ' + exprLinear(p * r, q) +
          ';  |' + U + '| = ' + raizTexto(n) + ';  |' + W + '| = √(' + fmt(r * r, 0) + ' + a²).',
        'Elevando ao quadrado (cos² ' + alvo + '° = 1/2): 2·(' + exprLinear(p * r, q) + ')² = ' + fmt(n, 0) + '·(' + fmt(r * r, 0) + ' + a²).',
        'Expandindo e simplificando: ' + exprQuadratica(A1, B1, C1) + ' = 0.',
        'Báskara: Δ = ' + termo(B1) + '² ' + MENOS + ' 4·' + termo(A1) + '·' + termo(C1) + ' = ' + fmt(delta1, 0) +
          ', √Δ = ' + fmt(S1, 0) + ';  a = (' + fmt(-B1, 0) + ' ± ' + fmt(S1, 0) + ') / ' + termo(2 * A1) +
          ' ⇒ a = ' + txt1 + ' ou a = ' + txt2 + '.',
        'Conferir o sinal de ' + U + '·' + W + ' (para ' + alvo + '° ele precisa ser ' + precisa + '): em a = ' + fmt(a2) + ', ' +
          U + '·' + W + ' = ' + fmt(dotBoa) + ' ✔;  em a = ' + a1txt + ', ' + U + '·' + W + ' = ' + fmt(dotFalsa) +
          ' ✘ (dá ' + outro + '°, é a raiz falsa).',
        'Resposta: a = ' + fmt(a2) + '.'
      ],
      explicacao: 'Ao elevar ao quadrado, a equação aceita também o ângulo suplementar. Por isso aparecem duas raízes e só uma tem o sinal certo de u·v.',
      porque: 'Em a = ' + fmt(a2) + ', ' + U + '·' + W + ' = ' + fmt(dotBoa) + (alvo === 45 ? ' &gt; 0' : ' &lt; 0') + ', como ' + alvo +
        '° exige; a outra raiz dá ' + outro + '°.',
      diagnosticos: [
        { teste: function (r) { return perto(r, a1); },
          dica: 'Essa raiz dá o ângulo suplementar. Ao elevar ao quadrado você perdeu o sinal do cosseno; substitua e confira.' },
        { teste: function (r) { return perto(r, -a2); },
          dica: 'Valor certo, sinal errado. Substitua a no vetor e confira o sinal de u·v.' }
      ],
      dados: { u: uDe, v: vDe, alvo: alvo, raizFalsa: a1, raizes: [raiz1, raiz2] }
    });
  }

  V.mulberry32 = mulberry32;
  V.inteiro = inteiro;
  V.escolher = escolher;
  V.acertou = acertou;
  V.corrigir = corrigir;
  V.exprLinear = exprLinear;
  V.exprQuadratica = exprQuadratica;

  V.GERADORES = {
    'prod-escalar': { nome: 'Produto escalar e módulo',  gerar: gerarProdEscalar },
    'angulo':       { nome: 'Ângulo entre vetores',      gerar: gerarAngulo },
    'ortogonal':    { nome: 'Verificar ortogonalidade',  gerar: gerarOrtogonal },
    'param-ortog':  { nome: 'Parâmetro: ortogonalidade', gerar: gerarParamOrtog },
    'param-angulo': { nome: 'Parâmetro: ângulo dado',    gerar: gerarParamAngulo }
  };
})(Vetores);

if (typeof module !== 'undefined') module.exports = Vetores;
