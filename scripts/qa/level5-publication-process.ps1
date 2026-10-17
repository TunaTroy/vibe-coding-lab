# Read-only process/socket receipt. No environment variables or credentials exported.
$ErrorActionPreference = 'Stop'
$publicationRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$publicationOut = Join-Path $publicationRoot '.local-backups/level5-publication-20261017'
New-Item -ItemType Directory -Force -Path $publicationOut | Out-Null
$publicationListeners = @(Get-NetTCPConnection -State Listen | Where-Object { $_.LocalPort -in 5173,4000 } | Select-Object LocalAddress,LocalPort,OwningProcess)
if ($publicationListeners.Count -ne 2) { throw 'Expected exactly frontend 5173 and backend 4000 listeners.' }
$publicationBackendPid = ($publicationListeners | Where-Object LocalPort -eq 4000).OwningProcess
$publicationProcesses = @($publicationListeners | ForEach-Object { Get-CimInstance Win32_Process -Filter "ProcessId = $($_.OwningProcess)" } | Select-Object ProcessId,ParentProcessId,ExecutablePath,CommandLine)
$publicationBackend = $publicationProcesses | Where-Object ProcessId -eq $publicationBackendPid
if ($publicationBackend.CommandLine -notlike '*fullstack-todo-app-jwt-authentication*ts-node*src/server.ts*') { throw 'Unexpected backend process entry point.' }
$publicationSockets = @(Get-NetTCPConnection -OwningProcess $publicationBackendPid -State Established | Where-Object RemotePort -eq 5432 | Select-Object LocalAddress,LocalPort,RemoteAddress,RemotePort,OwningProcess)
if ($publicationSockets.Count -lt 1) { throw 'No active backend PostgreSQL connection to verify.' }
$publicationEvidence = [pscustomobject]@{capturedAt=[DateTime]::UtcNow.ToString('o');listeners=$publicationListeners;processes=$publicationProcesses;backendSockets=$publicationSockets}
$publicationPath = Join-Path $publicationOut 'process-identity.json'
$publicationEvidence | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $publicationPath -Encoding UTF8
[pscustomobject]@{backendPid=$publicationBackendPid;frontendPid=($publicationListeners | Where-Object LocalPort -eq 5173).OwningProcess;databaseClientPorts=@($publicationSockets.LocalPort);receipt=$publicationPath} | ConvertTo-Json -Depth 3
