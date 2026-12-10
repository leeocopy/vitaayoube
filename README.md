# Muscle Recovery (template2)

Local reverse of [musclerecovery.com](https://musclerecovery.com/) — single-page marketing site (WordPress / Sage-style theme), CSS/JS animations, images/fonts, and a small Node form backend.

## Run

```bash
cd template2
node server.js
```

Open [http://localhost:4174](http://localhost:4174).

## Structure

| Path | Role |
|------|------|
| `site/` | Served page (`index.html`) + local JS |
| `site/assets/` | Junction to mirrored CSS, JS, fonts, images |
| `server.js` | Static server + `POST /api/forms` |
| `data/submissions.json` | Contact / guest-pass form payloads |
| `_raw/` | Original HTML download |
| `mirror.mjs` | Re-download / rebuild helper |

## Notes

- Observation (WP REST + sitemap): the live site publishes **one page** (Home). There are no additional CMS pages to mirror.
- Image derivatives (srcset sizes) are collapsed to full-size WebP assets for reliability behind Cloudflare.
- HubSpot / WordPress `admin-ajax` submissions are routed to the local forms API.
- Analytics (Tolt, GetTerms, Meta Pixel) are omitted in the local mirror.
- Respect the original site’s rights for commercial reuse.
