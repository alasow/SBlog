param([string]$Storyboard, [string]$OutputDirectory)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$scenes = Get-Content -Raw -LiteralPath $Storyboard | ConvertFrom-Json
$speech = New-Object System.Speech.Synthesis.SpeechSynthesizer
try {
  $speech.Rate = -1
  for ($i = 0; $i -lt $scenes.Count; $i++) {
    $speech.SetOutputToWaveFile((Join-Path $OutputDirectory "scene-$i.wav"))
    $speech.Speak($scenes[$i].narration)
    $speech.SetOutputToNull()
  }
} finally {
  $speech.Dispose()
}
