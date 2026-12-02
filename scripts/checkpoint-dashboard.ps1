$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$checkpointRoot = Join-Path $PSScriptRoot '../checkpoints'
$destination = Join-Path $checkpointRoot ((Get-Date -Format 'yyyyMMdd-HHmmss') + '-pre-intelligent-dashboard')
New-Item -ItemType Directory -Path $destination | Out-Null
$excluded = @('.git', 'node_modules', 'dist', 'checkpoints', '.test_tmp', '__pycache__', '.pytest_cache', '.venv', 'venv')
function Get-SnapshotFiles([string]$directory) {
    foreach ($entry in Get-ChildItem -LiteralPath $directory -Force) {
        if ($entry.Attributes -band [IO.FileAttributes]::ReparsePoint) { continue }
        if ($entry.PSIsContainer) {
            if ($entry.Name -notin $excluded) { Get-SnapshotFiles $entry.FullName }
        } else { $entry }
    }
}
foreach ($repo in @('Frogs-5-skyrim', 'skyrim-codex')) {
    $source = [IO.Path]::GetFullPath((Join-Path 'C:/Users/fbrown/Projects' $repo))
    $archivePath = Join-Path $destination ($repo + '.zip')
    $files = @(Get-SnapshotFiles $source)
    $manifest = @()
    $archive = [IO.Compression.ZipFile]::Open($archivePath, 'Create')
    try {
        foreach ($file in $files) {
            $relative = $file.FullName.Substring($source.Length + 1).Replace('\', '/')
            $hashBefore = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
            [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $file.FullName, $relative, 'Optimal') | Out-Null
            $hashAfter = (Get-FileHash -LiteralPath $file.FullName -Algorithm SHA256).Hash
            if ($hashBefore -ne $hashAfter) { throw "File changed while archiving: $relative" }
            $manifest += [PSCustomObject]@{ path = $relative; sha256 = $hashBefore; bytes = $file.Length }
        }
    } finally { $archive.Dispose() }
    $archive = [IO.Compression.ZipFile]::OpenRead($archivePath)
    try {
        foreach ($record in $manifest) {
            $stream = $archive.GetEntry($record.path).Open()
            $hasher = [Security.Cryptography.SHA256]::Create()
            try { $actual = [BitConverter]::ToString($hasher.ComputeHash($stream)).Replace('-', '') }
            finally { $stream.Dispose(); $hasher.Dispose() }
            if ($actual -ne $record.sha256) { throw "Archive verification failed: $($record.path)" }
        }
    } finally { $archive.Dispose() }
    $manifest | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $destination ($repo + '.manifest.json')) -Encoding UTF8
    git -C $source bundle create (Join-Path $destination ($repo + '.bundle')) --all
    if ($LASTEXITCODE -ne 0) { throw 'Git bundle failed' }
    git -C $source bundle verify (Join-Path $destination ($repo + '.bundle'))
    if ($LASTEXITCODE -ne 0) { throw 'Git bundle verification failed' }
    git -C $source status --porcelain=v1 --untracked-files=all | Set-Content -LiteralPath (Join-Path $destination ($repo + '.status.txt')) -Encoding UTF8
    git -C $source rev-parse HEAD | Set-Content -LiteralPath (Join-Path $destination ($repo + '.HEAD.txt')) -Encoding UTF8
    Write-Output "$repo : verified $($files.Count) files"
}
@"
PRE-INTELLIGENT-DASHBOARD CHECKPOINT
Each ZIP contains the complete file snapshot except these directory names:
$($excluded -join ', ')
Reparse points are excluded. All archived file contents were SHA256 verified.
Git bundles preserve committed history; ZIPs preserve dirty and untracked files.
This does NOT capture live browser localStorage, IndexedDB, or browser permissions.
These archives are local and may contain private local configuration. Do not upload them.

RESTORE SAFELY:
1. Extract the relevant ZIP into a NEW empty directory, not your working checkout.
2. Compare files there against its manifest and the current checkout.
3. Reinstall dependencies using the package lock; generated dependencies are excluded.
4. Copy selected original files back only after preserving any newer work.
For committed history, git clone the matching .bundle into another NEW directory.
Do not use git reset/clean to restore uncommitted work: it lives in the ZIP.
"@ | Set-Content -LiteralPath (Join-Path $destination 'RESTORE.txt') -Encoding UTF8
Get-ChildItem -LiteralPath $destination -File | Get-FileHash -Algorithm SHA256 | Format-Table -AutoSize
Write-Output "CHECKPOINT VERIFIED: $destination"
