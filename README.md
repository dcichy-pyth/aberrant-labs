# Aberrant Labs (`aberrantlabs.us`)

Static landing page for **Aberrant Labs** — *Formulated by a Chemist. Brewed for the Everyday.*

Zero build step required: pure HTML, CSS, vanilla JS, and optimized brand imagery ready for free hosting on **Cloudflare Pages**.

## Project Files

- `index.html` — Single-page landing site (`aberrantlabs.us`)
- `styles.css` — Brand design system (`#0A0A0A`, `#C5A875`, `#D98A3C`, `#E6DEC8`; `Cinzel Decorative`, `EB Garamond`, `Cormorant Garamond`)
- `script.js` — Mobile menu, scroll reveals, image lightbox, and DM draft helper
- `404.html` — Branded 404 page (automatically served by Cloudflare Pages)
- `_headers` — Security & long-lived asset caching headers for Cloudflare Pages
- `robots.txt` & `sitemap.xml` — Search engine metadata for `https://aberrantlabs.us/`
- `assets/` — Optimized brand photographs and favicon

## Preview Locally

Run any static server from this folder, for example:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy for Free on Cloudflare Pages

### Option A: Direct Upload (Fastest — No GitHub Needed)

1. Sign in (or create a free account) at [dash.cloudflare.com](https://dash.cloudflare.com).
2. Go to **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
3. Name your project `aberrant-labs` and drag-and-drop this entire project folder (excluding `.git`).
4. Click **Deploy site**.

### Option B: Auto-Deploy via GitHub (Recommended for Easy Updates)

1. Push this repository to GitHub (private or public).
2. In Cloudflare Dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and leave the build settings blank:
   - **Framework preset**: `None`
   - **Build command**: *(leave empty)*
   - **Build output directory**: `/` (or `.`)
4. Click **Save and Deploy**. Every future `git push` automatically updates the live site.

### Option C: Deploy from Terminal with Wrangler

```bash
npx wrangler pages deploy . --project-name=aberrant-labs
```

## Connect Your Custom Domain (`aberrantlabs.us`)

1. Open your `aberrant-labs` project in **Cloudflare Pages**.
2. Go to the **Custom domains** tab → **Set up a custom domain**.
3. Enter `aberrantlabs.us` (and optionally add `www.aberrantlabs.us` as well).
4. Follow Cloudflare's guided DNS step:
   - If your domain's DNS is already on Cloudflare, Cloudflare adds the required CNAME record and provisions free SSL automatically.
   - If your domain is at another registrar (Namecheap, Porkbun, GoDaddy, Squarespace, etc.), either point your nameservers to Cloudflare (free DNS + automatic root CNAME flattening) or add the CNAME record Cloudflare displays.
5. Once status shows **Active**, `https://aberrantlabs.us` is live with free automatic HTTPS.
