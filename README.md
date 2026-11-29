# aice-ai-resources

The skills, rules and hooks that ShopFlow's AI coding agents use. **Each one is a catalog entity**
(`kind: AiResource`, from `@backstage/plugin-catalog-backend-module-ai-model`) with an owner, lifecycle and tags.

```
harness/hooks/      Claude Code hooks (AiResource type: hook, tag baseline, installs to .claude/hooks)
harness/settings.json, mcp.json, githooks/   wiring copied into repos by the golden path
skills/<name>/      SKILL.md + catalog-info.yaml (type: skill)
rules/<name>/       <name>.md + catalog-info.yaml (type: rule)
```

## How a repo gets its resources

1. **At creation**: the `node-microservice` template runs `aice:ai-resources:install` with what it knows
   (language, runtime, cloud) and writes matching resources plus `.aice/ai-resources.lock.json`.
2. **Every session**: the `SessionStart` hook derives facts from the repo (package.json, Terraform,
   k8s manifests, OpenAPI, catalog tags), calls `match-ai-resources` on the Backstage MCP server, and
   installs, updates or prunes resources by content hash.

Matching is by **tags**. `baseline` always applies, and other tags (`aws-lambda`, `eks`, `openapi`,
`dynamodb`, `python` …) must match a repo fact. `spec.dependsOn` pulls in related resources.

## The hooks

| Hook | Event | What it does |
| --- | --- | --- |
| `session-start.mjs` | SessionStart | Injects `get-service-context` (owners, APIs, consumers, infra) and syncs AI resources |
| `reuse-before-build.mjs` | UserPromptSubmit | On "build/add/implement…" prompts, asks `find-similar-capabilities` and surfaces existing services |
| `api-change-guard.mjs` | PostToolUse (Edit/Write) | Diffs `openapi.yaml` against HEAD and, if breaking, gets `api-blast-radius` and blocks with the consumers and owners |
| `catalog-sync.mjs` | PostToolUse (Edit/Write) | Keeps `catalog-info.yaml` true: OpenAPI files become provided APIs, `<NAME>_API_URL` in code becomes consumed APIs (verified in Backstage) |
| `policy-gate.mjs` | PreToolUse (Bash `git commit`) and git pre-commit | catalog-info validated by Backstage, plus secrets, hard-coded service URLs and tests |

No dependencies (YAML parser vendored in `lib/yaml.mjs`), Node 20+. They fail open if Backstage is down.
Tests: `npm test`.
