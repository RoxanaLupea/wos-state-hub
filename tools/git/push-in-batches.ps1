# Push a big set of new files in batches, so no single push is too large for GitHub.
# A push of more than about 2 GB fails with "RPC failed; HTTP 500" and "the remote end hung up unexpectedly"
# (Roxanne's screenshots branch, 6 Dec and 10 Dec).
#
# Run it in PowerShell from the repo folder, on the branch to push (e.g. screenshots):
#   powershell -ExecutionPolicy Bypass -File tools\git\push-in-batches.ps1
# What it does:
#   1. Leaves out the "drive images" folder (the unshrunk originals stay on disk, not in Git).
#   2. Takes back the local commits that are not on GitHub yet, keeping all their files.
#   3. Commits those files again, a batch at a time, and pushes after each batch.
#   It stops at the first push that fails, so nothing is lost: run it again to carry on.

param([int]$BatchSize = 300)

# Git's output is UTF-8: read it as UTF-8, or names with a special space come back mangled and are not found (10 Dec).
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$branch = git rev-parse --abbrev-ref HEAD
Write-Host "Branch: $branch"

# 1. The unshrunk originals are not pushed.
git restore --staged -- "drive images" 2>$null

# 2. Undo the local commits that GitHub does not have; their files stay staged. Then every file still to push: those,
#    and new files not in any commit yet (not the "drive images" folder). Names are written plainly (core.quotePath
#    off): Android screenshot names hold a special space, and a quoted name is not found by "git add", which then
#    refuses its whole batch (10 Dec: 13 of 27 parts were empty that way).
git fetch -q origin $branch
git reset -q --soft "origin/$branch"
$files = @(git -c core.quotePath=false diff --cached --name-only)
git reset -q
$files += @(git -c core.quotePath=false ls-files --others --exclude-standard | Where-Object { $_ -notlike 'drive images/*' })
$files = @($files | Sort-Object -Unique)
if ($files.Count -eq 0) { Write-Host "Nothing to push."; exit 0 }
Write-Host "$($files.Count) files to push, $BatchSize at a time."

# 3. Commit and push each batch.
$part = 0
for ($start = 0; $start -lt $files.Count; $start += $BatchSize) {
  $part++
  $end = [Math]::Min($start + $BatchSize, $files.Count) - 1
  $batch = $files[$start..$end]
  # The batch's names go to Git through a file: 300 long names are too long for one Windows command (10 Dec).
  $list = Join-Path $env:TEMP 'push-in-batches-list.txt'
  [System.IO.File]::WriteAllLines($list, [string[]]$batch, (New-Object System.Text.UTF8Encoding($false)))
  git add -A --pathspec-from-file="$list"
  if (-not (git diff --cached --name-only)) { Write-Host "Part $part had nothing new."; continue }
  git commit -q -m "Screenshots, part $part ($($start + 1) to $($end + 1) of $($files.Count))."
  git push -q origin $branch
  if ($LASTEXITCODE -ne 0) { Write-Host "Push of part $part failed. Run the script again to carry on."; exit 1 }
  Write-Host "Part $part pushed ($($end + 1) of $($files.Count))."
}
$left = @(git -c core.quotePath=false ls-files --others --exclude-standard | Where-Object { $_ -notlike 'drive images/*' }).Count
Write-Host "All pushed. Files still not on GitHub: $left"
