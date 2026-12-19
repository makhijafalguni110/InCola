# Deploy Incola on Cloudflare (free plan)

Why Cloudflare: Vercel's free Hobby plan forbids commercial use. Cloudflare Workers' free plan allows it. Incola uses [OpenNext for Cloudflare](https://opennext.js.org/cloudflare) (`@opennextjs/cloudflare`) to run Next.js there. Already set up in this repo: `wrangler.jsonc`, `open-next.config.ts`, and the `preview` / `deploy` scripts.

## One-time steps
1. Create a free account at https://dash.cloudflare.com/sign-up.
2. In a terminal in the repo folder: `npx wrangler login` (opens the browser; approve).
3. Put your keys in `.env.local` (see `.env.example`) so the build knows them. The two `NEXT_PUBLIC_` values are baked in at build time.
4. Test locally on the Workers runtime: `npm run preview` (opens http://localhost:8787).
5. Deploy: `npm run deploy`. Wrangler prints your live address, like `https://incola.<your-name>.workers.dev`.

## Set the secret/runtime values in the Cloudflare dashboard
Workers & Pages -> `incola` -> **Settings** -> **Variables and Secrets** -> Add:
- `GEMINI_API_KEY` (type **Secret**)
- `GEMINI_MODEL` (optional text)
- `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` (also needed at build time: keep them in `.env.local` when you run `npm run deploy`).

## After the first deploy
- In Supabase -> Authentication -> URL Configuration: set **Site URL** to your live address and add `https://<live-address>/auth/callback` under Redirect URLs.
- Add the same redirect to the Google OAuth client only if you use a custom domain with Google directly (Supabase's callback URL is what Google needs, and it does not change).
- Custom domain: Workers & Pages -> `incola` -> Settings -> Domains & Routes.

## Notes and limits
- Free plan: 100,000 requests/day and a 3 MiB compressed worker size limit. The build output is checked by Wrangler at deploy; if it is too large the deploy tells you. Not measured against real traffic yet.
- Auto deploys from GitHub: Workers & Pages -> Create -> connect the repo, build command `npx opennextjs-cloudflare build`, deploy command `npx wrangler deploy`.
- We use the Node.js runtime (`nodejs_compat`), not `runtime = "edge"`, in route handlers. Do not add `export const runtime = "edge"`; OpenNext does not support it.
- `.open-next/` and `.wrangler/` are build output and are git-ignored.
- Compatibility: `npm run build` (plain Next.js) is unchanged and still works. `npm run preview` / `npm run deploy` were tested to build the Worker bundle in this repo; an actual deploy needs your Cloudflare login and was not run.
