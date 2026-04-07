# /research — Parallel Online Research Orchestrator

## Description
Deep-dive online research on specific topics, links, or concepts. Spawns parallel agents to investigate from multiple angles, then synthesizes findings into docs/ and vault/.

## Trigger
Use when the user runs `/research` with arguments (topics, URLs, concepts, questions).

---

## Steps

### Step 1: Parse Input & Plan Research
Classify items (URLs, concepts, questions, competitor names). Determine topic name (kebab-case). Read existing context to avoid duplication.

### Step 2: Spawn 2-4 Parallel Research Agents

| User Input | Agents to Spawn |
|---|---|
| Only URLs/links | A (Direct) + D (Link Deep-Dive) |
| A technology/library | A (Direct) + B (Alternatives) + C (Patterns) |
| A concept/approach | A (Direct) + B (Alternatives) |
| A question | A (Direct) + C (Patterns) |
| Mixed | A (Direct) + B or C + D |

**Agent A: Direct Investigation** (always)
Research the topic directly. Find official docs, tutorials, best practices.
→ docs/research/[TOPIC]/findings.md

**Agent B: Alternatives & Comparisons**
Find alternative approaches/tools. Compare pros/cons.
→ docs/research/[TOPIC]/alternatives.md

**Agent C: Implementation Patterns**
Find real-world implementation examples, code patterns, gotchas.
→ docs/research/[TOPIC]/patterns.md

**Agent D: Link Deep-Dive**
For each URL provided, extract key information, summarize content.
→ docs/research/[TOPIC]/sources.md

### Step 3: Synthesize into docs/research/[TOPIC]/summary.md

```markdown
# [TOPIC] Research Summary

## Key Takeaways
- [3-5 bullet points]

## Recommendation
[Clear recommendation with rationale]

## Detailed Findings
[Summary of Agent A findings]

## Alternatives Considered
[Summary of Agent B findings, if applicable]

## Implementation Patterns
[Summary of Agent C findings, if applicable]

## Impact on Project
- [How this affects berenstats]

## Action Items
- [ ] [Concrete next steps]

## Sources
- [List of sources with links]
```

### Step 4: Update CHANGELOG.md
Append dated entry describing what was researched.

### Step 5: Update Vault
Create `vault/research/[TOPIC].md` with compressed summary.
Update `vault/_index.md` Recent Research section.
Update any related vault notes affected by findings.

### Step 6: Report to User
Output: Summary of findings, recommendation, action items, files created.

## Agent Configuration
- subagent_type: "general-purpose"
- WebSearch + WebFetch as primary tools
- Run all agents in parallel
- Synthesize sequentially after completion
