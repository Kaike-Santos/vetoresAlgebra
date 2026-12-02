/* quiz.js — questionário adaptativo (motor + interface). */
var Vetores = (function (g) { return g.Vetores || (g.Vetores = {}); })(
  typeof globalThis !== 'undefined' ? globalThis : window
);

(function (V) {
  'use strict';

  var SUBTEMAS = ['prod-escalar', 'angulo', 'ortogonal', 'param-ortog', 'param-angulo'];
  var ANCORA = {
    'prod-escalar': '#f-produto',
    'angulo': '#f-angulo',
    'ortogonal': '#f-ortogonal',
    'param-ortog': '#f-metodo',
    'param-angulo': '#f-raiz-falsa'
  };
  var BASE = 10, MAXIMO = 25;
  var CHAVE_ESTADO = 'quiz', CHAVE_HIST = 'historico';

  var estado, questao, el = {};

  /* ---------- Motor ---------- */

  function embaralhar(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function novoEstado() {
    var e = { pesos: {}, seguidos: {}, historico: [], fila: [], atual: null, fim: false };
    SUBTEMAS.forEach(function (s) { e.pesos[s] = 1; e.seguidos[s] = 0; e.fila.push(s, s); });
    embaralhar(e.fila);
    return e;
  }

  function estadoValido(e) {
    return e && typeof e === 'object' && e.pesos && e.seguidos && Array.isArray(e.historico) &&
      Array.isArray(e.fila) && SUBTEMAS.every(function (s) { return typeof e.pesos[s] === 'number'; });
  }

  function salvar() { V.storage.gravar(CHAVE_ESTADO, estado); }

  function terminou() {
    var n = estado.historico.length;
    if (n >= MAXIMO) return true;
    if (n < BASE || estado.fila.length) return false;
    return SUBTEMAS.every(function (s) { return estado.seguidos[s] >= 2; });
  }

  // Sorteio proporcional ao peso, sem repetir o mesmo subtema 3 vezes seguidas.
  function sortearSubtema() {
    var h = estado.historico, proibido = null;
    if (h.length >= 2 && h[h.length - 1].subtema === h[h.length - 2].subtema) proibido = h[h.length - 1].subtema;
    var candidatos = SUBTEMAS.filter(function (s) { return s !== proibido; });
    var total = candidatos.reduce(function (t, s) { return t + estado.pesos[s]; }, 0);
    var x = Math.random() * total;
    for (var i = 0; i < candidatos.length; i++) {
      x -= estado.pesos[candidatos[i]];
      if (x < 0) return candidatos[i];
    }
    return candidatos[candidatos.length - 1];
  }

  function registrar(subtema, acertou) {
    estado.historico.push({ subtema: subtema, acertou: acertou });
    if (acertou) {
      estado.pesos[subtema] = Math.max(1, estado.pesos[subtema] - 1);
      estado.seguidos[subtema] += 1;
    } else {
      estado.pesos[subtema] += 2;
      estado.seguidos[subtema] = 0;
    }
    var hist = V.storage.ler(CHAVE_HIST, {});
    if (!hist[subtema]) hist[subtema] = { acertos: 0, total: 0 };
    hist[subtema].total += 1;
    if (acertou) hist[subtema].acertos += 1;
    V.storage.gravar(CHAVE_HIST, hist);
  }

  function gerarAtual() {
    var a = estado.atual;
    return V.GERADORES[a.subtema].gerar(V.mulberry32(a.semente));
  }

  /* ---------- Interface ---------- */

  function criar(tag, attrs, filhos) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === 'html') n.innerHTML = attrs[k];
      else if (k === 'text') n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (filhos || []).forEach(function (f) { if (f) n.appendChild(f); });
    return n;
  }

  function iniciar() {
    el.corpo = document.getElementById('quiz-corpo');
    if (!el.corpo) return;
    el.progresso = document.getElementById('quiz-progresso');
    el.tag = document.getElementById('quiz-subtema');
    el.hist = document.getElementById('quiz-historico');
    document.getElementById('quiz-reiniciar').addEventListener('click', function () {
      if (estado.historico.length && !window.confirm('Reiniciar o questionário? O histórico geral continua salvo.')) return;
      recomecar();
    });

    var salvo = V.storage.ler(CHAVE_ESTADO, null);
    estado = estadoValido(salvo) ? salvo : novoEstado();
    if (estado.fim) mostrarFinal();
    else if (!estado.atual || estado.atual.respondida || !V.GERADORES[estado.atual.subtema]) proxima(false);
    else mostrarQuestao(false);
    mostrarHistorico();
  }

  function recomecar() {
    estado = novoEstado();
    salvar();
    proxima(true);
  }

  function proxima(focar) {
    if (terminou()) {
      estado.fim = true;
      estado.atual = null;
      salvar();
      mostrarFinal();
      return;
    }
    var subtema = estado.fila.length ? estado.fila.shift() : sortearSubtema();
    estado.atual = { subtema: subtema, semente: Math.floor(Math.random() * 4294967296), respondida: false };
    salvar();
    mostrarQuestao(focar);
  }

  function atualizarTopo() {
    var n = estado.historico.length;
    if (estado.fim) {
      el.progresso.textContent = 'Concluído: ' + n + ' questões';
      el.tag.textContent = '';
      el.tag.hidden = true;
    } else {
      el.progresso.textContent = 'Questão ' + (n + 1) + ' de ~' + BASE + '–' + MAXIMO +
        (n < BASE ? ' (fase base)' : ' (fase adaptativa)');
      el.tag.textContent = V.GERADORES[estado.atual.subtema].nome;
      el.tag.hidden = false;
    }
  }

  function mostrarQuestao(focar) {
    questao = gerarAtual();
    atualizarTopo();
    el.corpo.innerHTML = '';

    var enunciado = criar('p', { 'class': 'quiz-enunciado', id: 'quiz-enunciado', html: questao.enunciado });
    var aviso = criar('p', { 'class': 'quiz-aviso', role: 'alert' });
    var retorno = criar('div', { 'class': 'quiz-retorno', 'aria-live': 'polite' });
    el.aviso = aviso; el.retorno = retorno;
    el.corpo.appendChild(enunciado);

    if (questao.tipo === 'numero') {
      var entrada = criar('input', {
        id: 'quiz-resposta', type: 'text', inputmode: 'text', autocomplete: 'off',
        spellcheck: 'false', 'aria-describedby': 'quiz-enunciado quiz-formatos'
      });
      var form = criar('form', { 'class': 'quiz-form' }, [
        criar('label', { 'for': 'quiz-resposta', text: 'Sua resposta' }),
        criar('div', { 'class': 'quiz-linha' }, [entrada, criar('button', { type: 'submit', 'class': 'botao', text: 'Responder' })]),
        criar('p', { id: 'quiz-formatos', 'class': 'quiz-formatos', text: 'Aceita: 4, −4, 1,5, −1/3, √14, 2√3.' })
      ]);
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        responder(entrada.value);
      });
      el.corpo.appendChild(form);
      el.entrada = entrada;
      if (focar) entrada.focus({ preventScroll: true });
    } else {
      var grupo = criar('div', { 'class': 'quiz-opcoes', role: 'group', 'aria-labelledby': 'quiz-enunciado' });
      questao.opcoes.forEach(function (op) {
        var b = criar('button', { type: 'button', 'class': 'botao opcao', text: op });
        b.addEventListener('click', function () { responder(op, b); });
        grupo.appendChild(b);
      });
      el.corpo.appendChild(grupo);
      el.entrada = null;
      if (focar) grupo.firstChild.focus({ preventScroll: true });
    }
    el.corpo.appendChild(aviso);
    el.corpo.appendChild(retorno);
  }

  function responder(entrada, botaoEscolhido) {
    if (estado.atual.respondida) return;
    var r = V.corrigir(questao, entrada);
    if (!r.valido) {
      el.aviso.textContent = 'Formato inválido. Exemplos: 4, −4, 1,5, −1/3, √14. (Não conta como erro.)';
      return;
    }
    el.aviso.textContent = '';
    estado.atual.respondida = true;
    registrar(estado.atual.subtema, r.correta);
    salvar();

    // trava a resposta
    Array.prototype.forEach.call(el.corpo.querySelectorAll('input, .quiz-form button, .opcao'), function (n) {
      n.disabled = true;
    });
    if (botaoEscolhido) botaoEscolhido.classList.add(r.correta ? 'certa' : 'errada');

    var proximaBtn = criar('button', { type: 'button', 'class': 'botao primario', text: 'Próxima' });
    proximaBtn.addEventListener('click', function () { proxima(true); });

    if (r.correta) {
      el.retorno.className = 'quiz-retorno certo';
      el.retorno.appendChild(criar('p', { 'class': 'quiz-titulo', text: '✔ Correto!' }));
      el.retorno.appendChild(criar('p', { 'class': 'quiz-porque', html: questao.porque }));
    } else {
      el.retorno.className = 'quiz-retorno errado';
      el.retorno.appendChild(criar('p', { 'class': 'quiz-titulo', html: '✘ Resposta certa: <strong>' + questao.respostaTexto + '</strong>' }));
      el.retorno.appendChild(criar('p', { text: questao.explicacao }));
      var ol = criar('ol', { 'class': 'quiz-passos' });
      questao.passos.forEach(function (p) { ol.appendChild(criar('li', { html: p })); });
      el.retorno.appendChild(criar('p', { 'class': 'quiz-sub', text: 'Passo a passo' }));
      el.retorno.appendChild(ol);
      if (r.dica) el.retorno.appendChild(criar('p', { 'class': 'quiz-dica', html: '<strong>Dica:</strong> ' + r.dica }));
    }
    el.retorno.appendChild(proximaBtn);
    proximaBtn.focus({ preventScroll: true });
    mostrarHistorico();
  }

  function mostrarFinal() {
    atualizarTopo();
    el.corpo.innerHTML = '';
    var porSub = {};
    SUBTEMAS.forEach(function (s) { porSub[s] = { acertos: 0, total: 0 }; });
    estado.historico.forEach(function (h) {
      porSub[h.subtema].total += 1;
      if (h.acertou) porSub[h.subtema].acertos += 1;
    });
    var totalAcertos = estado.historico.filter(function (h) { return h.acertou; }).length;

    var tabela = criar('table', { 'class': 'quiz-tabela' });
    tabela.appendChild(criar('thead', {}, [criar('tr', {}, [
      criar('th', { scope: 'col', text: 'Subtema' }), criar('th', { scope: 'col', text: 'Acertos' })
    ])]));
    var tbody = criar('tbody');
    var fraco = null, piorTaxa = 2;
    SUBTEMAS.forEach(function (s) {
      var d = porSub[s];
      tbody.appendChild(criar('tr', {}, [
        criar('td', { text: V.GERADORES[s].nome }),
        criar('td', { text: d.acertos + ' de ' + d.total })
      ]));
      if (d.total) {
        var taxa = d.acertos / d.total;
        if (taxa < piorTaxa || (taxa === piorTaxa && fraco && d.total - d.acertos > porSub[fraco].total - porSub[fraco].acertos)) {
          piorTaxa = taxa; fraco = s;
        }
      }
    });
    tabela.appendChild(tbody);

    el.corpo.appendChild(criar('p', { 'class': 'quiz-titulo', tabindex: '-1', id: 'quiz-final',
      text: 'Você acertou ' + totalAcertos + ' de ' + estado.historico.length + ' questões.' }));
    el.corpo.appendChild(tabela);
    if (fraco && piorTaxa < 1) {
      el.corpo.appendChild(criar('p', { 'class': 'quiz-dica', html:
        '<strong>Para revisar:</strong> ' + V.GERADORES[fraco].nome + '. ' +
        '<a href="' + ANCORA[fraco] + '">Releia este tópico nos Fundamentos</a>.' }));
    } else {
      el.corpo.appendChild(criar('p', { 'class': 'quiz-dica', text: 'Nenhum ponto fraco nesta rodada. Muito bem!' }));
    }
    var refazer = criar('button', { type: 'button', 'class': 'botao primario', text: 'Refazer' });
    refazer.addEventListener('click', recomecar);
    el.corpo.appendChild(refazer);
    mostrarHistorico();
  }

  function mostrarHistorico() {
    var hist = V.storage.ler(CHAVE_HIST, {});
    var itens = SUBTEMAS.filter(function (s) { return hist[s] && hist[s].total; });
    if (!itens.length) {
      el.hist.textContent = 'Nenhuma questão respondida ainda.';
      return;
    }
    el.hist.innerHTML = '';
    var ul = criar('ul');
    itens.forEach(function (s) {
      ul.appendChild(criar('li', { text: V.GERADORES[s].nome + ': ' + hist[s].acertos + ' de ' + hist[s].total }));
    });
    el.hist.appendChild(ul);
  }

  V.quiz = { iniciar: iniciar, _estado: function () { return estado; } };
})(Vetores);
