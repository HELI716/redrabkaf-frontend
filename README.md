# redrabkaf-frontend

Next.js (App Router, TypeScript, Tailwind) frontend for the
[redislrn](../redislrn) microservice e-commerce backend (api-gateway + auth/profile/product/cart/history
over RabbitMQ, Redis session TTL, Postgres audit trail).

## How it talks to the backend

The backend's session cookie (`sid`) is `httpOnly` + `SameSite=Lax`, so the browser can't read or
forward it across origins on its own. Instead of touching CORS on the gateway, `next.config.ts`
rewrites every `/api/*` request to the gateway (`GATEWAY_URL`, default `http://localhost:8090`).
From the browser's point of view everything — pages and API calls — is same-origin, so the cookie
just works.

```
browser  --/api/*-->  next dev server (rewrite)  --/api/*-->  api-gateway:8090  --RPC/AMQP-->  services
```

## Run it

```bash
cp .env.example .env.local   # only if the gateway isn't on localhost:8090
npm install
npm run dev
```

Start the backend first (`docker compose up --build -d` in `../redislrn`), then open
`http://localhost:3000`.

## Pages

- `/` — product catalog (public)
- `/products/[id]` — product detail + add to cart
- `/login`, `/register` — auth
- `/cart` — Redis-hash cart (`cart:<userid>`), shows live TTL, checkout
- `/orders` — order history from the `history` service
- `/profile` — per-user profile (name/phone/address)
- `/sessions` — session audit trail: every lifecycle event tagged by origin
  (`app` = auth service logged it itself, `redis-keyspace` = the `monitor` service caught it from
  Redis's own keyspace notifications), auto-refreshing — this is the view for "where did this
  session event come from and is TTL/retention actually working".

## Structure

- `src/lib/api.ts` — thin fetch wrapper (`credentials: "include"`, JSON, typed errors)
- `src/lib/types.ts` — response shapes, kept in lockstep with the gateway's handlers
- `src/context/AuthContext.tsx`, `src/context/CartContext.tsx` — client-side session/cart state
- `src/components/RequireAuth.tsx` — redirects to `/login` when a protected page loads unauthenticated
- Every page is a client component: the backend's cookie-based session has no server-side
  equivalent here, so all data fetching happens in the browser after mount.
