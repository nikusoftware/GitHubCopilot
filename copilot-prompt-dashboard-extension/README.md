# GitHub Copilot Prompt Studio (Chrome & Microsoft Edge Extension)

An elegant Manifest V3 browser extension for **Google Chrome** and **Microsoft Edge** featuring **990 curated GitHub Copilot prompts** stored in structured JSON (`data/prompts.json`):

- **SQL (135 prompts):** 10 core + 50 Stored Procedures + 50 Create Tables + 10 Validation + 15 Inline Chat (`Ctrl+I`)
- **.NET Web API & Architecture (200+ prompts):** Core APIs, EF Core/Dapper/PostgreSQL integration, validation, testing, architecture and daily enterprise review prompts
- **PostgreSQL (10+ prompts):** Schema design, indexing, execution plans, migrations, partitioning, JSONB, RLS, observability and PostgreSQL-specific operations
- **Angular (245 prompts):** Core Angular, RxJS, CRUD, API JSON mapping, PostgreSQL/.NET integration, security, testing, accessibility and 100 dedicated JSON-driven CRUD operation prompts
- **Software Engineering (400 prompts):** Imported from `300 ChatGPT Prompts For Software Engineers.xlsx` across all 10 sheets (Frameworks & Libraries, Dev Methodologies + 100 bonus Agile/Lean/DevOps/XP/Hybrid/Future Trends, Troubleshooting, Security, Design Patterns & Architecture, Version Control & Git, Code Reviews, Testing & QA, Cloud & DevOps, Open Source)

## Install in Microsoft Edge
1. Open Microsoft Edge and go to `edge://extensions/`
2. Turn on **Developer mode** (toggle in the left sidebar).
3. Click **Load unpacked**.
4. Select this folder:  
   `C:\Users\Niku University\copilot-prompt-dashboard-extension`
5. Click the **Extensions** puzzle icon in Edge's toolbar and click the **Eye (Show in toolbar)** icon to pin **GitHub Copilot Prompt Studio**.
6. Press **`Alt+Shift+P`** anytime to open it, or click the **Side Panel** icon inside the dashboard to dock it in Edge's side panel alongside your tabs.

## Install in Google Chrome
1. Open Google Chrome and go to `chrome://extensions/`
2. Turn on **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select:  
   `C:\Users\Niku University\copilot-prompt-dashboard-extension`
4. Pin **GitHub Copilot Prompt Studio** to your toolbar or press **`Alt+Shift+P`**.

## Key Features
- **Popup, Side Panel & Full-Tab modes** (supported in both Chrome and Microsoft Edge)
- **Smart Filters:** Category tabs, Curated / Top Picks / Favorites / My Custom chips, Topic dropdown, Copilot Mode filter, and instant `/` keyboard search
- **One-Click Copy & Quick-Fill Placeholders:** Auto-detects `[TABLE_NAME]`, `[PASTE_API_JSON]`, `[ENTITY_NAME]`, etc.
- **JSON Sync & Backup:** View, Copy, Export (`copilot-prompts.json`), Import, and auto-merge curated updates without losing favorites or custom prompts
