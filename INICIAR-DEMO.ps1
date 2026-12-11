param([int]$DatabasePort=55433,[int]$WebPort=3000)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
$pgCandidates=@('C:\Program Files\PostgreSQL\18\bin','C:\Program Files\PostgreSQL\19\bin')
$pgBin=$pgCandidates | Where-Object {Test-Path -LiteralPath (Join-Path $_ 'postgres.exe')} | Select-Object -First 1
if(-not $pgBin){throw 'Instala PostgreSQL 18 o 19, o usa el procedimiento manual del README.'}
$runtime=Join-Path $PSScriptRoot '.runtime'
$pgData=Join-Path $runtime 'pgdata'
New-Item -ItemType Directory -Force -Path $runtime | Out-Null
if(-not (Test-Path -LiteralPath (Join-Path $PSScriptRoot 'node_modules'))){& npm.cmd ci;if($LASTEXITCODE -ne 0){throw 'No se pudieron instalar las dependencias.'}}
if(-not (Test-Path -LiteralPath (Join-Path $pgData 'PG_VERSION'))){& (Join-Path $pgBin 'initdb.exe') -D $pgData -U postgres -A trust --encoding=UTF8 --locale=C;if($LASTEXITCODE -ne 0){throw 'No se pudo inicializar PostgreSQL.'}}
& (Join-Path $pgBin 'pg_ctl.exe') -D $pgData status | Out-Null
if($LASTEXITCODE -ne 0){& (Join-Path $pgBin 'pg_ctl.exe') -D $pgData -l (Join-Path $runtime 'postgres.log') -o "-p $DatabasePort -h 127.0.0.1" start;if($LASTEXITCODE -ne 0){throw 'No se pudo iniciar PostgreSQL. Comprueba el puerto.'}}
$env:DATABASE_URL="postgresql://postgres@127.0.0.1:$DatabasePort/prevencion"
$env:DATA_MODE='postgres'
$env:PORT="$WebPort"
$env:SENAMHI_SYNC='true'
$env:PGCONNECT_TIMEOUT='5'
$exists=& (Join-Path $pgBin 'psql.exe') -h 127.0.0.1 -p $DatabasePort -U postgres -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='prevencion'"
if(($exists -join '').Trim() -ne '1'){& (Join-Path $pgBin 'createdb.exe') -h 127.0.0.1 -p $DatabasePort -U postgres prevencion;if($LASTEXITCODE -ne 0){throw 'No se pudo crear la base.'}}
& npm.cmd run db:migrate;if($LASTEXITCODE -ne 0){throw 'Falló la migración.'}
& npm.cmd run db:seed;if($LASTEXITCODE -ne 0){throw 'Falló la carga del piloto.'}
& npm.cmd run build;if($LASTEXITCODE -ne 0){throw 'Falló la compilación.'}
Write-Host "Abre http://localhost:$WebPort/prevencion . Ctrl+C detiene la web. DETENER-DEMO.ps1 detiene la base local."
& npm.cmd start

