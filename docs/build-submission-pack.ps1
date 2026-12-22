$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$documents = @(
    @{
        Source = "resources\PROJECT_PROPOSAL.md"
        Docx = "resources\Proporal_JobPortal.docx"
    },
    @{
        Source = "resources\SRS.md"
        Docx = "resources\SRC_JobPortal.docx"
    },
    @{
        Source = "docs\FINAL_REPORT.md"
        Docx = "docs\FINAL_REPORT.docx"
        Pdf = "docs\FINAL_REPORT.pdf"
    },
    @{
        Source = "docs\UML_DIAGRAMS.md"
        Docx = "docs\UML_DIAGRAMS.docx"
        Pdf = "docs\UML_DIAGRAMS.pdf"
    }
)

$diagramSizes = @{
    "use-case.svg" = @(1200, 760)
    "component-architecture.svg" = @(1280, 700)
    "apply-activity.svg" = @(1000, 1180)
    "data-model.svg" = @(1200, 700)
}

$edgeCandidates = @(
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
)
$edge = $edgeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) {
    throw "Microsoft Edge is required to render the local UML SVG files."
}

foreach ($name in $diagramSizes.Keys) {
    Write-Output "Rendering $name"
    $svgPath = Join-Path $repoRoot "docs\uml\$name"
    $pngPath = [System.IO.Path]::ChangeExtension($svgPath, ".png")
    $size = $diagramSizes[$name]
    $uri = ([System.Uri]::new((Resolve-Path $svgPath).Path)).AbsoluteUri

    if (Test-Path $pngPath) {
        Remove-Item -LiteralPath $pngPath -Force
    }

    $arguments = '--headless --disable-gpu --no-first-run --no-default-browser-check ' +
        '--screenshot="' + $pngPath + '" ' +
        '--window-size=' + $size[0] + ',' + $size[1] + ' "' + $uri + '"'
    $process = Start-Process -FilePath $edge -ArgumentList $arguments `
        -WindowStyle Hidden -PassThru -Wait
    if ($process.ExitCode -ne 0) {
        throw "Edge failed to render UML image: $svgPath"
    }

    $deadline = (Get-Date).AddSeconds(30)
    while (-not (Test-Path $pngPath) -and (Get-Date) -lt $deadline) {
        Start-Sleep -Milliseconds 250
    }
    if (-not (Test-Path $pngPath) -or (Get-Item $pngPath).Length -lt 1000) {
        throw "Failed to render UML image: $svgPath"
    }
}

function Convert-InlineMarkdown([string]$text) {
    $text = [System.Text.RegularExpressions.Regex]::Replace(
        $text,
        '\[([^\]]+)\]\(([^)]+)\)',
        '$1 ($2)'
    )
    $text = $text -replace '\*\*([^*]+)\*\*', '$1'
    $text = $text -replace '(?<!\*)\*([^*]+)\*(?!\*)', '$1'
    $text = $text.Replace([string][char]96, "")
    return $text
}

function Add-MarkdownTable($document, $selection, [string[]]$lines) {
    $rows = [System.Collections.Generic.List[object]]::new()
    foreach ($line in $lines) {
        $trimmed = $line.Trim()
        $cells = @($trimmed.Trim("|").Split("|") | ForEach-Object { (Convert-InlineMarkdown $_.Trim()) })
        if ($trimmed -match '^\|?\s*:?-{3,}') {
            continue
        }
        $rows.Add($cells)
    }
    if ($rows.Count -eq 0) {
        return
    }
    $headers = @($rows[0])
    for ($rowIndex = 1; $rowIndex -lt $rows.Count; $rowIndex++) {
        $parts = [System.Collections.Generic.List[string]]::new()
        for ($columnIndex = 0; $columnIndex -lt $headers.Count; $columnIndex++) {
            $value = if ($columnIndex -lt $rows[$rowIndex].Count) {
                [string]$rows[$rowIndex][$columnIndex]
            } else {
                ""
            }
            $parts.Add("$($headers[$columnIndex]): $value")
        }
        $selection.Style = $document.Styles.Item("Normal")
        $selection.TypeText([char]0x2022 + "  " + ($parts -join "; "))
        $selection.TypeParagraph()
    }
}

function Convert-MarkdownToWord($word, [string]$sourceRelative, [string]$docxRelative, [string]$pdfRelative) {
    $sourcePath = Join-Path $repoRoot $sourceRelative
    $docxPath = Join-Path $repoRoot $docxRelative
    $pdfPath = if ($pdfRelative) { Join-Path $repoRoot $pdfRelative } else { $null }
    $tempDocxPath = $docxPath + ".building.docx"
    $tempPdfPath = if ($pdfPath) { $pdfPath + ".building.pdf" } else { $null }

    if (-not (Test-Path $sourcePath)) {
        throw "Missing document source: $sourcePath"
    }

    Write-Output "Converting $sourceRelative"
    $document = $word.Documents.Add()
    $selection = $word.Selection
    $document.Styles.Item("Normal").Font.Name = "Arial"
    $document.Styles.Item("Normal").Font.Size = 10
    $document.Styles.Item("Normal").ParagraphFormat.SpaceAfter = 6
    $document.PageSetup.TopMargin = 54
    $document.PageSetup.BottomMargin = 54
    $document.PageSetup.LeftMargin = 58
    $document.PageSetup.RightMargin = 58

    $footer = $document.Sections.Item(1).Footers.Item(1).Range
    $footer.Text = "JobPortal | CSE 414 Software Engineering Lab"
    $footer.ParagraphFormat.Alignment = 1
    $footer.Font.Name = "Arial"
    $footer.Font.Size = 8

    $lines = @(Get-Content -LiteralPath $sourcePath -Encoding UTF8)
    $inCode = $false
    for ($index = 0; $index -lt $lines.Count; $index++) {
        if ($index -gt 0 -and $index % 100 -eq 0) {
            Write-Output "Processed $index lines from $sourceRelative"
        }
        $line = [string]$lines[$index]

        if ($line.Trim().StartsWith('```')) {
            $inCode = -not $inCode
            continue
        }

        if (-not $inCode -and $line -match '^\s*\|') {
            $tableLines = [System.Collections.Generic.List[string]]::new()
            while ($index -lt $lines.Count -and ([string]$lines[$index]).TrimStart().StartsWith("|")) {
                $tableLines.Add([string]$lines[$index])
                $index++
            }
            $index--
            Add-MarkdownTable $document $selection $tableLines.ToArray()
            continue
        }

        if (-not $inCode -and $line -match '^!\[[^\]]*\]\(([^)]+)\)$') {
            $imagePath = Join-Path (Split-Path $sourcePath -Parent) $Matches[1]
            if (-not (Test-Path $imagePath)) {
                throw "Missing document image: $imagePath"
            }
            $selection.TypeParagraph()
            $selection.ParagraphFormat.Alignment = 1
            $image = $selection.InlineShapes.AddPicture($imagePath, $false, $true)
            if ($image.Width -gt 470) {
                $image.LockAspectRatio = -1
                $image.Width = 470
            }
            $selection.TypeParagraph()
            $selection.ParagraphFormat.Alignment = 0
            continue
        }

        if ($line.Trim() -eq "---") {
            $selection.TypeParagraph()
            continue
        }
        if ([string]::IsNullOrWhiteSpace($line)) {
            $selection.Style = $document.Styles.Item("Normal")
            $selection.TypeParagraph()
            continue
        }

        if (-not $inCode -and $line -match '^(#{1,3})\s+(.+)$') {
            $level = $Matches[1].Length
            $heading = Convert-InlineMarkdown $Matches[2]
            $style = if ($level -eq 1) { "Title" } elseif ($level -eq 2) { "Heading 1" } else { "Heading 2" }
            $selection.Style = $document.Styles.Item($style)
            $selection.TypeText($heading)
            $selection.TypeParagraph()
            $selection.Style = $document.Styles.Item("Normal")
            continue
        }

        $selection.Style = $document.Styles.Item("Normal")
        if ($inCode) {
            $selection.Font.Name = "Courier New"
            $selection.Font.Size = 8
        }
        $text = Convert-InlineMarkdown $line.Trim()
        if (-not $inCode -and $text -match '^>\s*(.*)$') {
            $text = "Note: " + $Matches[1]
        } elseif (-not $inCode -and $text -match '^[-*]\s+(.+)$') {
            $text = [char]0x2022 + "  " + $Matches[1]
        }
        $selection.TypeText($text)
        $selection.TypeParagraph()
        if ($inCode) {
            $selection.Font.Name = "Arial"
            $selection.Font.Size = 10
        }
    }

    Write-Output "Saving $docxRelative"
    if (Test-Path $tempDocxPath) {
        Remove-Item -LiteralPath $tempDocxPath -Force
    }
    $document.SaveAs2($tempDocxPath, 16)
    if ($pdfPath) {
        if (Test-Path $tempPdfPath) {
            Remove-Item -LiteralPath $tempPdfPath -Force
        }
        $document.ExportAsFixedFormat($tempPdfPath, 17)
    }
    $document.Close()
    [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($selection)
    [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($document)
    Move-Item -LiteralPath $tempDocxPath -Destination $docxPath -Force
    if ($pdfPath) {
        Move-Item -LiteralPath $tempPdfPath -Destination $pdfPath -Force
    }

    Write-Output "Created $docxRelative"
    if ($pdfPath) {
        Write-Output "Created $pdfRelative"
    }
}

$word = $null
try {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    $word.DisplayAlerts = 0
    foreach ($item in $documents) {
        Convert-MarkdownToWord $word $item.Source $item.Docx $item.Pdf
    }
} finally {
    if ($word) {
        $word.Quit()
        [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($word)
    }
    [GC]::Collect()
    [GC]::WaitForPendingFinalizers()
}
