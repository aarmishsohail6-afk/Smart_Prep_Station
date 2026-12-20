# Run from the project root
Remove-Item -LiteralPath 'app/(shop)/account/wishlist/page.tsx' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'app/(shop)/products/[slug]/ProductJsonLd.tsx' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'app/(shop)/products/[slug]/layout.tsx' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'app/(shop)/products/[slug]/page.tsx' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'app/(shop)/wishlist/page.tsx' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'app/api/account/wishlist/route.ts' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'components/shared/WishlistSync.tsx' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'store/wishlist.ts' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'app/(shop)/products/[slug]' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'app/(shop)/wishlist' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'app/(shop)/account/wishlist' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath 'app/api/account/wishlist' -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath '.next' -Recurse -Force -ErrorAction SilentlyContinue
