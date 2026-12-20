Remove-Item -Force components\shop\QuickViewModal.tsx -ErrorAction SilentlyContinue
Remove-Item -Recurse -Force .next -ErrorAction SilentlyContinue
Write-Host "Done. Now run: npm run dev"
Write-Host "Optional (clean old categories from your database): preview first, then apply"
Write-Host "  npx ts-node --compiler-options '{\"module\":\"CommonJS\"}' prisma/remove-old-categories.ts"
Write-Host "  npx ts-node --compiler-options '{\"module\":\"CommonJS\"}' prisma/remove-old-categories.ts --apply"
