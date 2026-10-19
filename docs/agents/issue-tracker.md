# Issue tracker: GitHub

Issues and specs for this repo live as GitHub Issues. Use the `gh` CLI.

Repository: `AndreyChabanyuk/food-delivery`.

## Conventions

- Create: `gh issue create --title "..." --body "..."`
- Read: `gh issue view <number> --json number,title,body,labels,comments`
- List: `gh issue list --state open`
- Comment: `gh issue comment <number> --body "..."`
- Apply/remove labels: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- Close: `gh issue close <number> --comment "..."`

GitHub is the configured remote. `gh` can infer the repository from this clone.

## Pull requests as a triage surface

**PRs as a request surface: no.** External PRs are not treated as feature requests.

## When a skill says “publish to the issue tracker”

Create a GitHub issue.

## When a skill says “fetch the relevant ticket”

Read it with `gh issue view` as described above.

## Wayfinding operations

- Map: one issue labelled `wayfinder:map`, containing Notes / Decisions-so-far / Fog.
- Child tickets: link them as sub-issues when available; otherwise include `Part of #<map>` in the body. Use `wayfinder:<type>` labels (`research`, `prototype`, `grilling`, `task`).
- Blocking: use GitHub issue dependencies when available; otherwise record `Blocked by: #<n>` in the child issue.
- Claim: assign the issue to the current user.
- Resolve: comment with the answer, close the child issue, and add a context pointer to the map.
