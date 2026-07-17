Add-Type -AssemblyName System.IO.Compression.FileSystem
$docxPath = Resolve-Path "..\Hướng dẫn thi PE - FER202.docx"
$zip = [System.IO.Compression.ZipFile]::OpenRead($docxPath)
$entry = $zip.GetEntry("word/document.xml")
$stream = $entry.Open()
$reader = New-Object System.IO.StreamReader($stream)
$xmlText = $reader.ReadToEnd()
$reader.Close()
$stream.Close()
$zip.Dispose()

# Extract content inside <w:t> tags
$regex = [regex]'<w:t.*?>(.*?)</w:t>'
$matches = $regex.Matches($xmlText)
$text = ($matches | ForEach-Object { $_.Groups[1].Value }) -join ""
Write-Output $text
