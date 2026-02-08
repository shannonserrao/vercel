# Next.js API and Dynamic Routes Troubleshooting Guide

This guide helps diagnose and fix common 404 errors with API routes and dynamic routes in Next.js applications deployed on Vercel.

## Common Issues and Solutions

### 1. API Routes Returning 404 Errors

#### Symptoms
- `/api/hello` returns 404
- API endpoints work locally but fail on Vercel
- API routes are not recognized during deployment

#### Root Causes

**A. Incorrect Folder Structure**
```
❌ Wrong:
project/
  src/
    api/
      hello.js  # Won't work - must be in pages/api/

✅ Correct:
project/
  pages/
    api/
      hello.js  # Works - /api/hello
```

**B. Missing or Incorrect File Exports**
```javascript
❌ Wrong - Missing default export:
export function handler(req, res) {
  res.status(200).json({ message: 'Hello' });
}

✅ Correct - Must have default export:
export default function handler(req, res) {
  res.status(200).json({ message: 'Hello' });
}
```

**C. Version-Specific Issues**

| Next.js Version | API Route Location |
|----------------|-------------------|
| 9.x | `pages/api/` only |
| 10-15.x | `pages/api/` (Pages Router) |
| 16.x+ | `pages/api/` OR `app/api/route.js` |

#### Solutions

1. **Verify Folder Structure**
   ```bash
   # Should output: pages/api/hello.js
   find . -name "*.js" -path "*/api/*" -type f
   ```

2. **Check File Contents**
   ```bash
   # Verify default export exists
   grep -r "export default" pages/api/
   ```

3. **Test Locally**
   ```bash
   npm run dev
   curl http://localhost:3000/api/hello
   ```

### 2. Dynamic Routes Returning 404 Errors

#### Symptoms
- `/posts/123` returns 404
- Dynamic routes work locally but fail on Vercel
- Route parameters are not recognized

#### Root Causes

**A. Incorrect Dynamic Route Syntax**
```
❌ Wrong:
pages/
  posts/
    id.js  # Static route, not dynamic

✅ Correct:
pages/
  posts/
    [id].js  # Dynamic route - /posts/:id
```

**B. Missing Route Parameters Handling**
```javascript
❌ Wrong - Not using router:
export default function Post() {
  return <div>Post Page</div>;  // Can't access ID
}

✅ Correct - Using useRouter:
import { useRouter } from 'next/router';
export default function Post() {
  const router = useRouter();
  const { id } = router.query;
  return <div>Post: {id}</div>;
}
```

**C. Catch-All Route Issues**
```
❌ Wrong:
[...slug].js  # Missing brackets

✅ Correct:
[...slug].js  # Catch-all route
[[...slug]].js  # Optional catch-all route
```

#### Solutions

1. **Verify Dynamic Route Syntax**
   ```bash
   # Should show files with [brackets]
   find pages -name "*[*" -type f
   ```

2. **Check Route Parameter Usage**
   ```bash
   # Verify useRouter is imported and used
   grep -r "useRouter" pages/posts/
   ```

3. **Test Dynamic Routes Locally**
   ```bash
   npm run dev
   curl http://localhost:3000/posts/123
   ```

### 3. Version Compatibility Issues

#### Next.js 9.1.3 vs 16.4.4 Differences

| Feature | Next.js 9.1.3 | Next.js 16.4.4 |
|---------|---------------|----------------|
| Pages Router | ✅ Required | ✅ Supported |
| App Router | ❌ Not available | ✅ Available |
| API Routes | `pages/api/` | `pages/api/` or `app/api/` |
| Dynamic Routes | `pages/[param].js` | `pages/[param].js` or `app/[param]/page.js` |
| Automatic Static Optimization | Limited | Enhanced |
| Middleware | ❌ Not available | ✅ Available |

#### Migration Guide

**From 9.x to 16.x:**

1. **Keep Pages Router (Recommended for compatibility)**
   - Continue using `pages/` directory
   - No changes needed for API routes (`pages/api/`)
   - No changes needed for dynamic routes (`pages/[param].js`)

2. **Optional: Migrate to App Router**
   - Create `app/` directory
   - Move pages to `app/` with new conventions
   - Convert API routes to `route.js` format

### 4. Deployment-Specific Issues

#### Vercel Configuration

**A. Missing or Incorrect `vercel.json`**
```json
❌ Problematic - Overly restrictive:
{
  "version": 2,
  "builds": [
    {
      "src": "pages/api/*.js",
      "use": "@vercel/node"
    }
  ]
}

✅ Correct - Let Next.js handle routing:
{
  "version": 2,
  "builds": [],
  "routes": []
}
```

**B. Environment Variables**
```
❌ Missing NEXT_PUBLIC_ prefix for client-side vars
✅ Use NEXT_PUBLIC_ for client-side environment variables
```

#### Solutions

1. **Minimal `vercel.json`**
   ```json
   {
     "version": 2
   }
   ```

2. **Check Environment Variables**
   ```bash
   vercel env pull .env.local
   ```

### 5. Build and Configuration Issues

#### Common Build Errors

**A. Missing Dependencies**
```bash
❌ Error: Cannot find module 'next'
✅ Solution: npm install next
```

**B. Version Mismatch**
```bash
❌ Warning: Next.js version mismatch
✅ Solution: Update package.json to use consistent version
```

#### Solutions

1. **Check Installed Versions**
   ```bash
   npm list next
   ```

2. **Update Dependencies**
   ```bash
   npm install next@latest react@latest react-dom@latest
   ```

## Advanced Troubleshooting

### Debugging Deployment

1. **Check Build Logs**
   ```bash
   vercel --debug
   ```

2. **Inspect Build Output**
   ```bash
   vercel build
   ```

3. **Test Locally with Production Build**
   ```bash
   npm run build
   npm run start
   ```

### Routing Configuration Test

Run the included test script:
```bash
node test-routing.js
```

This will verify:
- ✅ Pages Router structure
- ✅ API routes configuration
- ✅ Dynamic routes syntax
- ✅ App Router availability

### Common Error Patterns

**Pattern 1: API Routes 404 on Vercel but work locally**
- Cause: Missing `pages/api/` directory in deployment
- Solution: Ensure directory is included in build

**Pattern 2: Dynamic routes 404 with correct syntax**
- Cause: Next.js version incompatibility
- Solution: Update Next.js or adjust route syntax

**Pattern 3: All routes 404 after deployment**
- Cause: Incorrect build output directory
- Solution: Check `next.config.js` for custom distDir

## Final Checklist

Before deploying, verify:

- [ ] API routes are in `pages/api/` directory
- [ ] Dynamic routes use `[param].js` syntax
- [ ] All files have correct exports
- [ ] Next.js version is compatible
- [ ] Dependencies are up to date
- [ ] Local testing passes
- [ ] Build completes without errors
- [ ] Environment variables are configured

## Support

If issues persist:

1. Check [Next.js GitHub Issues](https://github.com/vercel/next.js/issues)
2. Review [Vercel Documentation](https://vercel.com/docs)
3. Consult [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
4. Run `npx next-info` for environment diagnostics