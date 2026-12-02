$env:Path = "$env:LOCALAPPDATA\Microsoft\WinGet\Links;$env:USERPROFILE\.local\bin;$env:USERPROFILE\.cargo\bin;$env:Path"
Get-Content "$PSScriptRoot\..\.env" | ForEach-Object {
    if ($_ -match '^([^#=]+)=(.*)$') { [Environment]::SetEnvironmentVariable($matches[1].Trim(), $matches[2].Trim().Trim('"'), 'Process') }
}
uvx --python 3.12 --from "litellm[proxy]==1.80.11" --with python-dotenv litellm --config "$PSScriptRoot\litellm.yaml" --port 4000
