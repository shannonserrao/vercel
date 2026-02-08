# Fix: Next.js Dynamic Routes & API Routes Returning 404 on Vercel

## Problem

When deploying a Next.js application to Vercel (formerly ZEIT Now), **API routes** (`pages/api/*`) and **dynamic routes** (`pages/recipe/[id].tsx`) return **404 errors**, even though the deployment succeeds.

### Symptoms

Browser console shows errors like:

```
_next/static/.../pages/api/login.js       net::ERR_ABORTED 404
_next/static/.../pages/api/logout.js      net::ERR_ABORTED 404
_next/static/.../pages/recipe/ck1xz...js  net::ERR_ABORTED 404
```

### Folder Structure (User's Project)

```
pages/
├── api/
│   ├── callback.ts
│   ├── graphql.ts
│   ├── login.ts
│   ├── logout.ts
│   └── me.ts
├── my-recipes/
│   └── ...
└── recipe/
    └── [id].tsx
```

---

## Root Cause

The `now.json` file **only contains environment variables** and is missing the required build configuration. Without telling Vercel which builder to use (or allowing it to auto-detect), the platform doesn't know to invoke the `@vercel/next` builder. This means:

1. **Dynamic routes** like `pages/recipe/[id].tsx` are never compiled into proper serverless functions with regex-based routing rules.
2. **API routes** like `pages/api/login.ts` are never deployed as serverless functions at all.
3. The platform falls back to static file serving, which cannot resolve these routes → **404**.

From the Vercel builder source code (`packages/next/src/index.ts`), the `@vercel/next` builder:
- Reads the `routes-manifest.json` produced by `next build`
- Converts dynamic route patterns (e.g., `[id]`) into regex-based routing rules
- Creates separate serverless lambda functions for API routes
- Handles SSG/ISR fallback routing automatically

**None of this happens if the builder is not invoked.**

---

## Fix

### Option 1: Zero-Config (Recommended for Next.js ≥ 9.x + Vercel CLI ≥ 19.x)

Modern Vercel **auto-detects** Next.js projects. You don't need `builds` or `routes` at all.

**`vercel.json`** (replace your `now.json`):

```json
{
  "env": {
    "MY_SECRET": "@my-secret",
    "DATABASE_URL": "@database-url"
  }
}
```

That's it. Vercel will automatically:
- Detect `next.config.js` / `package.json` with `next` dependency
- Use the `@vercel/next` builder
- Generate all routing rules from your `pages/` directory

> **Important:** Make sure your `package.json` has `next` as a dependency and a `build` script that runs `next build`.

### Option 2: Explicit Builder (If Zero-Config Doesn't Work)

If auto-detection fails (e.g., monorepo, custom setup), explicitly declare the builder:

