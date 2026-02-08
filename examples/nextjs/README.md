# Next.js Example with API and Dynamic Routes

This is a Next.js example that demonstrates how to deploy a Next.js application on Vercel, including proper setup for API routes and dynamic routes to avoid 404 errors.

## Getting Started

First, install the dependencies:

```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

Then, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features

- Basic Next.js setup with both Pages Router and App Router
- API routes configuration (`pages/api/`)
- Dynamic routes configuration (`pages/posts/[id].js`)
- Catch-all API routes (`pages/api/data/[...slug].js`)
- TypeScript configuration
- Tailwind CSS integration
- Routing configuration test script

## Folder Structure

```
examples/nextjs/
├── app/                  # App Router (Next.js 16+)
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── pages/                # Pages Router (compatible with Next.js 9+)
│   ├── api/              # API routes
│   │   ├── hello.js      # /api/hello endpoint
│   │   └── data/         # Nested API routes
│   │       └── [...slug].js  # /api/data/* catch-all
│   └── posts/            # Dynamic routes
│       └── [id].js       # /posts/:id dynamic route
├── public/               # Static files
└── ...                   # Configuration files
```

## API Routes

This example includes API routes that work with both Next.js 9.x and 16.x:

- `pages/api/hello.js` - Basic API endpoint at `/api/hello`
- `pages/api/data/[...slug].js` - Catch-all API route at `/api/data/*`

## Dynamic Routes

This example includes dynamic routes:

- `pages/posts/[id].js` - Dynamic route at `/posts/:id`

## Testing Routing Configuration

Run the routing test script to verify your configuration:

```bash
node test-routing.js
```

## Common Issues and Solutions

### 404 Errors for API Routes

If you experience 404 errors for API routes:

1. **Verify folder structure**: Ensure API routes are in `pages/api/`
2. **Check file exports**: Make sure files export a default handler function
3. **Version compatibility**: This setup works with Next.js 9.x and 16.x

### 404 Errors for Dynamic Routes

If you experience 404 errors for dynamic routes:

1. **Check syntax**: Dynamic routes must use `[param].js` syntax
2. **Verify location**: Files must be in the correct `pages/` subdirectory
3. **Test locally**: Run `npm run dev` and test routes before deploying

## Deployment

To deploy this example on Vercel:

```bash
vercel
```

## Version Compatibility

This example is configured to work with:

- **Next.js 9.1.3+**: Uses Pages Router (`pages/` directory)
- **Next.js 16.4.4+**: Supports both Pages Router and App Router

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [API Routes Documentation](https://nextjs.org/docs/api-routes/introduction)
- [Dynamic Routing Documentation](https://nextjs.org/docs/routing/dynamic-routes)
- [API and Dynamic Routes Guide](API_AND_DYNAMIC_ROUTES.md)