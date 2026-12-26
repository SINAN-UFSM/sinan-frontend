# Como contribuir com o sinan-frontend

## Issues

Abra a issue pelo template correspondente (Bug, Feature ou Task): ele já define o Type e o prefixo do título (`[Bug]: `, `[Feature]: `, `[Task]: `).

Escreva título e descrição em português. Indique quem vai trabalhar na issue pelo campo **Assignees**, e não no título.

Classifique cada issue pelo campo **Type** do GitHub, e não por labels:

| Tipo | Quando usar | Exemplos |
|---|---|---|
| `Bug` | Algo que não funciona como deveria | Formulário que não envia, erro de validação |
| `Feature` | Funcionalidade nova: o PR que a resolve será um `feat` | Portar agravos, formulário de cadastro de usuários |
| `Task` | Trabalho que não muda o comportamento do sistema | Trocar a logo, ajustar configuração, atualizar documentação |

Os campos **Priority** (`Urgent`, `High`, `Medium`, `Low`) e **Effort** (`High`, `Medium`, `Low`) são opcionais.

Issues não levam labels: o tipo e os campos já as classificam. Labels são usadas só em PRs (veja abaixo).

## Branches

Crie uma branch a partir da `main` para cada mudança, no formato `<tipo>/<descricao-curta>`:

- `tipo` é o mesmo usado nos commits (veja abaixo).
- `descricao-curta` é escrita em inglês, em minúsculas, com palavras separadas por hífen.

Exemplos: `feat/rotavirus`, `fix/notification-new-patient-sus-card`.

Cada agravo novo vai num PR próprio, com a branch `feat/<agravo>`.

## Commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/):

```
<tipo>(<escopo opcional>): <descrição>
```

- **Descrição:** em inglês, no imperativo (`add`, `fix`, `remove`, e não `added` ou `adds`), com inicial minúscula e sem ponto final.
- **Escopo:** a área afetada, como `notifications`, `patients`, `units`, `auth`, `forms`, `deps`.

| Tipo | Quando usar |
|---|---|
| `feat` | Nova funcionalidade |
| `fix` | Correção de bug |
| `refactor` | Mudança de código que não altera comportamento |
| `docs` | Somente documentação |
| `chore` | Manutenção que não afeta o código da aplicação (configuração, scripts) |
| `build` | Dependências e sistema de build |

Exemplos:

```
feat(notifications): add rotavirus notification definition
fix(notifications): add sus_card to inline new patient form
```

## Pull requests

- **Título:** no mesmo formato de um commit (`<tipo>(<escopo>): <descrição>`, em inglês). O merge é feito com squash (veja abaixo), então o título vira a mensagem do commit na `main`.
- **Descrição:** em português, seguindo o template que o GitHub preenche automaticamente (Problema, Solução e Validação).
- **Issues:** se o PR resolve uma issue, escreva `Closes #<número>` no fim da descrição, e o GitHub a fecha no merge. Para só mencionar uma issue ou PR relacionado, use `Refs: #<número>`.
- **Escopo:** um assunto por PR. Problemas encontrados no caminho vão para outro PR ou para uma issue.
- **Label:** PRs não têm o campo Type das issues. Aplique a label correspondente ao tipo do título:

  | Tipo no título | Label |
  |---|---|
  | `feat` | `enhancement` |
  | `fix` | `bug` |
  | `docs` | `documentation` |

  PRs `refactor`, `chore` e `build` ficam sem label.

### Antes de abrir o PR

Rode as quatro verificações e confirme que passam:

```bash
npm run typecheck
npm run lint
npm run check:definitions
npm run build
```

O `check:definitions` falha quando o `defaultValue` de um campo `select` não está entre as `options` dele. Use `""` para deixar o campo sem valor inicial. Falha também quando dois campos do mesmo agravo têm o mesmo `name`, quando um `requiredWhen` aponta para um campo ou uma opção inexistente e quando o `schema` recusa uma das `options` ou, em campos `number`, um número.

Se a mudança afeta a interface, teste o fluxo no navegador com `npm run dev` e descreva os passos na seção Validação do PR.

### Merge

O CI (`.github/workflows/ci.yaml`) roda o typecheck, o lint, a checagem das definições e o build em cada PR, com Node 20 e 22. Só faça o merge com os checks `build (20.x)` e `build (22.x)` passando; se algum falhar, corrija na mesma branch e faça push de novo.

O próprio autor faz o merge do PR; não há aprovação obrigatória. Use sempre **"Squash and merge"**: os commits do PR viram um só na `main`, com o título do PR como mensagem. Por isso, os commits intermediários da branch não precisam seguir o padrão à risca, mas o título do PR precisa.
