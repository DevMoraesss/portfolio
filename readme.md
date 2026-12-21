# Portfólio de Juan Moraes

Site pessoal em português e inglês, feito com Next.js (App Router), TypeScript, Tailwind CSS e next-intl.

## Rodar localmente

Requer Node.js 22 ou mais novo.

```bash
npm install
npm run dev
```

Abra http://localhost:3000. O endereço leva a `/pt` ou `/en` conforme o idioma do navegador.

## Verificações

| Comando | O que confere |
| --- | --- |
| `npm run lint` | Padrões do código |
| `npm run typecheck` | Tipos do TypeScript |
| `npm run build` | Build de produção |

O GitHub Actions roda as três em cada PR, mais o Lighthouse com nota mínima de 90.

Os textos ficam em `messages/pt.json` e `messages/en.json`.
