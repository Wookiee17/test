#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Font Size Standardization Script
    Updates all font sizes across the codebase:
    - Headings: 16px -> 14px (text-base/lg/xl/2xl -> text-sm)
    - Body text: 14px -> 12px (text-sm -> text-xs)
    - Chart text: 10-11px (no changes)
#>

param(
    [string]$SourcePath = "c:\Users\subir\Documents\GitHub\v2.1.saleslife\src",
    [switch]$DryRun = $false,
    [switch]$Verbose = $false
)

$ErrorActionPreference = "Continue"
$stats = @{
    FilesProcessed = 0
    TotalReplacements = 0
    FilesByCount = @{}
}

# Define replacement patterns
$patterns = @(
    @{ Pattern = 'className="text-2xl'; Replacement = 'className="text-sm'; Description = 'text-2xl -> text-sm' },
    @{ Pattern = 'className="text-xl'; Replacement = 'className="text-sm'; Description = 'text-xl -> text-sm' },
    @{ Pattern = 'className="text-lg'; Replacement = 'className="text-sm'; Description = 'text-lg -> text-sm' },
    @{ Pattern = 'className="text-base'; Replacement = 'className="text-sm'; Description = 'text-base -> text-sm' },
    @{ Pattern = 'className="text-sm'; Replacement = 'className="text-xs'; Description = 'text-sm -> text-xs' }
)

Write-Host "Font Size Standardization Script" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host "Source Path: $SourcePath"
Write-Host "Dry Run: $DryRun"
Write-Host ""

# Get all TSX files
$files = Get-ChildItem -Path $SourcePath -Include "*.tsx" -Recurse | Where-Object { $_.FullName -notmatch "node_modules" }
Write-Host "Found $($files.Count) TSX files to process" -ForegroundColor Yellow
Write-Host ""

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $originalContent = $content
    $fileReplacements = 0

    # Apply replacements in order
    foreach ($pattern in $patterns) {
        $matches = [regex]::Matches($content, [regex]::Escape($pattern.Pattern))
        if ($matches.Count -gt 0) {
            $content = $content -replace [regex]::Escape($pattern.Pattern), $pattern.Replacement
            $fileReplacements += $matches.Count
            
            if ($Verbose) {
                Write-Host "  $($pattern.Description): $($matches.Count) matches" -ForegroundColor Green
            }
        }
    }

    # Write changes if not dry run and content changed
    if ($fileReplacements -gt 0) {
        $stats.FilesProcessed++
        $stats.TotalReplacements += $fileReplacements
        
        if ($stats.FilesByCount.ContainsKey($fileReplacements)) {
            $stats.FilesByCount[$fileReplacements]++
        } else {
            $stats.FilesByCount[$fileReplacements] = 1
        }

        $relativePath = $file.FullName.Replace($SourcePath, "").TrimStart("\")
        Write-Host "$relativePath - $fileReplacements changes" -ForegroundColor Green

        if (-not $DryRun) {
            Set-Content -Path $file.FullName -Value $content -Encoding UTF8
        }
    }
}

Write-Host ""
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "=======" -ForegroundColor Cyan
Write-Host "Files processed: $($stats.FilesProcessed)"
Write-Host "Total replacements: $($stats.TotalReplacements)"
Write-Host ""

if ($DryRun) {
    Write-Host "DRY RUN - No files were modified" -ForegroundColor Yellow
} else {
    Write-Host "Changes applied successfully!" -ForegroundColor Green
}
