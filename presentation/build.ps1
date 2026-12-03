# Build the deck with PowerPoint (COM) from slides.json + shots/*.png + audio/*.wav,
# then export an MP4 where each slide plays its narration and advances by itself.
# Text lives in slides.json (UTF-8) so this file stays ASCII for Windows PowerShell 5.1.
param([switch]$NoVideo)
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$slides = Get-Content -Raw -Encoding UTF8 (Join-Path $here "slides.json") | ConvertFrom-Json
$pptx = Join-Path $here "korea-then-jeju.pptx"
$mp4 = Join-Path $here "korea-then-jeju.mp4"

function Rgb($r, $g, $b) { return [int]($r + $g * 256 + $b * 65536) }
# Colors from docs/design.md tokens
$SAND = Rgb 250 247 242; $ORANGE = Rgb 242 107 29; $TEAL = Rgb 15 118 110
$INK = Rgb 31 36 48; $MUTED = Rgb 107 114 128; $LINE = Rgb 231 226 218; $WHITE = Rgb 255 255 255
$FONT = "Malgun Gothic"
$W = 960; $H = 540

function Set-Font($range, $size, $color, $bold) {
  $range.Font.Name = $FONT; $range.Font.NameFarEast = $FONT
  $range.Font.Size = [single]$size; $range.Font.Color.RGB = [int]$color; $range.Font.Bold = [int]$bold
}
function Add-Text($slide, $text, $x, $y, $w, $h, $size, $color, $bold, $align) {
  $box = $slide.Shapes.AddTextbox(1, $x, $y, $w, $h)
  $box.TextFrame.WordWrap = -1
  $box.TextFrame.TextRange.Text = $text
  Set-Font $box.TextFrame.TextRange $size $color $bold
  $box.TextFrame.TextRange.ParagraphFormat.Alignment = [int]$align  # 1 left, 2 center, 3 right
  # Korean: break lines between words, not in the middle of a word
  $box.TextFrame2.TextRange.ParagraphFormat.WordWrap = 0
  $box.TextFrame2.TextRange.ParagraphFormat.FarEastLineBreakLevel = -1
  return $box
}
function Add-Picture-Fit($slide, $file, $x, $y, $w, $h) {
  $pic = $slide.Shapes.AddPicture($file, 0, -1, $x, $y)
  $scale = [Math]::Min($w / $pic.Width, $h / $pic.Height)
  $pic.LockAspectRatio = -1
  $pic.Width = $pic.Width * $scale
  $pic.Left = $x + ($w - $pic.Width) / 2
  $pic.Top = $y + ($h - $pic.Height) / 2
  $pic.Line.Visible = -1; $pic.Line.ForeColor.RGB = $LINE; $pic.Line.Weight = 1
  return $pic
}

$app = New-Object -ComObject PowerPoint.Application
$pres = $app.Presentations.Add(-1)
$pres.PageSetup.SlideWidth = $W; $pres.PageSetup.SlideHeight = $H

$n = $slides.Count
for ($i = 0; $i -lt $n; $i++) {
  $s = $slides[$i]
  $slide = $pres.Slides.Add($i + 1, 12)  # blank layout
  $slide.FollowMasterBackground = 0
  $slide.Background.Fill.Solid(); $slide.Background.Fill.ForeColor.RGB = $SAND

  # Orange bar on the left edge: the brand color as a quiet anchor on every slide
  $bar = $slide.Shapes.AddShape(1, 0, 0, 10, $H); $bar.Fill.ForeColor.RGB = $ORANGE; $bar.Line.Visible = 0

  $imgs = @($s.images)
  $hasImg = $imgs.Count -gt 0 -and $imgs[0]
  if ($hasImg) { $tx = 44; $tw = 370 } else { $tx = 90; $tw = 780 }
  $align = if ($hasImg) { 1 } else { 2 }
  $titleTop = if ($hasImg) { 70 } else { 150 }

  $null = Add-Text $slide $s.kicker $tx ($titleTop - 34) $tw 24 14 $ORANGE -1 $align
  $title = Add-Text $slide $s.title $tx $titleTop $tw 100 30 $INK -1 $align
  $bulletTop = $titleTop + $title.Height + 18
  $body = Add-Text $slide (($s.bullets) -join "`r") $tx $bulletTop $tw (470 - $bulletTop) 16 $INK 0 $align
  $body.TextFrame.TextRange.ParagraphFormat.SpaceAfter = 8
  if ($hasImg) {
    $pf = $body.TextFrame.TextRange.ParagraphFormat
    $pf.Bullet.Visible = -1; $pf.Bullet.Character = 8226; $pf.Bullet.Font.Color.RGB = $ORANGE
  }

  if ($hasImg) {
    $bx = 440; $by = 36; $bw = 490; $bh = 450
    if ($imgs.Count -eq 1) {
      $null = Add-Picture-Fit $slide (Join-Path $here ("shots\" + $imgs[0])) $bx $by $bw $bh
    } else {
      $each = ($bh - 10) / $imgs.Count
      for ($k = 0; $k -lt $imgs.Count; $k++) {
        $null = Add-Picture-Fit $slide (Join-Path $here ("shots\" + $imgs[$k])) $bx ($by + $k * ($each + 10)) $bw $each
      }
    }
  }

  # Footer: service name and page number
  $null = Add-Text $slide "Jeju, Again and Again" 44 505 300 20 10 $MUTED 0 1
  $null = Add-Text $slide ("{0} / {1}" -f ($i + 1), $n) 820 505 110 20 10 $MUTED 0 3

  # Narration: plays on entry, hidden, and the slide moves on when it ends
  $wav = Join-Path $here ("audio\slide{0:D2}.wav" -f ($i + 1))
  # placed just outside the slide so the speaker icon never shows
  $snd = $slide.Shapes.AddMediaObject2($wav, 0, -1, $W + 20, $H - 40, 24, 24)
  $snd.AnimationSettings.PlaySettings.PlayOnEntry = -1
  $snd.AnimationSettings.PlaySettings.HideWhileNotPlaying = -1
  $sec = ((Get-Item $wav).Length - 44) / 44100
  $t = $slide.SlideShowTransition
  $t.EntryEffect = 3849  # fade smoothly
  $t.Duration = 0.5
  $t.AdvanceOnTime = -1
  $t.AdvanceTime = [Math]::Round($sec + 1.0, 1)

  # Speaker notes = narration, so the deck works for a live talk too
  $slide.NotesPage.Shapes.Placeholders(2).TextFrame.TextRange.Text = $s.narration
  "slide {0:D2} {1,5:N1}s" -f ($i + 1), $sec
}

$pres.SaveAs($pptx)
"saved $pptx"

if (-not $NoVideo) {
  if (Test-Path $mp4) { Remove-Item $mp4 -Force }
  $pres.CreateVideo($mp4, -1, 5, 1080, 30, 85)
  do { Start-Sleep -Seconds 3; $st = $pres.CreateVideoStatus } while ($st -eq 1 -or $st -eq 2)
  if ($st -eq 3) { "video done $mp4" } else { throw "video export failed (status $st)" }
}
$pres.Close()
