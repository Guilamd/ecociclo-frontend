# EcoCiclo — Front-end

Plataforma de coleta seletiva que conecta doadores, coletores e associações de reciclagem.
React 19 + Vite + React Router. O back-end (Spring Boot) fica em outro repositório.

## Como rodar

Pré-requisito: Node.js 22.12 ou superior.

```bash
npm install
cp .env.example .env   # depois preencha os valores
npm run dev
```

A aplicação abre em `http://localhost:5173`. O back-end precisa estar rodando no endereço de `VITE_API_URL`.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção em `dist/` |
| `npm test` | Roda os testes |
| `npm run lint` | Verifica o código com ESLint |

## Componentes base

Antes de montar uma tela, leia [docs/COMPONENTES.md](docs/COMPONENTES.md): menu lateral, botões, campos, modais, tabelas e cores do Figma já estão prontos.

## Fluxo de trabalho

```
main      ← versão de entrega (só recebe merge da develop)
develop   ← integração do time
feat/...  ← uma branch por task, sai da develop e volta por PR
```

1. Pegue um card no Trello e mova para "Em andamento".
2. Atualize a `develop` e crie sua branch a partir dela:
   ```bash
   git checkout develop
   git pull
   git checkout -b fix/BUG-006-data-passada
   ```
3. Faça commits pequenos e abra um PR para a `develop`.
4. O PR precisa de 1 aprovação e do CI passando (testes + build).

### Nome das branches

`<tipo>/<ID-da-task>-<descricao-curta>`

| Tipo | Quando usar | Exemplo |
|---|---|---|
| `fix` | Correção de bug | `fix/BUG-006-data-passada` |
| `feat` | Melhoria ou requisito novo | `feat/MEL-017-endereco-inline` |
| `style` | Só visual/CSS | `style/MEL-012-paleta` |
| `chore` | Configuração, dependências | `chore/env-example` |

### Mensagem de commit

`<tipo>(<ID>): descrição no imperativo`

Exemplo: `fix(BUG-006): bloqueia agendamento em data passada`

## Estrutura

```
src/
├── context/          # AuthContext (sessão do usuário)
├── modules/          # Um módulo por domínio
│   └── <modulo>/
│       ├── pages/    # Telas
│       ├── hooks/    # Lógica e chamadas à API
│       ├── services/
│       └── styles/
└── shared/
    ├── components/   # Componentes base (ver docs/COMPONENTES.md)
    ├── services/     # api.js, supabase.js
    └── styles/       # tokens.css (cores, espaços, fontes)
```
