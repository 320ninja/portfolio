# ninja.com.np portfolio

Static site, live on Hostinger. Working with Codex: read `AGENTS.md`.

    scripts/start-task.sh <name>   # backup + new codex/<name> branch
    codex                          # let Codex do the work
    scripts/check.sh               # sanity checks
    scripts/preview.sh             # http://localhost:8080
    scripts/backup.sh [label]      # zip + git bundle + tag + push
    scripts/ship.sh                # merge to hostinger-deploy, bump ?v=, push
