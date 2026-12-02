# Identidade visual

Direção: limpa, fria e precisa. Fundo branco azulado, azul como cor principal, papel quadriculado discreto, linhas finas e objetos em cores distintas sobre uma interface neutra. Tudo em `css/style.css`, com fonte do sistema e sem recursos externos. Não há tema escuro.

## Tokens (`:root`)

Cores de interface

| Token | Valor | Uso |
|---|---|---|
| `--cor-fundo` | `#F7FAFF` | fundo da página |
| `--cor-superficie` | `#FFFFFF` | cards, painéis, menu |
| `--cor-superficie-2` | `#EEF4FC` | fórmulas, código, status neutro |
| `--cor-borda` | `#D5E0EE` | bordas de 1px |
| `--cor-borda-forte` | `#B7C8DE` | botões secundários, canvas, card do método |
| `--cor-borda-campo` | `#7C93B2` | contorno de campos (derivado, igual a `--cor-eixo`) |
| `--cor-texto` | `#0F1F33` | texto principal |
| `--cor-texto-suave` | `#51647D` | texto secundário, notas |
| `--cor-primaria` | `#1F5FBF` | links, botão primário, foco, sublinhado do menu |
| `--cor-primaria-forte` | `#174A96` | hover do primário, texto sobre `--cor-primaria-suave` |
| `--cor-primaria-suave` | `#E3EDFB` | estado ativo, tags, callout informativo |
| `--cor-primaria-borda` | `#BCD1F0` | borda de tags e callout informativo (derivado) |
| `--cor-acento` | `#0B7A9B` | sobretítulo da seção Início |
| `--cor-foco` | `#1F5FBF` | contorno de foco (2px, afastado 2px) |

Estados (texto / fundo / borda)

| Estado | Texto | Fundo | Borda (derivada) |
|---|---|---|---|
| acerto | `--cor-acerto` `#0F766E` | `--cor-acerto-fundo` `#E3F4F1` | `--cor-acerto-borda` `#A9D9D0` |
| erro | `--cor-erro` `#B42343` | `--cor-erro-fundo` `#FBE9ED` | `--cor-erro-borda` `#EDB9C5` |
| aviso | `--cor-aviso` `#8A5A00` | `--cor-aviso-fundo` `#FFF3D6` | `--cor-aviso-borda` `#EFD08A` |

Laboratório (definidos, ainda **não** lidos pelo JavaScript)

`--cor-grade #DCE6F3`, `--cor-grade-fina #EAF0F8` (derivado, linhas menores), `--cor-eixo #7C93B2`, `--vec-u #1F5FBF`, `--vec-v #0B7A9B`, `--vec-resultado #5B4BC4`. O canvas continua com as cores fixas de `js/desafio.js` (u azul, v laranja). Quando o grupo quiser, o JS pode ler esses valores com `getComputedStyle(document.documentElement).getPropertyValue('--vec-u')`.

Forma, espaço e tipo

- Raios: `--raio-sm 4px` (tags, marcadores), `--raio-md 6px` (botões, campos, fórmulas), `--raio-lg 8px` (cards, painéis). Nada em formato de pílula.
- Sombra: `--sombra` = borda de 1px + `0 1px 2px rgba(15,31,51,.06), 0 1px 1px rgba(15,31,51,.04)`.
- Espaço (múltiplos de 4px): `--esp-1 4` · `--esp-2 8` · `--esp-3 12` · `--esp-4 16` · `--esp-5 20` · `--esp-6 24` · `--esp-7 32` · `--esp-8 48`.
- `--largura 960px` (leitura), `--topo 56px` (menu), `--alvo 40px` (altura mínima de alvos de toque).
- Fontes: `--fonte` (system-ui), `--fonte-mat` (`"Cambria Math", "STIX Two Math", Georgia, serif`, só em `.formula` e na marca `u·v = 0`), `--fonte-mono` (comandos do GeoGebra).

## Regras de uso

1. Componentes usam só variáveis. Cor nova entra primeiro em `:root`.
2. Azul primário é para ação e estado ativo. Verde, vermelho e âmbar só para acerto, erro e aviso.
3. Superfície: borda de 1px + `--sombra`. Sem sombras pesadas, sem gradientes decorativos.
4. Grade quadriculada (gradientes CSS) só em fundos pontuais: faixa da seção Início (`.faixa-grade`) e card do método em 4 passos (`.cartao.destaque`).
5. Fórmulas sempre em `.formula`; exemplos em `.exemplo` (borda tracejada, como linha de construção).
6. Listas numeradas usam marcadores quadrados de 4px de raio (`.passos`, `.quiz-passos`, `.tutorial`).