**`vercel.json`:**

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "env": {
    "MY_SECRET": "@my-secret",
    "DATABASE_URL": "@database-url"
  }
}
```

### Option 3: Legacy `now.json` (Now CLI v1/v2)

If you're still using the `now` CLI (pre-Vercel rebrand):

**`now.json`:**

```json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "env": {
    "MY_SECRET": "@my-secret",
    "DATABASE_URL": "@database-url"
  }
}
```

---

## What NOT to Do

### ❌ Do NOT add a `routes` array

```json
{
  "routes": [
    { "src": "/api/(.*)", "dest": "/api/$1" }
  ]
}
```

The Vercel builder source code explicitly warns against this:

```
WARNING: your application is being opted out of @vercel/next's
optimized lambdas mode due to legacy routes...
```

Adding manual `routes` **disables** the automatic routing that `@vercel/next` generates from your file system. This is the most common cause of 404s.

### ❌ Do NOT use `@now/next` (deprecated)

```json
{
  "builds": [{ "src": "package.json", "use": "@now/next" }]
}
```

Use `@vercel/next` instead. The `@now/*` packages are deprecated.

### ❌ Do NOT upload the `.next` directory

Make sure `.next` is in your `.gitignore`. The builder needs to run `next build` itself to generate the correct `routes-manifest.json`.

---

## Required `package.json` Setup

Ensure your `package.json` has:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "9.1.3",
    "react": "^16.x",
    "react-dom": "^16.x"
  }
}
```

The builder looks for a `build` script (or `vercel-build` / `now-build` as overrides). If none exists, it automatically injects `"vercel-build": "next build"`.

---

## How Dynamic Routes Work on Vercel

When `@vercel/next` builds your project, it:

1. **Runs `next build`**, which produces `.next/routes-manifest.json`
2. **Reads the manifest** to discover all dynamic routes and their regex patterns
3. **Generates Vercel routing rules** in this priority order:

```
1. Headers (from next.config.js)
2. Redirects (from next.config.js)
3. beforeFiles rewrites
4. { handle: 'filesystem' }     ← static files checked first
5. afterFiles rewrites
6. { handle: 'rewrite' }
7. Data routes (_next/data/...)  ← SSG/SSP data fetching
8. Dynamic routes                ← your [id].tsx routes
9. { handle: 'hit' }
10. Cache-control for _next/static
11. { handle: 'error' }
12. 404 handling
```

For your `pages/recipe/[id].tsx`, the builder generates a route like:

```json
{
  "src": "^/recipe/(?<id>[^/]+?)(?:/)?$",
  "dest": "/recipe/[id]?id=$id"
}
```

For your `pages/api/login.ts`, it creates a serverless function at `/api/login`.

**This all happens automatically — no manual route configuration needed.**

---

## Custom Routing (Rewrites, Redirects, Headers)

If you need custom routing, configure it in **`next.config.js`**, NOT in `vercel.json`:

```js
// next.config.js
module.exports = {
  async redirects() {
    return [
      {
        source: '/old-recipe/:id',
        destination: '/recipe/:id',
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/graphql',
        destination: '/api/graphql',
      },
    ];
  },
};
```

---

## Troubleshooting Checklist

| # | Check | Fix |
|---|-------|-----|
| 1 | `now.json` / `vercel.json` has a `routes` array | **Remove it.** Let `@vercel/next` handle routing. |
| 2 | `now.json` has no `builds` and no `version: 2` | Add `"version": 2` and optionally `"builds"`, or rely on zero-config. |
| 3 | `.next` directory is committed to git | Add `.next` to `.gitignore` and remove it from the repo. |
| 4 | Using `@now/next` instead of `@vercel/next` | Switch to `@vercel/next`. |
| 5 | `package.json` missing `next` in dependencies | Add `next` as a dependency (not devDependency). |
| 6 | No `build` script in `package.json` | Add `"build": "next build"` to scripts. |
| 7 | Dynamic route file not using brackets correctly | Must be `[id].tsx`, not `{id}.tsx` or `:id.tsx`. |
| 8 | API route not exporting a default function | Each `pages/api/*.ts` must `export default function handler(req, res) { ... }` |
| 9 | Using Next.js < 8 | Upgrade to Next.js ≥ 9 for API routes and dynamic routes support. |
| 10 | Vercel CLI is outdated | Run `npm i -g vercel@latest` to get the latest CLI with auto-detection. |

---

## Minimal Working Example

### File Structure

```
my-app/
├── pages/
│   ├── api/
│   │   ├── login.ts
│   │   └── me.ts
│   ├── recipe/
│   │   └── [id].tsx
│   └── index.tsx
├── vercel.json
├── package.json
└── next.config.js
```

### `vercel.json`

```json
{
  "env": {
    "DATABASE_URL": "@database-url"
  }
}
```

### `pages/api/login.ts`

```typescript
import { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json({ message: 'Login endpoint' });
}
```

### `pages/recipe/[id].tsx`

```tsx
import { useRouter } from 'next/router';

export default function Recipe() {
  const router = useRouter();
  const { id } = router.query;
  return <div>Recipe: {id}</div>;
}
```

### `package.json`

```json
{
  "name": "my-app",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "next": "9.1.3",
    "react": "16.12.0",
    "react-dom": "16.12.0"
  }
}
```

Deploy with:

```bash
vercel
```

No additional configuration needed. All API routes and dynamic routes will work automatically.
