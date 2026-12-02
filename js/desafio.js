/* desafio.js — desafio interativo (canvas 2D e 3D, sem bibliotecas). */
var Vetores = (function (g) { return g.Vetores || (g.Vetores = {}); })(
  typeof globalThis !== 'undefined' ? globalThis : window
);

(function (V) {
  'use strict';

  var MENOS = '−';
  var COR_U = '#2563eb', COR_V = '#ea580c', COR_OK = '#16a34a';

  var CENAS = [
    {
      nome: 'Ortogonal 2D', dim: 2,
      u: function () { return [3, 2]; },
      v: function (a) { return [a, -6]; },
      uTxt: '(3, 2)', vTxt: '(a, ' + MENOS + '6)',
      meta: 'orto', livre: 0, inicial: 0,
      ajuda: 'Arraste a ponta laranja de v (ou use o controle) até u·v = 0.'
    },
    {
      nome: 'Ângulo 45°', dim: 2,
      u: function () { return [1, 3]; },
      v: function (a) { return [2, a]; },
      uTxt: '(1, 3)', vTxt: '(2, a)',
      meta: 45, livre: 1, inicial: 5,
      ajuda: 'Arraste a ponta laranja de v para cima e para baixo até θ = 45°. Depois teste a = ' + MENOS + '4.'
    },
    {
      nome: 'Ortogonal 3D', dim: 3,
      u: function (a) { return [a, 2, -4]; },
      v: function (a) { return [3, 1 - a, 2]; },
      uTxt: '(a, 2, ' + MENOS + '4)', vTxt: '(3, 1 ' + MENOS + ' a, 2)',
      meta: 'orto', inicial: 0,
      ajuda: 'Aqui os dois vetores dependem de a. Arraste no desenho para girar a vista.'
    }
  ];

  var estado = {
    cena: 0,
    a: 0,
    yaw: -2.0,
    pitch: 0.4,
    arrastando: null, // 'v' (2D) ou 'girar' (3D)
    ultimo: null
  };

  var el = {}, ctx, larg = 0, alt = 0;

  function $(id) { return document.getElementById(id); }

  function arred(a) {
    a = Math.round(a * 10) / 10;
    return Math.max(-10, Math.min(10, a)) || 0;
  }

  /* ---------- Interface ---------- */

  function iniciar() {
    el.canvas = $('desafio-canvas');
    if (!el.canvas) return;
    ctx = el.canvas.getContext('2d');
    el.slider = $('desafio-slider');
    el.numero = $('desafio-numero');
    el.descricao = $('desafio-descricao');
    el.ajuda = $('desafio-ajuda');
    el.resultados = $('desafio-resultados');
    el.status = $('desafio-status');
    el.recentrar = $('desafio-recentrar');
    el.botoes = Array.prototype.slice.call(document.querySelectorAll('[data-cena]'));

    el.botoes.forEach(function (b) {
      b.addEventListener('click', function () { trocarCena(Number(b.getAttribute('data-cena'))); });
    });
    el.slider.addEventListener('input', function () { definirA(Number(el.slider.value)); });
    el.numero.addEventListener('change', lerCampo);
    el.numero.addEventListener('keydown', function (e) { if (e.key === 'Enter') lerCampo(); });
    el.recentrar.addEventListener('click', function () {
      estado.yaw = -2.0; estado.pitch = 0.4; desenhar();
    });

    el.canvas.addEventListener('pointerdown', aoApertar);
    el.canvas.addEventListener('pointermove', aoMover);
    el.canvas.addEventListener('pointerup', aoSoltar);
    el.canvas.addEventListener('pointercancel', aoSoltar);
    el.canvas.addEventListener('keydown', aoTeclar);

    window.addEventListener('resize', redimensionar);
    trocarCena(0);
    redimensionar();
  }

  function trocarCena(i) {
    estado.cena = i;
    var c = CENAS[i];
    el.botoes.forEach(function (b) {
      var ativo = Number(b.getAttribute('data-cena')) === i;
      b.classList.toggle('ativo', ativo);
      b.setAttribute('aria-pressed', ativo ? 'true' : 'false');
    });
    var metaTxt = c.meta === 'orto' ? 'u·v = 0 (vetores ortogonais)' : 'θ = ' + c.meta + '°';
    el.descricao.innerHTML = '<b>u</b> = ' + c.uTxt + ' &nbsp;·&nbsp; <b>v</b>(a) = ' + c.vTxt +
      ' &nbsp;·&nbsp; Meta: ' + metaTxt;
    el.ajuda.textContent = c.ajuda + ' Teclado: clique no desenho e use as setas' +
      (c.dim === 3 ? ' para girar.' : ' para mudar a (Shift = passo 1).');
    el.recentrar.hidden = c.dim !== 3;
    el.canvas.setAttribute('aria-label', 'Desenho da cena ' + (i + 1) + ': ' + c.nome);
    definirA(c.inicial);
  }

  function lerCampo() {
    var x = V.parseNumero(el.numero.value);
    if (isNaN(x)) {
      el.numero.setAttribute('aria-invalid', 'true');
      return;
    }
    el.numero.removeAttribute('aria-invalid');
    definirA(x);
  }

  function definirA(a) {
    estado.a = arred(a);
    el.slider.value = String(estado.a);
    el.numero.value = V.fmt(estado.a, 1);
    el.numero.removeAttribute('aria-invalid');
    atualizarPainel();
    desenhar();
  }

  function contaDot(u, v) {
    return u.map(function (x, i) { return V.termo(x, 1) + '·' + V.termo(v[i], 1); }).join(' + ');
  }

  function atualizarPainel() {
    var c = CENAS[estado.cena], a = estado.a;
    var u = c.u(a), v = c.v(a);
    var d = V.dot(u, v), nu = V.norma(u), nv = V.norma(v);
    var th = V.anguloGraus(u, v);

    el.resultados.innerHTML =
      linha('<b>u</b>', V.fmtVetor(u, 1)) +
      linha('<b>v</b>', V.fmtVetor(v, 1)) +
      linha('<b>u</b>·<b>v</b>', contaDot(u, v) + ' = <strong>' + V.fmt(d, 2) + '</strong>') +
      linha('|<b>u</b>|', V.fmt(nu, 2)) +
      linha('|<b>v</b>|', V.fmt(nv, 2)) +
      linha('θ', isNaN(th) ? '— (vetor nulo)' : V.fmt(th, 1) + '°');

    var ok, msg;
    if (c.meta === 'orto') {
      ok = Math.abs(d) < 0.05;
      msg = ok ? '✔ meta atingida: u·v = 0, os vetores são ortogonais.'
               : 'Meta: u·v = 0. Agora u·v = ' + V.fmt(d, 2) + '.';
    } else {
      ok = Math.abs(th - c.meta) < 0.5;
      msg = ok ? '✔ meta atingida: θ = ' + c.meta + '°.'
               : 'Meta: θ = ' + c.meta + '°. Agora θ = ' + V.fmt(th, 1) + '°.';
      if (!ok && Math.abs(th - (180 - c.meta)) < 0.5) {
        msg = 'θ = ' + (180 - c.meta) + '°. Este é o ângulo suplementar — a raiz falsa da equação.';
      }
    }
    estado.metaOk = ok;
    if (el.status.textContent !== msg) el.status.textContent = msg;
    el.status.className = 'desafio-status' + (ok ? ' ok' : '') + (/suplementar/.test(msg) ? ' alerta' : '');
  }

  function linha(rotulo, valor) {
    return '<div><dt>' + rotulo + '</dt><dd>' + valor + '</dd></div>';
  }

  /* ---------- Canvas ---------- */

  function redimensionar() {
    var caixa = el.canvas.parentElement.getBoundingClientRect();
    var w = Math.max(240, Math.floor(caixa.width));
    var h = Math.min(w, 480);
    var dpr = window.devicePixelRatio || 1;
    el.canvas.width = Math.round(w * dpr);
    el.canvas.height = Math.round(h * dpr);
    el.canvas.style.width = w + 'px';
    el.canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    larg = w; alt = h;
    desenhar();
  }

  function desenhar() {
    if (!ctx || !larg) return;
    ctx.clearRect(0, 0, larg, alt);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, larg, alt);
    var c = CENAS[estado.cena];
    var u = c.u(estado.a), v = c.v(estado.a);
    if (c.dim === 2) desenhar2D(u, v);
    else desenhar3D(u, v);
  }

  function seta(x0, y0, x1, y1, cor, largura) {
    var dx = x1 - x0, dy = y1 - y0, comp = Math.sqrt(dx * dx + dy * dy);
    ctx.strokeStyle = cor; ctx.fillStyle = cor; ctx.lineWidth = largura || 3;
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    if (comp < 2) return;
    var ang = Math.atan2(dy, dx), t = Math.min(12, comp * 0.5);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - t * Math.cos(ang - 0.4), y1 - t * Math.sin(ang - 0.4));
    ctx.lineTo(x1 - t * Math.cos(ang + 0.4), y1 - t * Math.sin(ang + 0.4));
    ctx.closePath(); ctx.fill();
  }

  function rotulo(texto, x, y, cor) {
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = cor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(texto, x, y);
  }

  /* ----- 2D ----- */

  function escala2D() { return Math.min(larg, alt) / 24; }

  function paraTela2D(x, y) {
    var e = escala2D();
    return [larg / 2 + x * e, alt / 2 - y * e];
  }

  function paraMundo2D(px, py) {
    var e = escala2D();
    return [(px - larg / 2) / e, (alt / 2 - py) / e];
  }

  function desenhar2D(u, v) {
    var e = escala2D(), ox = larg / 2, oy = alt / 2;
    var nx = Math.ceil(larg / 2 / e), ny = Math.ceil(alt / 2 / e);

    // grade
    ctx.lineWidth = 1;
    for (var i = -nx; i <= nx; i++) {
      ctx.strokeStyle = i % 2 === 0 ? '#e2e8f0' : '#f1f5f9';
      ctx.beginPath(); ctx.moveTo(ox + i * e, 0); ctx.lineTo(ox + i * e, alt); ctx.stroke();
    }
    for (var j = -ny; j <= ny; j++) {
      ctx.strokeStyle = j % 2 === 0 ? '#e2e8f0' : '#f1f5f9';
      ctx.beginPath(); ctx.moveTo(0, oy - j * e); ctx.lineTo(larg, oy - j * e); ctx.stroke();
    }
    // eixos
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(larg, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, alt); ctx.stroke();
    ctx.fillStyle = '#64748b'; ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (i = -nx; i <= nx; i++) {
      if (i !== 0 && i % 2 === 0) ctx.fillText(V.fmt(i, 0), ox + i * e, oy + 3);
    }
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (j = -ny; j <= ny; j++) {
      if (j !== 0 && j % 2 === 0) ctx.fillText(V.fmt(j, 0), ox - 4, oy - j * e);
    }
    ctx.textAlign = 'left';
    ctx.fillText('x', larg - 12, oy - 10);
    ctx.fillText('y', ox + 6, 10);

    // marca de ângulo
    var nu = V.norma(u), nv = V.norma(v);
    if (nu > 0 && nv > 0) {
      var ok = estado.metaOk;
      var corAng = ok ? COR_OK : '#7c3aed';
      ctx.strokeStyle = corAng; ctx.lineWidth = 2;
      if (CENAS[estado.cena].meta === 'orto' && ok) {
        var s = 16, uh = [u[0] / nu, u[1] / nu], vh = [v[0] / nv, v[1] / nv];
        ctx.beginPath();
        ctx.moveTo(ox + uh[0] * s, oy - uh[1] * s);
        ctx.lineTo(ox + (uh[0] + vh[0]) * s, oy - (uh[1] + vh[1]) * s);
        ctx.lineTo(ox + vh[0] * s, oy - vh[1] * s);
        ctx.stroke();
      } else {
        var angU = Math.atan2(u[1], u[0]), angV = Math.atan2(v[1], v[0]);
        var dif = angV - angU;
        while (dif > Math.PI) dif -= 2 * Math.PI;
        while (dif <= -Math.PI) dif += 2 * Math.PI;
        var r = 28;
        ctx.beginPath();
        ctx.arc(ox, oy, r, -angU, -angU - dif, dif > 0);
        ctx.stroke();
        var meio = angU + dif / 2;
        ctx.fillStyle = corAng; ctx.font = 'bold 13px system-ui, sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('θ', ox + Math.cos(meio) * (r + 12), oy - Math.sin(meio) * (r + 12));
      }
    }

    // vetores
    var pu = paraTela2D(u[0], u[1]), pv = paraTela2D(v[0], v[1]);
    seta(ox, oy, pu[0], pu[1], COR_U, 3);
    seta(ox, oy, pv[0], pv[1], COR_V, 3);
    rotulo('u', pu[0] + desloc(u)[0], pu[1] + desloc(u)[1], COR_U);
    rotulo('v', pv[0] + desloc(v)[0], pv[1] + desloc(v)[1], COR_V);

    // alça de arrastar
    ctx.beginPath();
    ctx.arc(pv[0], pv[1], estado.arrastando === 'v' ? 10 : 8, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgba(234, 88, 12, 0.25)'; ctx.fill();
    ctx.strokeStyle = COR_V; ctx.lineWidth = 2; ctx.stroke();
  }

  // empurra o rótulo para fora da ponta da seta
  function desloc(w) {
    var n = Math.sqrt(w[0] * w[0] + w[1] * w[1]) || 1;
    return [w[0] / n * 16, -w[1] / n * 16];
  }

  /* ----- 3D ----- */

  function escala3D() { return Math.min(larg, alt) / 28; }

  function projetar(P) {
    var x = P[0], y = P[1], z = P[2];
    var cy = Math.cos(estado.yaw), sy = Math.sin(estado.yaw);
    var cp = Math.cos(estado.pitch), sp = Math.sin(estado.pitch);
    var x1 = x * cy - y * sy, y1 = x * sy + y * cy;
    var tx = x1, ty = z * cp + y1 * sp;
    var e = escala3D();
    return [larg / 2 + tx * e, alt / 2 - ty * e];
  }

  function linha3D(A, B, cor, largura, tracejado) {
    var a = projetar(A), b = projetar(B);
    ctx.strokeStyle = cor; ctx.lineWidth = largura || 1;
    ctx.setLineDash(tracejado ? [4, 4] : []);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.setLineDash([]);
  }

  function desenhar3D(u, v) {
    var i;
    // grade no plano z = 0
    for (i = -10; i <= 10; i += 2) {
      linha3D([i, -10, 0], [i, 10, 0], '#eef2f7', 1);
      linha3D([-10, i, 0], [10, i, 0], '#eef2f7', 1);
    }
    // eixos
    var eixos = [['x', [1, 0, 0]], ['y', [0, 1, 0]], ['z', [0, 0, 1]]];
    eixos.forEach(function (par) {
      var d = par[1];
      linha3D(V.esc(-10, d), [0, 0, 0], '#94a3b8', 1, true);
      linha3D([0, 0, 0], V.esc(10, d), '#475569', 1.5);
      var p = projetar(V.esc(11, d));
      rotulo(par[0], p[0], p[1], '#475569');
    });

    // projeções tracejadas até o plano xy (ajudam a ver a profundidade)
    [[u, COR_U], [v, COR_V]].forEach(function (par) {
      var w = par[0];
      linha3D(w, [w[0], w[1], 0], par[1], 1, true);
      linha3D([0, 0, 0], [w[0], w[1], 0], par[1], 1, true);
    });

    var o = projetar([0, 0, 0]), pu = projetar(u), pv = projetar(v);
    seta(o[0], o[1], pu[0], pu[1], estado.metaOk ? COR_OK : COR_U, 3);
    seta(o[0], o[1], pv[0], pv[1], estado.metaOk ? COR_OK : COR_V, 3);
    rotulo('u', pu[0] + 12, pu[1] - 10, COR_U);
    rotulo('v', pv[0] + 12, pv[1] - 10, COR_V);
  }

  /* ---------- Ponteiro e teclado ---------- */

  function posicao(e) {
    var r = el.canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  function aoApertar(e) {
    var c = CENAS[estado.cena], p = posicao(e);
    if (c.dim === 2) {
      var v = c.v(estado.a), pv = paraTela2D(v[0], v[1]);
      var raio = e.pointerType === 'touch' ? 32 : 18;
      if (Math.hypot(p[0] - pv[0], p[1] - pv[1]) > raio) return;
      estado.arrastando = 'v';
    } else {
      estado.arrastando = 'girar';
    }
    estado.ultimo = p;
    el.canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
    desenhar();
  }

  function aoMover(e) {
    var c = CENAS[estado.cena], p = posicao(e);
    if (!estado.arrastando) {
      if (c.dim === 2) {
        var v = c.v(estado.a), pv = paraTela2D(v[0], v[1]);
        el.canvas.style.cursor = Math.hypot(p[0] - pv[0], p[1] - pv[1]) <= 18 ? 'grab' : 'default';
      } else {
        el.canvas.style.cursor = 'grab';
      }
      return;
    }
    if (estado.arrastando === 'v') {
      var m = paraMundo2D(p[0], p[1]);
      definirA(m[c.livre]);
    } else {
      var dx = p[0] - estado.ultimo[0], dy = p[1] - estado.ultimo[1];
      estado.yaw += dx * 0.01;
      estado.pitch = Math.max(-1.5, Math.min(1.5, estado.pitch + dy * 0.01));
      estado.ultimo = p;
      desenhar();
    }
  }

  function aoSoltar(e) {
    if (!estado.arrastando) return;
    estado.arrastando = null;
    if (el.canvas.hasPointerCapture(e.pointerId)) el.canvas.releasePointerCapture(e.pointerId);
    desenhar();
  }

  function aoTeclar(e) {
    var c = CENAS[estado.cena];
    var teclas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    var t = teclas[e.key];
    if (!t) return;
    e.preventDefault();
    if (c.dim === 3) {
      estado.yaw += t[0] * 0.1;
      estado.pitch = Math.max(-1.5, Math.min(1.5, estado.pitch - t[1] * 0.1));
      desenhar();
    } else {
      var passo = e.shiftKey ? 1 : 0.1;
      definirA(estado.a + (t[0] + t[1]) * passo);
    }
  }

  V.desafio = { iniciar: iniciar, CENAS: CENAS, _estado: estado, _definirA: function (a) { definirA(a); } };
})(Vetores);
