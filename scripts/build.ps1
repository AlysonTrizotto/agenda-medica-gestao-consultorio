# Executar build
Write-Host "Executando npm run build..." -ForegroundColor Cyan
docker compose exec node npm run build

# Parar node
Write-Host "Parando container node..." -ForegroundColor Yellow
docker compose stop node

# Remover hot
if (Test-Path public/hot) {
    Remove-Item -Force public/hot
}

Write-Host ""
Write-Host "Build gerado com sucesso!" -ForegroundColor Green
Write-Host "Arquivos em: public/build/"
Write-Host ""
Get-ChildItem public/build/assets/*.js | Select-Object -First 5 | Format-Table Name, Length

docker compose stop; docker compose up -d
Write-Host ""
Write-Host "Ambiente reiniciado com sucesso!" -ForegroundColor Green