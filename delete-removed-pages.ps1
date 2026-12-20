# Run from the project root (PowerShell). Removes pages that no longer exist.
Remove-Item -LiteralPath "app/(shop)/cart" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "app/(shop)/products/[slug]" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "app/(shop)/wishlist" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "app/(shop)/account/wishlist" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "app/api/account/wishlist" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "app/(shop)/products/not-found.tsx" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "components/shared/WishlistSync.tsx" -Recurse -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "store/wishlist.ts" -Recurse -Force -ErrorAction SilentlyContinue
