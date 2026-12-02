# Descobrindo o parâmetro — vetores e produto escalar

Roteiro didático interativo de **Geometria Analítica** (UNASP, Ciência da Computação, 4º semestre).
Tema do grupo: *descobrir o parâmetro*, ou seja, achar `a` para que dois vetores sejam ortogonais ou formem um ângulo dado
(3ª Lista – Produto Escalar, questões 2, 5, 7, 9 e 12).

Site estático de página única, em HTML, CSS e JavaScript puros (sem framework, sem build, sem backend).

## Como abrir

- **No computador:** dê dois cliques em `index.html`. Funciona direto pelo `file://`.
- **Online:** veja "Publicar no GitHub Pages" abaixo.

## Seções

1. Início
2. Fundamentos (vetor, módulo, produto escalar, ângulo, ortogonalidade, método do parâmetro, raiz falsa)
3. Aplicações (empurrar um carrinho, canto de parede num jogo 3D, avião com vento lateral)
4. Desafio (3 cenas: ortogonal 2D, ângulo 45°, ortogonal 3D)
5. Questionário adaptativo (questões geradas na hora, com gabarito calculado pelo código)
6. Tutorial GeoGebra

## Estrutura

```
index.html
README.md
css/style.css
js/mat.js         funções matemáticas puras (sem DOM)
js/geradores.js   geradores de questões (sem DOM)
js/storage.js     progresso no localStorage (prefixo "vetores-param:")
js/desafio.js     desafio interativo em canvas 2D/3D
js/quiz.js        motor adaptativo + interface do questionário
js/app.js         menu, rolagem e seção ativa
tests/testar.js   testes (Node)
```

## Identidade visual

Cores, raios, sombra, espaçamento e fontes estão como variáveis em `:root` no início de `css/style.css`
(`--cor-*`, `--raio-*`, `--esp-1` a `--esp-8`, `--vec-*`). Componentes usam só essas variáveis.
Regras de uso e tabela de contraste: [`docs/identidade-visual.md`](docs/identidade-visual.md).

## Testes

Precisa do [Node.js](https://nodejs.org) instalado:

```
node tests/testar.js
```

Confere as funções de `mat.js`, o `parseNumero` e, para cada um dos 5 geradores, **2000 sementes**:
a resposta substituída de volta satisfaz a condição, a raiz falsa do `param-angulo` dá o ângulo suplementar,
nenhum campo sai `NaN`/`undefined` e os diagnósticos nunca disparam na resposta certa.
No fim imprime `OK: N casos` ou a lista de falhas.

## Publicar no GitHub Pages

1. Envie os arquivos para um repositório no GitHub (branch `main`).
2. No repositório: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Escolha a branch `main` e a pasta `/ (root)` e clique em **Save**.
4. Em um ou dois minutos o site fica em `https://<usuário>.github.io/<repositório>/`.

## Pendências do grupo

- Conferir os textos marcados com **[REVISAR]** (Fundamentos) e remover a marca depois.
- Executar o Tutorial GeoGebra passo a passo, corrigir a sintaxe dos comandos marcados com
  **[VERIFICAR NO GEOGEBRA]** e inserir os prints.
- Resolver à mão ao menos 10 questões geradas e comparar com o gabarito (quem confere não pode ser quem escreveu o gerador).
