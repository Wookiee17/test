#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Font Size Correction Script
    Fixes the font size replacements to use correct Tailwind mappings:
    - Headings should be text-sm (14px)
    - Body text should be text-xs (12px)
    - Some text-xs that were headings need to stay as text-sm
#>

param(
    [string]$SourcePath = "c:\Users\subir\Documents\GitHub\v2.1.saleslife\src",
    [switch]$DryRun = $false
)

$ErrorActionPreference = "Continue"
$stats = @{
    FilesProcessed = 0
    TotalReplacements = 0
}

Write-Host "Font Size Correction Script" -ForegroundColor Cyan
Write-Host "===========================" -ForegroundColor Cyan
Write-Host "Source Path: $SourcePath"
Write-Host ""

# Get all TSX files
$files = Get-ChildItem -Path $SourcePath -Include "*.tsx" -Recurse | Where-Object { $_.FullName -notmatch "node_modules" }
Write-Host "Found $($files.Count) TSX files to process" -ForegroundColor Yellow

foreach ($file in $files) {
    $content = Get-Content $file.FullName -Raw
    $fileReplacements = 0

    # Fix heading sizes - these should be text-sm (14px), not text-xs (12px)
    # Look for h1, h2, h3 tags with text-xs and change to text-sm
    $headingPatterns = @(
        '<h1 className="text-xs',
        '<h2 className="text-xs',
        '<h3 className="text-xs',
        'className="text-xs font-semibold',
        'className="text-xs font-bold',
        'className="text-xs font-medium'
    )

    foreach ($pattern in $headingPatterns) {
        if ($content -match [regex]::Escape($pattern)) {
            # Only replace if it looks like a heading context
            if ($pattern -match '^<h[123]' -or $pattern -match 'font-(semibold|bold|medium)') {
                $newPattern = $pattern -replace 'text-xs', 'text-sm'
                $matches = [regex]::Matches($content, [regex]::Escape($pattern))
                if ($matches.Count -gt 0) {
                    $content = $content -replace [regex]::Escape($pattern), $newPattern
                    $fileReplacements += $matches.Count
                }
            }
        }
    }

    if ($fileReplacements -gt 0) {
        $stats.FilesProcessed++
        $stats.TotalReplacements += $fileReplacements
        
        $relativePath = $file.FullName.Replace($SourcePath, "").TrimStart("\")
        Write-Host "$relativePath - $fileReplacements corrections" -ForegroundColor Green

        if (-not $DryRun) {
            Set-Content -Path $file.FullName -Value $content -Encoding UTF8
        }
    }
}

Write-Host ""
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "=======" -ForegroundColor Cyan
Write-Host "Files processed: $($stats.FilesProcessed)"
Write-Host "Total corrections: $($stats.TotalReplacements)"
Write-Host ""

if ($DryRun) {
    Write-Host "DRY RUN - No files were modified" -ForegroundColor Yellow
} else {
    Write-Host "Corrections applied successfully!" -ForegroundColor Green
}
