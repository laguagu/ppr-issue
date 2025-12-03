# Next.js Bug Report: PPR Streaming Fails with template.tsx on Vercel

## Link to the code that reproduces this issue

> **TODO:** Create minimal reproduction using:

> ```bash
> npx create-next-app -e reproduction-template
> ```

Reproduction repo: `https://github.com/[YOUR_USERNAME]/nextjs-ppr-template-bug`

## To Reproduce

1. Create a Next.js 16 app with `cacheComponents: true`:

   ```ts
   // next.config.ts
   const nextConfig = {
     cacheComponents: true,
   };
   export default nextConfig;
   ```

2. Create a route group with `template.tsx`:

   ```text
   app/
   └── (home)/
       ├── template.tsx
       └── page.tsx
   ```

3. Add a simple template:

   ```tsx
   // app/(home)/template.tsx
   export default function Template({
     children,
   }: {
     children: React.ReactNode;
   }) {
     return <main>{children}</main>;
   }
   ```

4. Add async Server Components with Suspense in page.tsx:

   ```tsx
   // app/(home)/page.tsx
   import { Suspense } from "react";
   import { connection } from "next/server";

   async function AsyncContent() {
     await connection();
     const data = await fetch("https://jsonplaceholder.typicode.com/posts/1", {
       cache: "no-store",
     }).then((r) => r.json());
     return <div>Title: {data.title}</div>;
   }

   export default function Page() {
     return (
       <Suspense fallback={<div>Loading...</div>}>
         <AsyncContent />
       </Suspense>
     );
   }
   ```

5. Run locally with `pnpm build && pnpm start` - **works correctly**

6. Deploy to Vercel - **streaming fails**

## Current vs. Expected behavior

**Expected:**

- Static shell renders immediately
- Dynamic content streams in as Suspense boundaries resolve
- Same behavior on Vercel as local production build

**Actual on Vercel:**

- Static shell renders correctly (template wrapper, layout)
- **Suspense fallbacks never resolve** - content remains empty
- No errors in console, logs, or Vercel function logs
- Build output shows `◐` (Partial Prerender) as expected

**Workaround:**

Rename `template.tsx` to `layout.tsx` - streaming immediately works on Vercel.

```diff
app/
└── (home)/
-   ├── template.tsx  ❌ PPR streaming broken on Vercel
+   ├── layout.tsx    ✅ PPR streaming works
    └── page.tsx
```

## Provide environment information

```text
Operating System:
  Platform: win32
  Arch: x64
  Version: Windows 11 Pro (10.0.26200)

Binaries:
  Node: v22.10.0
  pnpm: 10.24.0

Relevant Packages:
  next: 16.0.7
  react: 19.2.0
  react-dom: 19.2.0
  typescript: 5.9.3

Next.js Config:
  cacheComponents: true
```

## Which area(s) are affected?

- [x] App Router
- [x] Partial Prerendering (PPR)
- [x] Streaming / Suspense

## Which stage(s) are affected?

- [ ] next dev (development)
- [ ] next build (production build) - works locally
- [x] Vercel deployment - **broken**

## Additional context

- **Only reproducible on Vercel** - local `pnpm build && pnpm start` works correctly
- The issue seems to be specific to how Vercel's edge runtime handles `template.tsx` remounting behavior in combination with PPR streaming
- Build output shows the route as `◐` (Partial Prerender) in both cases
- No errors are thrown - the streaming simply doesn't occur
- Replacing `template.tsx` with `layout.tsx` is an immediate fix

### Why this matters

`template.tsx` is documented as the way to handle:

- Page transition animations
- State reset on navigation
- Per-page layouts that remount

With PPR/Cache Components being the new default in Next.js 16, this incompatibility should either be:

1. Fixed to work correctly
2. Documented as a known limitation
3. Emit a build warning when `template.tsx` + `cacheComponents` are used together

## Getting Started

First, install dependencies:

```bash
pnpm install
```

Run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

To test the production build locally:

```bash
pnpm build
pnpm start
```

To deploy to Vercel:

```bash
vercel
```
