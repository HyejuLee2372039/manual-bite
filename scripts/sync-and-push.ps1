param(
	[Parameter(Position = 0)]
	[string]$CommitMessage = "chore: update project"
)

$ErrorActionPreference = "Stop"

function Fail($message) {
	Write-Host "[ERROR] $message" -ForegroundColor Red
	exit 1
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
	Fail "Git not found. Install Git first, then reopen terminal."
}

$insideRepo = git rev-parse --is-inside-work-tree 2>$null
if ($insideRepo -ne "true") {
	Fail "Current folder is not a git repository."
}

$currentBranch = (git branch --show-current).Trim()
if ([string]::IsNullOrWhiteSpace($currentBranch)) {
	Fail "Unable to detect current branch."
}

Write-Host "[1/5] Fetch and pull latest changes from origin/$currentBranch" -ForegroundColor Cyan
git fetch origin $currentBranch
git pull --rebase origin $currentBranch

Write-Host "[2/5] Stage local changes" -ForegroundColor Cyan
git add -A

$hasChanges = git status --porcelain
if ([string]::IsNullOrWhiteSpace($hasChanges)) {
	Write-Host "[DONE] No local changes to commit." -ForegroundColor Yellow
	exit 0
}

Write-Host "[3/5] Commit changes" -ForegroundColor Cyan
git commit -m $CommitMessage

Write-Host "[4/5] Push to origin/$currentBranch" -ForegroundColor Cyan
git push origin $currentBranch

Write-Host "[DONE] Sync and push completed." -ForegroundColor Green
