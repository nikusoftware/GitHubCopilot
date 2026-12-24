# GitHubCopilot
Git Hub Copilot Training - Aishwariya Niku -+ 91 9768264140
# GitHub Copilot: Complete Training
 
A hands-on course that takes developers from first suggestion to agent-driven workflows.
 
> Plans, features and IDE support change often. Facts here were checked in December 2026. Confirm them in the [GitHub Copilot docs](https://docs.github.com/en/copilot) before each session.
 
## Contents
 
1. [Course overview](#course-overview)
2. [Setup](#module-0-setup)
3. [Code completions](#module-1-code-completions)
4. [Prompting](#module-2-prompting)
5. [Copilot Chat](#module-3-copilot-chat)
6. [Agent mode](#module-4-agent-mode)
7. [Customization](#module-5-customization)
8. [MCP](#module-6-model-context-protocol-mcp)
9. [Copilot CLI](#module-7-copilot-cli)
10. [Cloud agent and code review](#module-8-cloud-agent-and-code-review)
11. [Testing, debugging, refactoring](#module-9-testing-debugging-and-refactoring)
12. [Security and responsible use](#module-10-security-and-responsible-use)
13. [Plans and AI credits](#module-11-plans-and-ai-credits)
14. [Capstone and assessment](#capstone-project)
 
## Course overview
 
| Item | Detail |
|---|---|
| Audience | Developers, testers, DevOps engineers, tech leads |
| Prerequisites | Basic programming, Git basics, a GitHub account |
| Duration | About 2 days (12 to 14 hours) |
| Editor used | Visual Studio Code |
| Format | Short explanation, demo, then lab |
 
**By the end, you will be able to:**
 
- Use completions, chat and agents, and choose the right one for a task
- Write prompts that give accurate results
- Customize Copilot for a team's standards
- Review AI-generated code critically
- Manage usage and cost
 
---
 
## Module 0: Setup
 
1. Sign in to GitHub and check your Copilot plan (Settings > Copilot).
2. Install the latest VS Code.
3. Sign in to GitHub from VS Code and enable Copilot.
4. Confirm that the Copilot icon appears and the Chat view opens.
 
Copilot also works in Visual Studio, JetBrains IDEs, Eclipse, Xcode, GitHub.com and the terminal. Feature support differs between them.
 
**Lab 0:** Create a folder `copilot-labs`, run `git init`, open it in VS Code and ask Chat: *"What can you help me with in this workspace?"*
 
---
 
## Module 1: Code completions
 
Copilot suggests grey "ghost text" as you type.
 
| Action | Windows / Linux | macOS |
|---|---|---|
| Accept | `Tab` | `Tab` |
| Dismiss | `Esc` | `Esc` |
| Next / previous suggestion | `Alt+]` / `Alt+[` | `Option+]` / `Option+[` |
| Accept next word | `Ctrl+Right` | `Cmd+Right` |
| Inline chat | `Ctrl+I` | `Cmd+I` |
| Open Chat view | `Ctrl+Alt+I` | `Ctrl+Cmd+I` |
 
**Lab 1:** In `utils.py`, type each comment and review the suggestion before accepting it.
 
```python
# Return True if the string is a palindrome, ignoring case and punctuation
 
# Parse a date in DD-MM-YYYY format and return the day of the week
 
# Group a list of order dictionaries by customer_id and total the amounts
```
 
---
 
## Module 2: Prompting
 
Good prompts state the **goal**, **context**, **constraints** and **expected output**.
 
| Weak | Better |
|---|---|
| "Write a login function" | "Write a Python login function using bcrypt. Lock the account after 5 failed attempts. Raise `AuthError` on failure. Add type hints." |
| "Fix this" | "This raises `KeyError` when `email` is missing. Return a 400 response instead, without changing the function signature." |
| "Add tests" | "Add pytest tests for `apply_discount`: zero, negative, over 100% and normal values." |
 
**Tips**
 
- Keep relevant files open or attach them as context.
- Use descriptive names and type hints.
- Give one example of input and output.
- Split large tasks into small steps.
- Start a new chat when the topic changes.
 
**Lab 2:** Write a weak prompt for an email validator, then a strong one. Compare the two results.
 
---
 
## Module 3: Copilot Chat
 
Use Chat to explain, explore and make focused changes.
 
| Command | Purpose |
|---|---|
| `/explain` | Explain selected code |
| `/fix` | Propose a fix |
| `/tests` | Generate tests |
| `/doc` | Add documentation |
| `/clear` | Start a fresh conversation |
 
Add context with `#file`, `#selection` or `#codebase`. Type `#` or `/` in the chat box to see what your version supports.
 
**Lab 3:** Clone an unfamiliar repository. Ask Copilot to describe its structure, trace one request from entry point to output, and list three risks. Verify each answer in the code.
 
---
 
## Module 4: Agent mode
 
An agent plans a task, edits several files, runs commands and iterates on errors.
 
| Use | When |
|---|---|
| Completions | You know what to write |
| Chat | You need an explanation or a small change |
| Plan | You want to review the approach first |
| Agent | The task spans files and has a clear "done" condition |
 
**Safe working habits**
 
- Commit before starting.
- Ask for a plan first on larger tasks.
- Read terminal commands before approving them.
- Review the diff, then run the tests.
 
**Lab 4:** Prompt the agent:
 
```text
Build a REST API for a to-do list using FastAPI and SQLite.
Include create, list, update and delete. Validate input.
Add pytest tests and run them until they pass. Show me the plan first.
```
 
---
 
## Module 5: Customization
 
| Type | Location | When it applies |
|---|---|---|
| Repository instructions | `.github/copilot-instructions.md` | Automatically |
| Path-specific instructions | `.github/instructions/*.instructions.md` | Matching files |
| Agent instructions | `AGENTS.md` | Agent work |
| Prompt files | `.github/prompts/*.prompt.md` | When you invoke them |
| Custom agents | `.github/agents/*.agent.md` | When you select them |
| Agent skills | `.github/skills/<name>/SKILL.md` | When relevant to the task |
| Hooks | `.github/hooks/*.json` | At agent lifecycle events |
 
### Repository instructions
 
```markdown
# Project rules
- Python 3.12 with FastAPI.
- Use type hints on all public functions.
- Write tests with pytest.
- Never log passwords, tokens or personal data.
```
 
### Path-specific instructions
 
```markdown
---
applyTo: "tests/**/*.py"
---
Use pytest fixtures. Name tests test_<behavior>_<condition>.
```
 
### Prompt file: `.github/prompts/unit-test.prompt.md`
 
```markdown
---
description: Generate unit tests for the selected code
agent: agent
---
Write pytest tests for ${selection}. Cover normal, boundary and error cases.
Run them and report any failures.
```
 
Run it in Chat with `/unit-test`.
 
### Custom agent: `.github/agents/security-reviewer.agent.md`
 
```markdown
---
name: security-reviewer
description: Reviews code for security problems without editing it
tools: ["read", "search"]
---
Look for injection, broken access control, exposed secrets and unsafe
dependencies. Report file, line, severity and a suggested fix.
```
 
### Skill: `.github/skills/release-notes/SKILL.md`
 
```markdown
---
name: release-notes
description: Use when asked to write release notes from Git history
---
1. List commits since the last tag.
2. Group them into Features, Fixes and Breaking changes.
3. Write one plain-language line per change.
```
 
**Lab 5:** Add all five files above to your to-do API. Ask for the same feature before and after, and compare.
 
---
 
## Module 6: Model Context Protocol (MCP)
 
MCP connects Copilot to external tools and data such as GitHub, databases and browsers.
 
Example `.vscode/mcp.json`:
 
```json
{
  "servers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/"
    }
  }
}
```
 
**Rules:** Use only trusted servers, grant the least access needed, and never commit tokens. Organizations may restrict MCP by policy.
 
**Lab 6:** Start the GitHub server, then ask the agent to list open issues in your repository and summarize them.
 
---
 
## Module 7: Copilot CLI
 
Copilot CLI is an agent that works in your terminal.
 
```bash
npm install -g @github/copilot   # needs a recent Node.js
copilot                          # start a session
/login                           # sign in, inside the session
```
 
**Lab 7:** In your project, ask it to explain the last five commits, find untested functions and draft a commit message.
 
---
 
## Module 8: Cloud agent and code review
 
**Cloud agent:** Assign a GitHub issue to Copilot. It works on GitHub's infrastructure and opens a pull request for you to review.
 
A good issue includes the problem, acceptance criteria, files likely involved and how to test.
 
**Code review:** Request Copilot as a reviewer on a pull request. Treat its comments as input. It does not replace human approval.
 
**Lab 8:** Open an issue ("Add due dates to to-do items"), assign it to Copilot, review the pull request, request one change, then merge. This needs a paid plan.
 
---
 
## Module 9: Testing, debugging and refactoring
 
**Lab 9:** Ask Copilot to find the bugs in this code, write failing tests first, then fix it.
 
```python
def average(numbers, cache=[]):
    total = 0
    for i in range(1, len(numbers)):
        total += numbers[i]
    cache.append(total)
    return total / len(numbers)
```
 
<details>
<summary>Trainer answer key</summary>
 
- The loop skips the first element.
- An empty list causes division by zero.
- The mutable default `cache` persists between calls and serves no purpose.
 
</details>
 
---
 
## Module 10: Security and responsible use
 
- You are accountable for any code you accept.
- Check for injection, weak authentication and hard-coded secrets.
- Verify that suggested packages exist, are maintained and have acceptable licences.
- Do not paste secrets or customer data into prompts.
- Run tests, linters, code scanning and secret scanning.
- Follow your organization's AI policy.
 
Business and Enterprise plans add policy management, audit logs and content exclusion. Check which Copilot features honor your exclusions before relying on them.
 
**Lab 10:** Ask Copilot for a database search function. Test it for SQL injection and fix it with parameterized queries.
 
---
 
## Module 11: Plans and AI credits
 
| Plan | Price (USD per month) | AI credits per month |
|---|---|---|
| Free | $0 | Limited, with 2,000 completions |
| Student | $0 (verified students) | Limited |
| Pro | $10 | 1,500 |
| Pro+ | $39 | 7,000 |
| Max | $100 | 20,000 |
| Business | $19 per seat | 1,900 per user, pooled |
| Enterprise | $39 per seat | 3,900 per user, pooled |
 
Inline completions are unlimited on paid plans. Individual credit totals include a "flex" portion. See [current plans](https://docs.github.com/en/copilot/get-started/plans).
 
**To save credits:** use a lighter model for simple tasks, attach only relevant context, start new chats often and give agents a clear stopping point.
 
---
 
## Capstone project
 
Build an **expense tracker** (API plus simple web page).
 
**Requirements**
 
- Repository instructions, one prompt file and one custom agent
- Add, edit, delete and monthly summary of expenses
- Input validation and at least 80% test coverage
- A pull request reviewed by Copilot and by a peer
- A short note: what Copilot got right, what it got wrong, and how you checked
 
| Criterion | Weight |
|---|---|
| Working features | 30% |
| Tests | 20% |
| Security | 20% |
| Use of Copilot customization | 15% |
| Review and reflection | 15% |
 
## Knowledge check
 
1. Where do repository-wide instructions live?
2. How does a prompt file differ from an instructions file?
3. When would you choose agent mode over Chat?
4. What should you do before approving a terminal command?
5. Name two risks of accepting code without review.
 
<details>
<summary>Answers</summary>
 
1. `.github/copilot-instructions.md`
2. You invoke a prompt file; instructions apply automatically.
3. For multi-file tasks with a clear completion condition.
4. Read it and understand its effect.
5. Any two: security flaws, wrong logic, invented APIs, licence problems.
 
</details>
 
## Troubleshooting
 
| Problem | Try |
|---|---|
| No suggestions | Check sign-in, plan, and whether Copilot is disabled for that language |
| Chat unavailable | Update VS Code and reload the window |
| Irrelevant answers | Attach the right files and start a new chat |
| Network errors | Check proxy and firewall settings |
| Feature missing | Check your plan, IDE support and organization policy |
 
## Resources
 
- [GitHub Copilot documentation](https://docs.github.com/en/copilot)
- [Customization cheat sheet](https://docs.github.com/en/copilot/reference/customization-cheat-sheet)
- [Plans](https://docs.github.com/en/copilot/get-started/plans)
- [Awesome Copilot examples](https://github.com/github/awesome-copilot)
 
