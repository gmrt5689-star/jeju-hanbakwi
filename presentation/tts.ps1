# Make one narration WAV per slide with the free built-in Windows Korean voice (Microsoft Heami).
# Text comes from slides.json (UTF-8) so this file stays ASCII for Windows PowerShell 5.1.
param([int]$Rate = 1)
$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$slides = Get-Content -Raw -Encoding UTF8 (Join-Path $here "slides.json") | ConvertFrom-Json
$out = Join-Path $here "audio"
New-Item -ItemType Directory -Force $out | Out-Null

Add-Type -AssemblyName System.Speech
$synth = New-Object System.Speech.Synthesis.SpeechSynthesizer
$synth.SelectVoice("Microsoft Heami Desktop")
$synth.Rate = $Rate
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(22050, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)

$i = 0
foreach ($s in $slides) {
  $i++
  $file = Join-Path $out ("slide{0:D2}.wav" -f $i)
  $synth.SetOutputToWaveFile($file, $fmt)
  $synth.Speak($s.narration)
  $synth.SetOutputToNull()
  $sec = ((Get-Item $file).Length - 44) / 44100
  "{0:D2} {1,5:N1}s" -f $i, $sec
}
$synth.Dispose()
