# Brief: logline
- **What:** logline, an open-source command-line tool that tails and searches logs on many servers at
  once over SSH, with no agent to install on the servers. MIT licence, written in Go. A hosted team
  version, logline Cloud, is sold per user.
- **Who visits:** developers, SREs and on-call engineers who already work in a terminal and SSH into
  fleets of servers; team leads deciding whether to pay for logline Cloud.
- **Main action:** install it (`brew install logline` or the curl script). Secondary: start a Team trial
  of logline Cloud.
- **Pages:** one page: what it does, the commands, the features, install, logline Cloud pricing.
  Docs live at logline.dev/docs (linked, not designed here).
- **Feel:** technical and exact (inferred). Calm, plain, the terminal as the picture.
- **Likes / dislikes:** none given.
- **Language:** English, plain international.
- **Real:**
  - Name: logline. Licence: MIT. Language: Go.
  - Install: `brew install logline` · `curl -fsSL https://logline.dev/install.sh | sh`
  - Example commands: `logline tail web-*.prod --grep 'status=5..'` ·
    `logline search db-1,db-2 --since 2h 'deadlock'` · `logline tail @staging --json | jq .latency_ms`
  - Features: reads hosts from `~/.ssh/config` and groups like `@staging`; colours each host's lines;
    `--json` output; a `--since` / `--until` time window; follows rotated files; works over a bastion
    (ProxyJump); no agent on the servers.
  - logline Cloud: Free for open source projects · Team $12 per user per month (saved searches, shared
    host groups, 30-day search history, SSO) · Enterprise: contact us (self-hosted, audit log).
  - Links: github.com/logline-dev/logline · logline.dev/docs
- **Pictures:** no screenshots. The hero and the command examples are terminal sessions built in HTML
  from the real commands; the output lines are a sample (invented hosts' log lines, no claims about
  the product), marked as a sample. One line diagram of how logline connects (laptop, bastion,
  servers), drawn in SVG from the stated features.
- **Missing:** a logo (the name is set as a wordmark); screenshots or a recording of a real session;
  user numbers, testimonials, named users; what the Free plan includes; whether Enterprise includes
  the Team features; the trial length and sign-up URL; the Enterprise contact address; the latest
  version number and supported operating systems; the copyright holder's name.
- **Inferred:** audience, the one-page structure and section order, the feel (technical and exact),
  motion level (quiet), headline and all copy (draft, to check).
