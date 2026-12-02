# Descobrindo o parâmetro — vetores e produto escalar

**Acesse o site: https://descobrindoparametro.vercel.app/**

Roteiro didático interativo de **Geometria Analítica** (UNASP, Ciência da Computação, 4º semestre),
feito para ensinar a resolver um tipo de questão que aparece muito em produto escalar:

> *Determine **a** para que os vetores **u** e **v** sejam ortogonais* — ou *formem um ângulo de 45°*.

O site junta explicação, exemplos do dia a dia, um desafio interativo, um questionário que se adapta
ao aluno e um tutorial para refazer tudo no GeoGebra. O tema vem da 3ª Lista de Exercícios – Produto Escalar
(questões 2, 5, 7, 9 e 12).

## O que você aprende

- O que são vetores em 2D e 3D, suas componentes e o módulo: |u| = √(x² + y² + z²).
- Como calcular o produto escalar: u·v = x₁x₂ + y₁y₂ + z₁z₂.
- Como achar o ângulo entre dois vetores: cos θ = (u·v) / (|u|·|v|).
- Quando dois vetores são ortogonais: u·v = 0.
- O **método do parâmetro** em 4 passos: escrever a condição, substituir, resolver e **conferir**.
- O cuidado com a **raiz falsa**: quando o problema dá um ângulo, a equação vira de 2º grau e uma das
  raízes pode dar o ângulo suplementar (135° em vez de 45°). Por isso é preciso conferir o sinal de u·v.

## Como usar o site

O menu no topo leva a cada parte. A ordem sugerida é a mesma do menu:

1. **Início**: o que você vai aprender. O botão "Ir para o desafio" leva direto à parte interativa.
2. **Fundamentos**: a teoria em cartões curtos, cada um com um exemplo resolvido.
   Termina com o método em 4 passos e o aviso sobre a raiz falsa.
3. **Aplicações**: a mesma conta em situações reais, cada uma com a situação, onde o vetor aparece e a conta:
   - empurrar um carrinho de compras (trabalho nulo, a = −1);
   - canto de parede num jogo 3D (ângulo reto, m = 4);
   - avião com vento lateral (ângulo de 45°, a = 1; a = −4 é a raiz falsa).
4. **Desafio**: escolha uma das 3 cenas e mude o parâmetro *a* até atingir a meta.
   - Cena 1 (ortogonal 2D) e cena 2 (ângulo de 45°): arraste a ponta laranja do vetor **v**
     ou use o controle deslizante ou o campo numérico.
   - Cena 3 (ortogonal 3D): os dois vetores dependem de *a*. Arraste no desenho para girar a vista.
   - O painel mostra ao vivo u, v, a conta de u·v, os módulos e o ângulo, e avisa quando a meta é atingida.
     Na cena 2, em a = −4, ele mostra que aquele é o ângulo suplementar (a raiz falsa).
   - Pelo teclado: clique no desenho e use as setas. Nas cenas 2D elas mudam *a* (com Shift, de 1 em 1);
     na cena 3D, giram a vista.
5. **Questionário**: as questões são geradas na hora, com números novos a cada vez.
   - Primeiro vêm 10 questões base, 2 de cada tema: produto escalar e módulo, ângulo entre vetores,
     ortogonalidade, parâmetro por ortogonalidade e parâmetro por ângulo dado.
   - Depois, o questionário insiste nos temas em que você errou mais. Ele termina quando você acerta
     2 seguidas em todos os temas ou ao chegar em 25 questões.
   - Ao acertar, uma frase curta explica por que está certo. Ao errar, aparecem a resposta certa,
     o passo a passo e uma dica sobre o erro mais provável.
   - Respostas aceitas: `4`, `-4`, `1,5`, `-1/3`, `√14`, `2√3`. Um formato inválido não conta como erro.
   - O progresso fica salvo no navegador: dá para fechar a página e continuar depois.
     No fim, o site mostra os acertos por tema e um link para revisar o tema mais fraco.
6. **Tutorial GeoGebra**: passo a passo para montar a cena 2 do desafio na calculadora GeoGebra
   (controle deslizante, vetores, produto escalar e o ângulo (v, u)).

Funciona no computador e no celular.

## Rodar no seu computador

Não precisa instalar nada: baixe ou clone o repositório e dê dois cliques em `index.html`.

```
git clone https://github.com/Kaike-Santos/vetoresAlgebra.git
```

## Como foi feito

- Página única em **HTML, CSS e JavaScript puros**: sem framework, sem etapa de build, sem servidor e sem bibliotecas externas.
- Os desenhos do desafio (2D e 3D) são feitos à mão em `<canvas>`, com projeção 3D própria.
- O **gabarito vem do código**: cada questão é construída a partir da resposta, resolvida e conferida pelo próprio gerador.
  Nenhuma resposta é digitada à mão.
- A identidade visual (cores, espaçamentos, ícones e figuras em SVG) está documentada em
  [`docs/identidade-visual.md`](docs/identidade-visual.md). As cores e medidas ficam como variáveis no início de `css/style.css`.

```
index.html                 a página
css/style.css              estilos e identidade visual
docs/identidade-visual.md  tokens, componentes e tabela de contraste
js/mat.js                  funções matemáticas puras (produto escalar, módulo, ângulo...)
js/geradores.js            geradores das questões e correção das respostas
js/desafio.js              desafio interativo em canvas 2D/3D
js/quiz.js                 questionário adaptativo
js/storage.js              progresso salvo no navegador (localStorage)
js/app.js                  menu, rolagem e seção ativa
tests/testar.js            testes automáticos (Node)
```

## Testes

Com o [Node.js](https://nodejs.org) instalado, rode na pasta do projeto:

```
node tests/testar.js
```

O teste confere as funções matemáticas com casos feitos à mão, a leitura das respostas e, para cada um dos
5 tipos de questão, **2000 questões sorteadas**. Em cada questão, ele substitui a resposta de volta e verifica
que a condição vale (u·v = 0 ou o ângulo pedido). Também confere que a raiz falsa dá o ângulo suplementar e que
nenhum texto sai com `NaN` ou `undefined`. No fim imprime `OK: N casos` ou a lista de falhas.

## Publicação

O site está publicado na **Vercel**: https://descobrindoparametro.vercel.app/

Como é um site estático, não há comando de build: basta servir os arquivos da raiz do repositório.

## Colaboradores

- Kaike Machado
- Esther Santos
- Maria Eduarda Gobira
- João Nelson Louzeiros
- Gabriel Lima

Trabalho de Geometria Analítica — UNASP, Ciência da Computação, 4º semestre.
Código e textos criados com apoio de IA (Claude) e revisados pelo grupo.
