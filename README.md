# sinan-frontend

Frontend inicial do SINAN com Next.js App Router, TypeScript, Tailwind CSS,
shadcn/ui, React Hook Form, Zod, TanStack Query, Axios, Recharts e Lucide React.

## Desenvolvimento

```bash
npm install
cp .env.example .env.local
npm run dev
```

Abra `http://localhost:3000`.

## API

Por padrão o app usa mocks locais:

```env
NEXT_PUBLIC_USE_MOCKS=true
```

Para consumir a API real:

```env
API_URL=http://localhost:8000
NEXT_PUBLIC_USE_MOCKS=false
```

`API_URL` é a origem do backend, sem caminho. O Next repassa `/api/v1/*` para ela
(`rewrites` em `next.config.ts`), o que dispensa CORS. O valor é fixado no build.

Já seguem o contrato do backend: login, logout, renovação da sessão, criação de
usuários e listagem, detalhe, criação, edição e desativação de unidades e
pacientes. Notificações, dashboard e relatórios ainda usam o formato antigo e só
funcionam com os mocks.

O cliente Axios fica em `src/services/api.ts`. O token é enviado via
`Authorization: Bearer <token>` quando existe sessão salva.

## Tema

As cores do sistema ficam centralizadas em `src/styles/theme.css`.

Use tokens semânticos nos componentes, por exemplo:

- `bg-brand`
- `hover:bg-brand-hover`
- `text-muted-foreground`
- `text-destructive`
- `bg-govbr`
- `from-brand-hero-from`
- `to-brand-hero-to`

Para mudar a identidade visual, altere as variáveis CSS desse arquivo em vez de
usar classes diretas como `blue-600` ou valores hexadecimais nos componentes.

## Rotas iniciais

- `/`
- `/login`
- `/dashboard`
- `/notifications`
- `/notifications/new`
- `/notifications/[id]`
- `/patients`
- `/patients/new`
- `/patients/[id]`
- `/units`
- `/units/new`
- `/units/[id]`
- `/users/new` (somente administradores)
- `/reports`
- `/settings`

## Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run start
```
