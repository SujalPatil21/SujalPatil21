# Install your profile
1. Open https://github.com/SujalPatil21/SujalPatil21 (the existing public profile repo).
2. Clone it locally if you haven't already:
   ```sh
   git clone https://github.com/SujalPatil21/SujalPatil21.git
   cd SujalPatil21
   ```
3. Copy the contents of this bundle into the repo, preserving README.md, assets/, scripts/ and .github/workflows/. Keep any unrelated existing repository files. SETUP.md is optional.
4. Check the changes, then commit and push:
   ```sh
   git add README.md assets/ scripts/ .github/workflows/github-city.yml
   git commit -m "Update animated profile and toolbox"
   git push
   ```
5. On GitHub, open Actions → Update GitHub City → Run workflow. If GitHub requests workflow enablement, enable it first. It will run every day at 00:00 IST, and also on demand.
6. The included city and language radar already use a public-data snapshot from December 2026, so they display before the first workflow run. The city script uses the GraphQL contribution calendar; the language radar uses public, non-fork, non-archived repos' primary languages. Neither uses invented skill scores.
7. The header animation (`assets/zangetsu-reference-intro.gif`) and character sheet (`assets/character-sheet-v2.gif`) are local, looping GIFs.
8. The typing animation, tool icons and LeetCode stats use third-party image services; if a service becomes unavailable its image can temporarily fail. The two animated cards, custom toolbox tiles and both activity visuals are committed local assets.
