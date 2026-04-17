<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/02eeb1dc-4352-48f7-8f3e-f5bd00d5a807

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Git Auto Sync (Windows)

1. Install Git (once):
   `winget install --id Git.Git --source winget --scope user --silent --accept-package-agreements --accept-source-agreements`
2. Reopen VS Code terminal.
3. Run one command to pull, commit, and push current branch:
   `npm run sync:push -- "chore: update"`
