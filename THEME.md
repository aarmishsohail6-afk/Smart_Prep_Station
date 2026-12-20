# Smart Prep Station - theme (one palette, one place)

All colours live as CSS variables at the top of `app/globals.css`. Tailwind reads them from there, so changing a value re-themes everything.

| Token | Value | Tailwind | CSS |
|---|---|---|---|
| Page background | #f3ede3 | `bg-paper` | `var(--paper-bg)` |
| Cards, popups, inputs | #fbf8f1 | `bg-paper-page` | `var(--page)` |
| Recessed / hover surface | #ebe3d6 | `bg-paper-deep` | `var(--paper-2)` |
| Text, solid buttons | #2a2521 | `text-ink` `bg-ink` | `var(--ink)` |
| Secondary text | #7b7166 | `text-ink-dim` | `var(--dim)` |
| Accent (terracotta) | #9c4a2f | `text-terracotta` `bg-terracotta` | `var(--terracotta)` |
| Accent hover | #7f3a23 | `hover:bg-terracotta-dark` | `var(--terracotta-dark)` |
| Hairline border | rgba(42,37,33,.13) | `border-line` | `var(--line)` |

Opacity works: `bg-ink/10`, `border-ink/15`, `text-terracotta/80`.
Fonts: `font-serif` = Newsreader (headings), `font-sans` = Inter (body).
shadcn components (`components/ui/*`) use `--primary` (ink), `--accent` (terracotta), `--ring`, `--border`, mapped to the same palette.
Warm shadows: `shadow-sps-card`, `shadow-sps-deep`, or `rgba(var(--shadow-warm), .3)`.
Typical patterns: solid button `bg-ink text-paper-page hover:bg-terracotta`; ghost button `border border-line-input hover:bg-ink hover:text-paper-page`; card `bg-paper-page border border-line rounded-3xl`.
