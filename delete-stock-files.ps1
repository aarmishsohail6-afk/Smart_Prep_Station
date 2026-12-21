# Run from the project root (PowerShell):  .\delete-stock-files.ps1
$files = @(
  "app\(admin)\admin\inventory\page.tsx",
  "app\api\admin\analytics\low-stock\route.ts",
  "components\admin\LowStockAlert.tsx"
)
foreach ($f in $files) { if (Test-Path -LiteralPath $f) { Remove-Item -LiteralPath $f -Force; Write-Host "deleted $f" } }
$dir = "app\(admin)\admin\inventory"
if ((Test-Path -LiteralPath $dir) -and -not (Get-ChildItem -LiteralPath $dir)) { Remove-Item -LiteralPath $dir }
$dir = "app\api\admin\analytics\low-stock"
if ((Test-Path -LiteralPath $dir) -and -not (Get-ChildItem -LiteralPath $dir)) { Remove-Item -LiteralPath $dir }
