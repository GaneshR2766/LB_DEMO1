# The Quiet Revenge — Windows Server Desktop Edition

A fullscreen, browser-based dramatization of an insider-threat **logic bomb** incident, built for a Cyber Security seminar presentation. It combines the 8-scene storytelling flow (`data.json`) with a realistic, light-grey **Windows Server Desktop** UI (Teams, Helpdesk Portal, Notepad, Task Scheduler, `cmd.exe`).

**100% safe theatrical simulation.** Nothing in this project touches real files, accounts, or anything outside the browser tab.

## Controls During the Live Demo
- **Click / Space / → / Enter**: Advance (or fast-forward if a scene is still animating)
- **←**: Go back one scene
- **F** or **⛶**: Toggle fullscreen
- **Taskbar tabs / Desktop icons**: Jump directly to any scene

## Scene Flow
1. **Title**: Start screen
2. **Backstory**: Internal Microsoft Teams-style chat
3. **Access**: Interactive IT Helpdesk login (`arjun.support` / `helpdesk123`) + Ticket `#4471` terminal
4. **Plant**: Notepad showing `maintenance_cleanup.ps1`
5. **Waiting**: Windows Task Scheduler 91-day timeline
6. **Trigger**: Windows System Alert (`menon.ops.Enabled == false`)
7. **Detonation**: `cmd.exe` simulated file deletion
8. **Aftermath**: Incident Response Report `#IR-0091` + Key takeaway

## Deploying on GitHub Pages
Upload `index.html`, `style.css`, `script.js`, `data.json`, and `README.md` directly to the root of your GitHub repository, then enable **Settings → Pages → Deploy from a branch (`main` / `root`)**.
