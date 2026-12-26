# Calistenia Militar — Plano PDF personalizado

Aplicativo web em Next.js que conduz um diagnóstico de 15 perguntas e gera, no navegador, um PDF com plano de calistenia militar de 4 semanas. Todo o texto da interface e do PDF está em português do Brasil.

Este projeto vive na pasta `military-calisthenics-pdf/` do repositório do site [reynard.com.br](https://reynard.com.br). O site estático continua sendo publicado pelo GitHub Pages. Este app é publicado à parte, na Vercel.

## O que o app faz

1. Página inicial com a proposta do protocolo.
2. Quiz em etapas, com barra de progresso.
3. Tela **Analisando seus dados**.
4. Página de resultado com o diagnóstico.
5. Download automático do PDF, com botão para baixar de novo.

O PDF inclui capa com o nome, diagnóstico, plano dia a dia (séries, repetições e descanso), catálogo de exercícios com progressões e regressões, aquecimento, alongamento, rastreador semanal e dicas de execução.

A personalização ajusta volume, intensidade e frequência (3x, 4x ou 5x). Quando o nível é baixo ou há restrição de joelhos, costas ou ombros, o plano troca o exercício por uma variante mais segura.

## Requisitos

- Node.js 20 ou superior
- npm

## Instalação

```bash
cd military-calisthenics-pdf
npm install
```

## Desenvolvimento local

```bash
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Testes, lint e build

```bash
npm test
npm run lint
npm run build
```

Para servir o build de produção:

```bash
npm start
```

## Deploy na Vercel

O app não usa variáveis secretas nem banco de dados. A geração do PDF acontece no navegador.

1. Acesse [https://vercel.com](https://vercel.com) e entre na sua conta.
2. Clique em **Add New…** → **Project**.
3. Importe o repositório `reyn4rd/reyn4rd.github.io`.
4. Em **Root Directory**, clique em **Edit** e escolha `military-calisthenics-pdf`.
5. Confirme o framework **Next.js**.
6. Mantenha:
   - **Build Command:** `npm run build`
   - **Output Directory:** o padrão do Next.js
   - **Install Command:** `npm install`
7. Não é necessário adicionar Environment Variables.
8. Clique em **Deploy**.
9. Depois do primeiro deploy, cada push na branch conectada gera um novo deploy desta pasta.

Se a Vercel detectar a raiz do repositório, o build falha porque o site principal não é um app Next.js. O **Root Directory** precisa ser exatamente `military-calisthenics-pdf`.

## Estrutura

```
military-calisthenics-pdf/
  src/app/                 páginas (início, quiz, análise, resultado)
  src/components/          interface e componentes shadcn/ui
  src/lib/                 perguntas, exercícios, personalização e PDF
  src/store/               estado do quiz (Zustand)
```

## Aviso

O plano é educativo e não substitui avaliação médica ou de profissional de educação física.
