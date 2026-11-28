# logline (example)

A fictional demo: logline is not a real product. This one-page site was designed and built with DesignKaro
from the request below; open `index.html` in a browser (no build step).

**Look:** Graphite (a true graphite ground, Host Grotesk + JetBrains Mono, amber for what a person does,
blue for what an instrument measured, one section turned to paper), motion level quiet, plus four host
colours for the terminal samples (in `css/tokens.css`).

## The request

> Landing page for my open-source tool, logline. It's a command-line tool that tails and searches logs from
> many servers at once over SSH, with no agent to install on the servers. MIT licence, written in Go.
> Install: `brew install logline` or `curl -fsSL https://logline.dev/install.sh | sh`. Example usage:
>
> ```
> logline tail web-*.prod --grep 'status=5..'
> logline search db-1,db-2 --since 2h 'deadlock'
> logline tail @staging --json | jq .latency_ms
> ```
>
> Features: reads hosts from your ~/.ssh/config and groups like @staging; colours each host's lines; --json
> output; a --since/--until time window; follows rotated files; works over a bastion (ProxyJump). There's a
> hosted team version, logline Cloud: Free for open source projects; Team $12 per user per month (saved
> searches, shared host groups, 30-day search history, SSO); Enterprise: contact us (self-hosted, audit log).
> GitHub: github.com/logline-dev/logline. Docs: logline.dev/docs. I don't have screenshots or user numbers or
> testimonials. One page is fine, with pricing on it. The main action: install it (secondary: start a Team
> trial).

The brief and the design system are in `.designkaro/brief.md` and `.designkaro/system.md`.
