# Next.js API Routes and Dynamic Routes Guide

This guide explains how to properly set up API routes and dynamic routes in Next.js to avoid 404 errors.

## Folder Structure

### API Routes
API routes in Next.js are defined in the `pages/api` directory. Each file becomes an API endpoint.

```
pages/
  api/
    hello.js          -> /api/hello
    data/
      [...slug].js    -> /api/data/* (catch-all route)
```

### Dynamic Routes
Dynamic routes use square brackets to define dynamic segments:

```
pages/
  posts/
    [id].js           -> /posts/:id
```

## Common Issues and Solutions

### 1. 404 Errors for API Routes

**Problem:** API routes return 404 errors even though they exist.

**Solutions:**
- Ensure API routes are in `pages/api/` directory (not `app/api/` for Pages Router)
- Make sure the file exports a default function handler
- Check that the Next.js version is compatible with your routing structure

### 2. 404 Errors for Dynamic Routes

**Problem:** Dynamic routes like `/posts/123` return 404 errors.

**Solutions:**
- Ensure dynamic routes use square brackets: `[id].js` not `id.js`
- Make sure the file is in the correct location under `pages/`
- For catch-all routes, use `[...slug].js` syntax

### 3. Version Compatibility Issues

**Next.js 9.1.3 vs 16.4.4:**
- Next.js 9.x uses Pages Router exclusively
- Next.js 16.x supports both Pages Router (`pages/`) and App Router (`app/`)
- API routes work differently between versions:
  - Pages Router: `pages/api/` directory
  - App Router: `app/api/` directory with `route.js` files

### 4. Configuration Issues

**Problem:** Missing or incorrect configuration.

**Solution:** For most cases, no special configuration is needed. However, ensure:

```javascript
// next.config.js
module.exports = {
  // No special config needed for basic API and dynamic routes
  experimental: {
    // Only needed if using App Router features
    appDir: true,
  }
}
```

## Example API Route

```javascript
// pages/api/hello.js
export default function handler(req, res) {
  res.status(200).json({ message: 'Hello World' });
}
```

## Example Dynamic Route

```javascript
// pages/posts/[id].js
import { useRouter } from 'next/router';

export default function Post() {
  const router = useRouter();
  const { id } = router.query;
  
  return <div>Post ID: {id}</div>;
}
```

## Example Catch-All Route

```javascript
// pages/api/data/[...slug].js
export default function handler(req, res) {
  const { slug } = req.query;
  res.status(200).json({ slug });
}
```

## Troubleshooting Steps

1. **Verify folder structure:** Ensure files are in correct locations
2. **Check file names:** Dynamic routes must use `[param].js` syntax
3. **Test locally:** Run `next dev` and test routes locally first
4. **Check deployment logs:** Look for build errors or warnings
5. **Update Next.js:** Ensure you're using a compatible version

## Migration from Pages Router to App Router

If you're upgrading from Next.js 9.x to 16.x and want to use App Router:

1. Create `app/` directory
2. Move pages to `app/` with appropriate conventions
3. API routes in App Router use `route.js` files:

```
app/
  api/
    hello/
      route.js  -> handles /api/hello
```

However, for compatibility, you can continue using Pages Router (`pages/`) in Next.js 16.x.