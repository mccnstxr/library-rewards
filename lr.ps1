<#
  Short commands for the Library Rewards stack (Windows / PowerShell).

    .\lr                 show every command
    .\lr adam            start the C client as adam
    .\lr adila           start the Python client as adila
    .\lr up              build and start the stack
    .\lr ps              show the containers
    .\lr logs            follow both server logs
    .\lr reset           wipe the database and start fresh
#>

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Show-Usage {
    Write-Host "Library Rewards"
    Write-Host ""
    Write-Host "  .\lr <name>      start a client as that student"
    Write-Host "  .\lr up          docker compose up --build -d, then build the clients"
    Write-Host "  .\lr ps          docker compose ps"
    Write-Host "  .\lr logs        follow the server logs"
    Write-Host "  .\lr reset       wipe the database volume and start fresh"
    Write-Host ""
    Write-Host "  students"
    Write-Host "    python / UDP / port 5002 : adila, faiq"
    Write-Host "    c      / TCP / port 5001 : adam, syafi"
    Write-Host ""
    Write-Host "  dashboard: http://localhost:8080"
}

$cmd = $args[0]

switch ($cmd) {
    "" { Show-Usage }
    "up" {
        docker compose up --build -d
        docker compose build client-c client-py
        Write-Host ""
        Write-Host "dashboard: http://localhost:8080"
    }
    { $_ -in "ps", "status" } { docker compose ps }
    "logs" { docker compose logs -f server-py server-c }
    "reset" {
        docker compose down -v
        docker compose up --build -d
        docker compose build client-c client-py
    }
    { $_ -in "dash", "dashboard" } { Write-Host "dashboard: http://localhost:8080" }
    { $_ -in "adam", "syafi" } { docker compose run --rm -e "STUDENT=$cmd" client-c }
    { $_ -in "adila", "faiq" } { docker compose run --rm -e "STUDENT=$cmd" client-py }
    { $_ -in "-h", "--help", "help" } { Show-Usage }
    default {
        Write-Host "Unknown student: $cmd" -ForegroundColor Red
        Write-Host ""
        Show-Usage
        exit 1
    }
}