## Componentes e classes

Os nomes usados pelo JavaScript foram mantidos e estilizados como estão. Os nomes pedidos no briefing funcionam como sinônimos:

- Botões: `.botao` = `.btn` = `.btn-secundario`; `.botao.primario` = `.btn-primario`; `.botao.pequeno`. Estados: hover, `:focus-visible`, `:active`, `:disabled`.
- Cards: `.cartao` = `.card`; `.cartao.destaque` (método); `.cartao.alerta` = `.callout-aviso` (raiz falsa); `.callout` / `.callout-info` (informativo).
- Laboratório: `.desafio-descricao`, `#desafio-canvas` (só a moldura), `.desafio-painel`, `.desafio-resultados`, `.desafio-status` (`.ok`, `.alerta`), `.badge` / `.badge-meta`.
- Questionário: `.quiz`, `.quiz-topo`, `.quiz-tag`, `.quiz-enunciado`, `#quiz-resposta`, `.opcao` (`.certa`, `.errada`), `.quiz-aviso`, `.quiz-retorno` (`.certo`, `.errado`), `.quiz-passos`, `.quiz-dica`, `.quiz-tabela`, `.quiz-barra` (pronta; ainda não gerada pelo JS).
- Tutorial: `.tutorial > li` numerado, `pre`/`code` em fundo claro, `.mostra`, `.aviso-verificar`.

Exemplo de barra de progresso, quando o JS passar a gerá-la:

```html
<div class="quiz-barra"><span style="--progresso: 40%"></span></div>
```

## Ícones e figuras

- Ícones de traço (24×24, `stroke-width 1.75`, `currentColor`) ficam num sprite SVG no início do `<body>`, com ids `ic-*`. Uso: `<svg class="icone" aria-hidden="true"><use href="#ic-vetor"></use></svg>`. Títulos de seção usam `.icone icone-secao` (quadrado de 36px em `--cor-primaria-suave`).
- Figuras ilustrativas (`.inicio-figura`, `.app-figura`) são SVG inline sobre o padrão quadriculado `#ic-grade`, com u em `--vec-u`, v em `--vec-v`, ângulo em `--vec-resultado` e raiz falsa tracejada em `--cor-erro`. São decorativas (`aria-hidden`), o texto ao lado continua sendo o conteúdo.

## Contraste (WCAG 2.1)

Nenhum valor de partida precisou de ajuste: todos os pares de texto passam de 4,5:1.

| Texto / fundo | Razão |
|---|---|
| texto / fundo | 15,88 |
| texto / superfície | 16,61 |
| texto / superfície-2 | 15,02 |
| texto / primária-suave | 14,06 |
| texto / acerto-fundo · erro-fundo · aviso-fundo | 14,62 · 14,22 · 15,06 |
| texto-suave / fundo · superfície · superfície-2 | 5,79 · 6,05 · 5,47 |
| primária / superfície · fundo · superfície-2 | 6,09 · 5,82 · 5,51 |
| primária / primária-suave | 5,16 |
| primária-forte / primária-suave | 7,24 |
| branco / primária · primária-forte | 6,09 · 8,55 |
| acento / superfície · fundo | 4,92 · 4,70 |
| acerto / acerto-fundo | 4,82 |
| erro / erro-fundo | 5,51 |
| aviso / aviso-fundo | 5,37 |

Elementos não textuais (mínimo 3:1): `--cor-borda-campo` / `--cor-eixo` sobre branco = 3,15; foco `--cor-primaria` sobre branco = 6,09. `--cor-borda-forte` (1,70) é decorativa e não é usada como único contorno de campo.

Script usado (rode no console do navegador ou com `node`):

```js
const L = h => { const c = [1,3,5].map(i => parseInt(h.substr(i,2),16)/255)
  .map(v => v <= 0.03928 ? v/12.92 : ((v+0.055)/1.055)**2.4);
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2]; };
const razao = (a, b) => { const x = L(a), y = L(b);
  return ((Math.max(x,y)+0.05) / (Math.min(x,y)+0.05)).toFixed(2); };
console.log(razao('#0F1F33', '#F7FAFF')); // 15.88
console.log(razao('#0B7A9B', '#F7FAFF')); // 4.70
```
