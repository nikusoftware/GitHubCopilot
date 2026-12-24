# GitHub Copilot Features

GitHub Copilot is an AI coding assistant that works in your editor, on GitHub and in the terminal.

> Checked in December 2026. Features vary by plan, editor and organization policy, and some are in preview. See the [official docs](https://docs.github.com/en/copilot).

## 1. Writing code

| Feature | What it does | Example use |
|---|---|---|
| Inline completions | Suggests lines or whole functions as you type | Finish boilerplate |
| Next edit suggestions | Predicts your next change, in supported editors | Update related lines after a rename |
| Inline chat | Edits code from a prompt inside the file | "Add error handling here" |

## 2. Chat and agents

| Feature | What it does | Example use |
|---|---|---|
| Copilot Chat | Answers questions and explains code | "What does this function do?" |
| Plan | Outlines an approach before any edits | Scope a new module |
| Agent mode | Edits files, runs commands and fixes errors | Build an endpoint with tests |
| Subagents | Handle parts of a task in separate context | Research while implementing |
| Cloud agent | Works on GitHub and can open a pull request | Assign it an issue |
| Copilot CLI | Agent in your terminal | Explain commits, fix a build |
| Copilot app | Desktop app for managing agent sessions | Run several tasks |

## 3. Review and collaboration

| Feature | What it does |
|---|---|
| Code review | Comments on changes and suggests fixes |
| Pull request summaries | Drafts a description of the changes |
| Chat on GitHub.com | Answers questions about repositories, issues and pull requests |

## 4. Customization

| Feature | What it does | Location |
|---|---|---|
| Custom instructions | Applies your project rules automatically | `.github/copilot-instructions.md` |
| Prompt files | Saves reusable prompts | `.github/prompts/*.prompt.md` |
| Custom agents | Defines specialist roles and their tools | `.github/agents/*.md` |
| Agent skills | Loads task know-how when relevant | `.github/skills/<name>/SKILL.md` |
| Hooks | Runs commands at set points in an agent session | `.github/hooks/*.json` |
| MCP | Connects external tools and data | `.vscode/mcp.json` (VS Code) |

## 5. Administration (Business and Enterprise)

- Organization-wide policy management
- Organization custom instructions
- Content exclusion for sensitive files
- Audit logs

## 6. Where it works

VS Code, Visual Studio, JetBrains IDEs, Eclipse, Xcode, GitHub.com, GitHub Mobile and the command line. Not every feature is available everywhere.

## 7. Plans

| Plan | Price per month (USD) |
|---|---|
| Free | $0 (limited, 2,000 completions) |
| Student | $0 for verified students |
| Pro | $10 |
| Pro+ | $39 |
| Max | $100 |
| Business | $19 per seat |
| Enterprise | $39 per seat |

Chat and agent work use AI credits. Inline completions are unlimited on paid plans.

## Quick start

1. Check your plan in your GitHub settings.
2. Install VS Code and sign in to GitHub.
3. Open a project and start typing, or open Chat.

## Good practice

- Give clear goals and relevant context.
- Review and test everything Copilot produces.
- Never put passwords or secrets in prompts.
