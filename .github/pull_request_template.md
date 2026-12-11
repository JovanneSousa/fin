## 🎯 Objetivo
<!-- Descreva brevemente o que este PR resolve ou entrega (ex: feat -> preview, release preview -> main, ou hotfix/docs -> main). -->

## 🛠️ O que foi alterado
- 

## 🧪 Como testar / validar
1. 
2. 

## ✅ Checklist
- [ ] `npm run build` (`tsc -b && vite build`) executado sem erros
- [ ] `npm run lint` e `npm run lint:ui-diff` executados sem erros
- [ ] `npm run test:run` executado sem erros
- [ ] Se alterou UI: `npm run test:ui` validado em desktop (`1440×900`) e mobile (`390×844` / `320px`), `light` e `dark`, conforme [`docs/ui-guidelines.md`](docs/ui-guidelines.md)
- [ ] Se foi `hotfix` ou `docs` direto na `main`: lembrar de sincronizar `main` → `preview` após o merge
