(() => {
  "use strict";

  const STORAGE_KEYS = {
    PROMPTS: "cps_prompts_v1",
    FAVORITES: "cps_favorites_v1",
    RECENT: "cps_recent_v1",
    ARCHITECT_CTX: "cps_arch_ctx_v1",
    THEME: "cps_theme_v1"
  };

  const ARCHITECT_CONTEXT_PREFIX =
    "Context: Enterprise .NET 8/9 Web API, SQL Server, Angular 18+, AWS Cloud (Clean Architecture, high availability, BFSI security & compliance standards).\n\n";

  const state = {
    allPrompts: [],
    favorites: new Set(),
    recentIds: [],
    includeArchitectContext: false,
    filters: {
      category: "All",
      search: "",
      curatedOnly: true,
      featuredOnly: false,
      architectOnly: false,
      recentOnly: false,
      favoritesOnly: false,
      customOnly: false,
      topic: "All",
      mode: "All"
    },
    activeDetailPrompt: null,
    variableValues: {}
  };

  // DOM References
  const el = {
    categoryTabs: document.getElementById("categoryTabs"),
    countAll: document.getElementById("countAll"),
    countSql: document.getElementById("countSql"),
    countDotnet: document.getElementById("countDotnet"),
    countPostgresql: document.getElementById("countPostgresql"),
    countAngular: document.getElementById("countAngular"),
    countSwe: document.getElementById("countSwe"),
    searchInput: document.getElementById("searchInput"),
    curatedToggle: document.getElementById("curatedToggle"),
    featuredToggle: document.getElementById("featuredToggle"),
    architectToggle: document.getElementById("architectToggle"),
    recentToggle: document.getElementById("recentToggle"),
    recentCountBadge: document.getElementById("recentCountBadge"),
    favoritesToggle: document.getElementById("favoritesToggle"),
    customToggle: document.getElementById("customToggle"),
    favCountBadge: document.getElementById("favCountBadge"),
    tagFilter: document.getElementById("tagFilter"),
    modeFilter: document.getElementById("modeFilter"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    resultsSummary: document.getElementById("resultsSummary"),
    promptsGrid: document.getElementById("promptsGrid"),
    emptyState: document.getElementById("emptyState"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),

    // Header buttons
    newPromptBtn: document.getElementById("newPromptBtn"),
    jsonManagerBtn: document.getElementById("jsonManagerBtn"),
    openSidePanelBtn: document.getElementById("openSidePanelBtn"),
    openFullTabBtn: document.getElementById("openFullTabBtn"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    themeIconSun: document.getElementById("themeIconSun"),

    // Detail Modal
    detailModal: document.getElementById("detailModal"),
    detailBadges: document.getElementById("detailBadges"),
    detailTitle: document.getElementById("detailTitle"),
    detailDescription: document.getElementById("detailDescription"),
    variablesSection: document.getElementById("variablesSection"),
    variablesGrid: document.getElementById("variablesGrid"),
    clearVariablesBtn: document.getElementById("clearVariablesBtn"),
    detailPromptPreview: document.getElementById("detailPromptPreview"),
    includeContextToggle: document.getElementById("includeContextToggle"),
    detailCharCount: document.getElementById("detailCharCount"),
    detailFavBtn: document.getElementById("detailFavBtn"),
    detailEditBtn: document.getElementById("detailEditBtn"),
    detailDeleteBtn: document.getElementById("detailDeleteBtn"),
    detailCopyBtn: document.getElementById("detailCopyBtn"),

    // Editor Modal
    editorModal: document.getElementById("editorModal"),
    editorTitle: document.getElementById("editorTitle"),
    promptForm: document.getElementById("promptForm"),
    editPromptId: document.getElementById("editPromptId"),
    fTitle: document.getElementById("fTitle"),
    fCategory: document.getElementById("fCategory"),
    fMode: document.getElementById("fMode"),
    fDifficulty: document.getElementById("fDifficulty"),
    fSubcategory: document.getElementById("fSubcategory"),
    fTags: document.getElementById("fTags"),
    fDescription: document.getElementById("fDescription"),
    fPrompt: document.getElementById("fPrompt"),
    fCurated: document.getElementById("fCurated"),
    fFeatured: document.getElementById("fFeatured"),

    // JSON Modal
    jsonModal: document.getElementById("jsonModal"),
    exportJsonBtn: document.getElementById("exportJsonBtn"),
    copyJsonBtn: document.getElementById("copyJsonBtn"),
    importJsonInput: document.getElementById("importJsonInput"),
    resetDefaultsBtn: document.getElementById("resetDefaultsBtn"),
    jsonStatsLabel: document.getElementById("jsonStatsLabel"),
    jsonPreviewArea: document.getElementById("jsonPreviewArea"),

    toast: document.getElementById("toast")
  };

  // --- Cross-Browser Extension API (Chrome & Microsoft Edge MV3, with localStorage fallback) ---
  const extApi =
    typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id
      ? chrome
      : typeof browser !== "undefined" && browser.runtime && browser.runtime.id
      ? browser
      : null;
  const isBrowserExt = Boolean(extApi);

  async function storageGet(key) {
    if (isBrowserExt && extApi.storage && extApi.storage.local) {
      return new Promise((resolve) => {
        try {
          extApi.storage.local.get([key], (res) => resolve(res ? res[key] : undefined));
        } catch {
          resolve(undefined);
        }
      });
    }
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : undefined;
    } catch {
      return undefined;
    }
  }

  async function storageSet(key, value) {
    if (isBrowserExt && extApi.storage && extApi.storage.local) {
      return new Promise((resolve) => {
        try {
          extApi.storage.local.set({ [key]: value }, () => resolve());
        } catch {
          resolve();
        }
      });
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  // --- Load Curated JSON Defaults ---
  async function loadCuratedDefaults() {
    const url = isBrowserExt ? extApi.runtime.getURL("data/prompts.json") : "data/prompts.json";
    const resp = await fetch(url);
    if (!resp.ok) throw new Error("Failed to load data/prompts.json");
    const json = await resp.json();
    return Array.isArray(json.prompts) ? json.prompts : [];
  }

  // --- Mode & Theme Setup ---
  function initLayoutMode() {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode") || "tab";
    document.body.classList.add(`mode-${mode}`);

    if (mode === "tab") {
      el.openFullTabBtn.classList.add("hidden");
    }
    if (mode === "sidepanel" || !isBrowserExt || !extApi.sidePanel || typeof extApi.sidePanel.open !== "function") {
      el.openSidePanelBtn.classList.add("hidden");
    }
    if (!isBrowserExt) {
      el.openFullTabBtn.classList.add("hidden");
    }
  }

  async function initTheme() {
    const saved = await storageGet(STORAGE_KEYS.THEME);
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    applyTheme(saved || (prefersDark ? "dark" : "light"));
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
      el.themeIconMoon.classList.add("hidden");
      el.themeIconSun.classList.remove("hidden");
    } else {
      document.documentElement.removeAttribute("data-theme");
      el.themeIconMoon.classList.remove("hidden");
      el.themeIconSun.classList.add("hidden");
    }
  }

  // --- Toast Helper ---
  let toastTimer = null;
  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add("hidden"), 2300);
  }

  // --- Clipboard Helper (Chrome & Edge Safe) ---
  async function copyToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below when document focus or Edge popup permissions restrict Clipboard API
      }
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  // --- Helpers ---
  function getCategoryClass(category) {
    if (category === "SQL") return "badge-sql";
    if (category === "Dotnet Web API") return "badge-dotnet";
    if (category === "PostgreSQL") return "badge-postgresql";
    if (category === "Angular") return "badge-angular";
    if (category === "Software Engineering") return "badge-swe";
    return "badge-mode";
  }

  function getCategoryLabel(category) {
    if (category === "Dotnet Web API") return ".NET Web API";
    if (category === "Software Engineering") return "Software Eng";
    return category;
  }

  function extractPlaceholders(promptText) {
    const regex = /\[([A-Z][A-Z0-9_:\s/-]{1,42})\]/g;
    const found = [];
    const seen = new Set();
    let match;
    while ((match = regex.exec(promptText)) !== null) {
      const token = match[1].trim();
      if (!seen.has(token)) {
        seen.add(token);
        found.push(token);
      }
    }
    return found;
  }

  function applyPlaceholders(promptText, valuesMap) {
    return promptText.replace(/\[([A-Z][A-Z0-9_:\s/-]{1,42})\]/g, (full, inner) => {
      const key = inner.trim();
      const val = valuesMap[key];
      return val && val.trim() ? val.trim() : full;
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // --- Topic Dropdown Population ---
  function updateTopicDropdown() {
    const prev = state.filters.topic;
    const relevant = state.filters.category === "All"
      ? state.allPrompts
      : state.allPrompts.filter((p) => p.category === state.filters.category);

    const topics = new Set();
    relevant.forEach((p) => {
      if (p.subcategory) topics.add(p.subcategory);
    });

    const sorted = Array.from(topics).sort((a, b) => a.localeCompare(b));
    el.tagFilter.innerHTML = `<option value="All">Topic: All</option>` +
      sorted.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("");

    if (sorted.includes(prev)) {
      el.tagFilter.value = prev;
    } else {
      state.filters.topic = "All";
      el.tagFilter.value = "All";
    }
  }

  // --- Counts & Filtering ---
  function updateCounts() {
    const prompts = state.allPrompts;
    el.countAll.textContent = prompts.length;
    el.countSql.textContent = prompts.filter((p) => p.category === "SQL").length;
    el.countDotnet.textContent = prompts.filter((p) => p.category === "Dotnet Web API").length;
    el.countPostgresql.textContent = prompts.filter((p) => p.category === "PostgreSQL").length;
    el.countAngular.textContent = prompts.filter((p) => p.category === "Angular").length;
    el.countSwe.textContent = prompts.filter((p) => p.category === "Software Engineering").length;
    el.favCountBadge.textContent = prompts.filter((p) => state.favorites.has(p.id)).length;
    el.recentCountBadge.textContent = state.recentIds.filter((id) => prompts.some((p) => p.id === id)).length;
  }

  async function recordRecentCopy(promptId) {
    state.recentIds = [promptId, ...state.recentIds.filter((id) => id !== promptId)].slice(0, 12);
    await storageSet(STORAGE_KEYS.RECENT, state.recentIds);
    updateCounts();
  }

  function getFilteredPrompts() {
    const f = state.filters;
    const q = f.search.trim().toLowerCase();

    const filtered = state.allPrompts.filter((p) => {
      if (f.category !== "All" && p.category !== f.category) return false;
      if (f.curatedOnly && !p.curated) return false;
      if (f.featuredOnly && !p.featured) return false;
      if (f.architectOnly && p.difficulty !== "Architect" && p.subcategory !== "Daily .NET Architecture") return false;
      if (f.recentOnly && !state.recentIds.includes(p.id)) return false;
      if (f.favoritesOnly && !state.favorites.has(p.id)) return false;
      if (f.customOnly && !p.isCustom) return false;
      if (f.topic !== "All" && p.subcategory !== f.topic) return false;
      if (f.mode !== "All" && p.copilotMode !== f.mode) return false;

      if (q) {
        const haystack = [
          p.title,
          p.description,
          p.category,
          p.subcategory || "",
          p.copilotMode || "",
          p.difficulty || "",
          ...(p.tags || []),
          p.prompt
        ].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (f.recentOnly) {
      filtered.sort((a, b) => state.recentIds.indexOf(a.id) - state.recentIds.indexOf(b.id));
    }
    return filtered;
  }

  function hasActiveExtraFilters() {
    const f = state.filters;
    return (
      f.category !== "All" ||
      f.search.trim() !== "" ||
      !f.curatedOnly ||
      f.featuredOnly ||
      f.architectOnly ||
      f.recentOnly ||
      f.favoritesOnly ||
      f.customOnly ||
      f.topic !== "All" ||
      f.mode !== "All"
    );
  }

  // --- Render Cards ---
  function render() {
    updateCounts();
    const filtered = getFilteredPrompts();

    el.clearFiltersBtn.classList.toggle("hidden", !hasActiveExtraFilters());
    el.resultsSummary.innerHTML = `Showing <strong>${filtered.length}</strong> of <strong>${state.allPrompts.length}</strong> prompts`;

    if (filtered.length === 0) {
      el.promptsGrid.innerHTML = "";
      el.emptyState.classList.remove("hidden");
      return;
    }

    el.emptyState.classList.add("hidden");
    const fragment = document.createDocumentFragment();

    filtered.forEach((p) => {
      const isFav = state.favorites.has(p.id);
      const card = document.createElement("article");
      card.className = "prompt-card";
      card.dataset.cat = p.category;
      card.dataset.id = p.id;

      const tagsHtml = (p.tags || [])
        .slice(0, 4)
        .map((t) => `<span class="tag-chip" data-tag="${escapeHtml(t)}">#${escapeHtml(t)}</span>`)
        .join("");

      const curatedBadge = p.featured
        ? `<span class="pill-badge badge-curated">★ Top Pick</span>`
        : p.curated
        ? `<span class="pill-badge badge-curated">✦ Curated</span>`
        : "";

      const customBadge = p.isCustom
        ? `<span class="pill-badge badge-custom">Custom</span>`
        : "";

      card.innerHTML = `
        <div class="card-top">
          <div class="card-badges">
            <span class="pill-badge ${getCategoryClass(p.category)}">${escapeHtml(getCategoryLabel(p.category))}</span>
            <span class="pill-badge badge-mode">${escapeHtml(p.copilotMode || "Chat")}</span>
            ${curatedBadge}
            ${customBadge}
          </div>
          <button type="button" class="fav-btn ${isFav ? "is-fav" : ""}" data-action="fav" title="${isFav ? "Remove favorite" : "Add to favorites"}" aria-label="Toggle favorite">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="${isFav ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </button>
        </div>

        <h3 class="card-title" data-action="preview">${escapeHtml(p.title)}</h3>
        <p class="card-desc">${escapeHtml(p.description)}</p>
        <pre class="card-preview" data-action="preview">${escapeHtml(p.prompt)}</pre>

        <div class="card-tags">${tagsHtml}</div>

        <div class="card-footer">
          <button type="button" class="btn btn-ghost btn-preview" data-action="preview">Customize &amp; View</button>
          <button type="button" class="btn btn-copy" data-action="copy">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span>Copy Prompt</span>
          </button>
        </div>
      `;

      fragment.appendChild(card);
    });

    el.promptsGrid.innerHTML = "";
    el.promptsGrid.appendChild(fragment);
  }

  // --- Detail & Placeholder Customizer Modal ---
  function openDetailModal(promptObj) {
    state.activeDetailPrompt = promptObj;
    state.variableValues = {};

    el.detailTitle.textContent = promptObj.title;
    el.detailDescription.textContent = promptObj.description;

    const badges = [
      `<span class="pill-badge ${getCategoryClass(promptObj.category)}">${escapeHtml(getCategoryLabel(promptObj.category))}</span>`,
      `<span class="pill-badge badge-mode">Copilot ${escapeHtml(promptObj.copilotMode || "Chat")}</span>`
    ];
    if (promptObj.subcategory) {
      badges.push(`<span class="pill-badge badge-mode">${escapeHtml(promptObj.subcategory)}</span>`);
    }
    if (promptObj.difficulty) {
      badges.push(`<span class="pill-badge badge-mode">${escapeHtml(promptObj.difficulty)}</span>`);
    }
    if (promptObj.curated) {
      badges.push(`<span class="pill-badge badge-curated">✦ Curated</span>`);
    }
    el.detailBadges.innerHTML = badges.join("");

    // Dynamic placeholders
    const placeholders = extractPlaceholders(promptObj.prompt);
    if (placeholders.length > 0) {
      el.variablesSection.classList.remove("hidden");
      el.variablesGrid.innerHTML = "";
      placeholders.forEach((token) => {
        const wrap = document.createElement("div");
        wrap.className = "var-field";
        const lbl = document.createElement("label");
        lbl.textContent = `[${token}]`;
        const inp = document.createElement("input");
        inp.type = "text";
        inp.placeholder = `Enter ${token.toLowerCase().replace(/_/g, " ")}...`;
        inp.addEventListener("input", () => {
          state.variableValues[token] = inp.value;
          updateDetailPreview();
        });
        wrap.appendChild(lbl);
        wrap.appendChild(inp);
        el.variablesGrid.appendChild(wrap);
      });
    } else {
      el.variablesSection.classList.add("hidden");
      el.variablesGrid.innerHTML = "";
    }

    updateDetailFavButton();
    el.detailEditBtn.classList.remove("hidden");
    el.detailDeleteBtn.classList.toggle("hidden", !promptObj.isCustom);

    updateDetailPreview();
    el.detailModal.classList.remove("hidden");
  }

  function getDetailFormattedPrompt() {
    if (!state.activeDetailPrompt) return "";
    const filled = applyPlaceholders(state.activeDetailPrompt.prompt, state.variableValues);
    return state.includeArchitectContext ? ARCHITECT_CONTEXT_PREFIX + filled : filled;
  }

  function updateDetailPreview() {
    if (!state.activeDetailPrompt) return;
    const text = getDetailFormattedPrompt();
    el.detailPromptPreview.textContent = text;
    el.detailCharCount.textContent = `${text.length} chars`;
  }

  function updateDetailFavButton() {
    if (!state.activeDetailPrompt) return;
    const isFav = state.favorites.has(state.activeDetailPrompt.id);
    el.detailFavBtn.textContent = isFav ? "★ Favorited" : "☆ Favorite";
  }

  // --- Create / Edit Prompt Modal ---
  function openEditorModal(promptObj = null) {
    el.promptForm.reset();
    if (promptObj) {
      el.editorTitle.textContent = "Edit Copilot Prompt";
      el.editPromptId.value = promptObj.id;
      el.fTitle.value = promptObj.title;
      el.fCategory.value = promptObj.category;
      el.fMode.value = promptObj.copilotMode || "Chat";
      el.fDifficulty.value = promptObj.difficulty || "Essential";
      el.fSubcategory.value = promptObj.subcategory || "";
      el.fTags.value = (promptObj.tags || []).join(", ");
      el.fDescription.value = promptObj.description;
      el.fPrompt.value = promptObj.prompt;
      el.fCurated.checked = Boolean(promptObj.curated);
      el.fFeatured.checked = Boolean(promptObj.featured);
    } else {
      el.editorTitle.textContent = "New Copilot Prompt";
      el.editPromptId.value = "";
      if (state.filters.category !== "All") {
        el.fCategory.value = state.filters.category;
      }
      el.fCurated.checked = true;
      el.fFeatured.checked = false;
    }
    el.editorModal.classList.remove("hidden");
    el.fTitle.focus();
  }

  async function handleSavePrompt(e) {
    e.preventDefault();
    const id = el.editPromptId.value.trim();
    const tags = el.fTags.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      id: id || `custom-${Date.now()}`,
      title: el.fTitle.value.trim(),
      category: el.fCategory.value,
      subcategory: el.fSubcategory.value.trim() || "General",
      copilotMode: el.fMode.value,
      difficulty: el.fDifficulty.value,
      curated: el.fCurated.checked,
      featured: el.fFeatured.checked,
      tags,
      description: el.fDescription.value.trim(),
      prompt: el.fPrompt.value.trim(),
      isCustom: true
    };

    const existingIdx = state.allPrompts.findIndex((p) => p.id === payload.id);
    if (existingIdx >= 0) {
      payload.isCustom = state.allPrompts[existingIdx].isCustom ?? true;
      state.allPrompts[existingIdx] = payload;
      showToast("Prompt updated & saved to JSON library");
    } else {
      state.allPrompts.unshift(payload);
      showToast("New prompt saved to JSON library");
    }

    await storageSet(STORAGE_KEYS.PROMPTS, state.allPrompts);
    updateTopicDropdown();
    render();
    closeModal("editorModal");
  }

  // --- JSON Manager ---
  function buildExportPayload() {
    return {
      version: "1.10.0",
      exportedAt: new Date().toISOString(),
      categories: ["SQL", "Dotnet Web API", "PostgreSQL", "Angular", "Software Engineering"],
      prompts: state.allPrompts
    };
  }

  function openJsonModal() {
    const payload = buildExportPayload();
    const formatted = JSON.stringify(payload, null, 2);
    el.jsonPreviewArea.textContent = formatted;
    el.jsonStatsLabel.textContent = `${state.allPrompts.length} prompts • ${(formatted.length / 1024).toFixed(1)} KB`;
    el.jsonModal.classList.remove("hidden");
  }

  function downloadJsonFile() {
    const formatted = JSON.stringify(buildExportPayload(), null, 2);
    const blob = new Blob([formatted], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "copilot-prompts.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Downloaded copilot-prompts.json");
  }

  async function handleImportJson(file) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      const imported = Array.isArray(parsed) ? parsed : parsed.prompts;
      if (!Array.isArray(imported) || imported.length === 0) {
        showToast("Invalid JSON: expected a 'prompts' array");
        return;
      }

      const validCategories = new Set(["SQL", "Dotnet Web API", "PostgreSQL", "Angular", "Software Engineering"]);
      const map = new Map(state.allPrompts.map((p) => [p.id, p]));
      let added = 0;

      imported.forEach((item, idx) => {
        if (!item || !item.title || !item.prompt) return;
        const cat = validCategories.has(item.category) ? item.category : "Dotnet Web API";
        const id = item.id || `imported-${Date.now()}-${idx}`;
        map.set(id, {
          id,
          title: String(item.title),
          category: cat,
          subcategory: item.subcategory || "General",
          copilotMode: item.copilotMode || "Chat",
          difficulty: item.difficulty || "Essential",
          curated: item.curated !== undefined ? Boolean(item.curated) : true,
          featured: Boolean(item.featured),
          tags: Array.isArray(item.tags) ? item.tags : [],
          description: item.description || "Imported GitHub Copilot prompt",
          prompt: String(item.prompt),
          isCustom: item.isCustom !== undefined ? Boolean(item.isCustom) : true
        });
        added++;
      });

      state.allPrompts = Array.from(map.values());
      await storageSet(STORAGE_KEYS.PROMPTS, state.allPrompts);
      updateTopicDropdown();
      render();
      openJsonModal();
      showToast(`Imported ${added} prompts successfully`);
    } catch {
      showToast("Failed to parse JSON file");
    }
  }

  async function resetToDefaults() {
    if (!confirm("Reset library back to all curated default prompts? Custom prompts will be removed.")) {
      return;
    }
    const defaults = await loadCuratedDefaults();
    state.allPrompts = defaults;
    await storageSet(STORAGE_KEYS.PROMPTS, state.allPrompts);
    updateTopicDropdown();
    render();
    openJsonModal();
    showToast(`Restored ${defaults.length} curated default prompts`);
  }

  // --- Modal Helpers ---
  function closeModal(id) {
    const node = document.getElementById(id);
    if (node) node.classList.add("hidden");
  }

  function closeAllModals() {
    closeModal("detailModal");
    closeModal("editorModal");
    closeModal("jsonModal");
  }

  // --- Toggle Favorite ---
  async function toggleFavorite(promptId) {
    if (state.favorites.has(promptId)) {
      state.favorites.delete(promptId);
      showToast("Removed from favorites");
    } else {
      state.favorites.add(promptId);
      showToast("Added to favorites");
    }
    await storageSet(STORAGE_KEYS.FAVORITES, Array.from(state.favorites));
    render();
    if (state.activeDetailPrompt && state.activeDetailPrompt.id === promptId) {
      updateDetailFavButton();
    }
  }

  // --- Reset Filters ---
  function resetFilters() {
    state.filters = {
      category: "All",
      search: "",
      curatedOnly: true,
      featuredOnly: false,
      architectOnly: false,
      recentOnly: false,
      favoritesOnly: false,
      customOnly: false,
      topic: "All",
      mode: "All"
    };
    el.searchInput.value = "";
    el.modeFilter.value = "All";
    el.curatedToggle.classList.add("active");
    el.featuredToggle.classList.remove("active");
    el.architectToggle.classList.remove("active");
    el.recentToggle.classList.remove("active");
    el.favoritesToggle.classList.remove("active");
    el.customToggle.classList.remove("active");

    el.categoryTabs.querySelectorAll(".tab").forEach((t) => {
      const isAll = t.dataset.category === "All";
      t.classList.toggle("active", isAll);
      t.setAttribute("aria-selected", String(isAll));
    });

    updateTopicDropdown();
    render();
  }

  // --- Event Listeners ---
  function bindEvents() {
    // Category tabs
    el.categoryTabs.addEventListener("click", (e) => {
      const tab = e.target.closest(".tab");
      if (!tab) return;
      el.categoryTabs.querySelectorAll(".tab").forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      state.filters.category = tab.dataset.category;
      updateTopicDropdown();
      render();
    });

    // Search
    el.searchInput.addEventListener("input", () => {
      state.filters.search = el.searchInput.value;
      render();
    });

    // Chips
    el.curatedToggle.addEventListener("click", () => {
      state.filters.curatedOnly = !state.filters.curatedOnly;
      el.curatedToggle.classList.toggle("active", state.filters.curatedOnly);
      render();
    });

    el.featuredToggle.addEventListener("click", () => {
      state.filters.featuredOnly = !state.filters.featuredOnly;
      el.featuredToggle.classList.toggle("active", state.filters.featuredOnly);
      render();
    });

    el.architectToggle.addEventListener("click", () => {
      state.filters.architectOnly = !state.filters.architectOnly;
      el.architectToggle.classList.toggle("active", state.filters.architectOnly);
      render();
    });

    el.recentToggle.addEventListener("click", () => {
      state.filters.recentOnly = !state.filters.recentOnly;
      el.recentToggle.classList.toggle("active", state.filters.recentOnly);
      if (state.filters.recentOnly && state.filters.curatedOnly) {
        state.filters.curatedOnly = false;
        el.curatedToggle.classList.remove("active");
      }
      render();
    });

    el.includeContextToggle.addEventListener("change", async () => {
      state.includeArchitectContext = el.includeContextToggle.checked;
      await storageSet(STORAGE_KEYS.ARCHITECT_CTX, state.includeArchitectContext);
      updateDetailPreview();
    });

    el.favoritesToggle.addEventListener("click", () => {
      state.filters.favoritesOnly = !state.filters.favoritesOnly;
      el.favoritesToggle.classList.toggle("active", state.filters.favoritesOnly);
      render();
    });

    el.customToggle.addEventListener("click", () => {
      state.filters.customOnly = !state.filters.customOnly;
      el.customToggle.classList.toggle("active", state.filters.customOnly);
      if (state.filters.customOnly && state.filters.curatedOnly) {
        // Show all custom prompts even if not marked curated
        state.filters.curatedOnly = false;
        el.curatedToggle.classList.remove("active");
      }
      render();
    });

    // Selects
    el.tagFilter.addEventListener("change", () => {
      state.filters.topic = el.tagFilter.value;
      render();
    });

    el.modeFilter.addEventListener("change", () => {
      state.filters.mode = el.modeFilter.value;
      render();
    });

    el.clearFiltersBtn.addEventListener("click", resetFilters);
    el.emptyResetBtn.addEventListener("click", resetFilters);

    // Card delegation
    el.promptsGrid.addEventListener("click", async (e) => {
      const tagChip = e.target.closest(".tag-chip");
      if (tagChip) {
        el.searchInput.value = tagChip.dataset.tag;
        state.filters.search = tagChip.dataset.tag;
        render();
        return;
      }

      const card = e.target.closest(".prompt-card");
      if (!card) return;
      const promptObj = state.allPrompts.find((p) => p.id === card.dataset.id);
      if (!promptObj) return;

      const actionEl = e.target.closest("[data-action]");
      if (!actionEl) return;
      const action = actionEl.dataset.action;

      if (action === "copy") {
        const textToCopy = state.includeArchitectContext
          ? ARCHITECT_CONTEXT_PREFIX + promptObj.prompt
          : promptObj.prompt;
        await copyToClipboard(textToCopy);
        await recordRecentCopy(promptObj.id);
        const span = actionEl.querySelector("span");
        actionEl.classList.add("copied");
        if (span) span.textContent = "Copied!";
        showToast(`Copied "${promptObj.title}"`);
        setTimeout(() => {
          actionEl.classList.remove("copied");
          if (span) span.textContent = "Copy Prompt";
        }, 1600);
      } else if (action === "fav") {
        await toggleFavorite(promptObj.id);
      } else if (action === "preview") {
        openDetailModal(promptObj);
      }
    });

    // Detail modal actions
    el.detailCopyBtn.addEventListener("click", async () => {
      if (!state.activeDetailPrompt) return;
      const text = getDetailFormattedPrompt();
      await copyToClipboard(text);
      await recordRecentCopy(state.activeDetailPrompt.id);
      showToast("Copied prompt to clipboard — ready to paste in GitHub Copilot!");
    });

    el.clearVariablesBtn.addEventListener("click", () => {
      state.variableValues = {};
      el.variablesGrid.querySelectorAll("input").forEach((inp) => (inp.value = ""));
      updateDetailPreview();
    });

    el.detailFavBtn.addEventListener("click", async () => {
      if (state.activeDetailPrompt) {
        await toggleFavorite(state.activeDetailPrompt.id);
      }
    });

    el.detailEditBtn.addEventListener("click", () => {
      const target = state.activeDetailPrompt;
      closeModal("detailModal");
      if (target) openEditorModal(target);
    });

    el.detailDeleteBtn.addEventListener("click", async () => {
      if (!state.activeDetailPrompt) return;
      if (!confirm(`Delete "${state.activeDetailPrompt.title}"?`)) return;
      state.allPrompts = state.allPrompts.filter((p) => p.id !== state.activeDetailPrompt.id);
      state.favorites.delete(state.activeDetailPrompt.id);
      await storageSet(STORAGE_KEYS.PROMPTS, state.allPrompts);
      await storageSet(STORAGE_KEYS.FAVORITES, Array.from(state.favorites));
      closeModal("detailModal");
      updateTopicDropdown();
      render();
      showToast("Prompt deleted");
    });

    // Header actions
    el.newPromptBtn.addEventListener("click", () => openEditorModal(null));
    el.jsonManagerBtn.addEventListener("click", openJsonModal);

    el.openFullTabBtn.addEventListener("click", () => {
      if (isBrowserExt && extApi.tabs) {
        extApi.tabs.create({ url: extApi.runtime.getURL("dashboard.html?mode=tab") });
      }
    });

    el.openSidePanelBtn.addEventListener("click", async () => {
      if (isBrowserExt && extApi.sidePanel && typeof extApi.sidePanel.open === "function" && extApi.windows) {
        try {
          const win = await extApi.windows.getCurrent();
          await extApi.sidePanel.open({ windowId: win.id });
          window.close();
        } catch {
          showToast("Open Side Panel from your browser's toolbar or sidebar");
        }
      }
    });

    el.themeToggleBtn.addEventListener("click", async () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      applyTheme(next);
      await storageSet(STORAGE_KEYS.THEME, next);
    });

    // Form submit
    el.promptForm.addEventListener("submit", handleSavePrompt);

    // JSON modal actions
    el.exportJsonBtn.addEventListener("click", downloadJsonFile);
    el.copyJsonBtn.addEventListener("click", async () => {
      await copyToClipboard(JSON.stringify(buildExportPayload(), null, 2));
      showToast("Full JSON copied to clipboard");
    });
    el.importJsonInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) handleImportJson(file);
      e.target.value = "";
    });
    el.resetDefaultsBtn.addEventListener("click", resetToDefaults);

    // Modal close buttons & backdrop clicks
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.close));
    });
    [el.detailModal, el.editorModal, el.jsonModal].forEach((backdrop) => {
      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) backdrop.classList.add("hidden");
      });
    });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeAllModals();
      } else if (
        e.key === "/" &&
        document.activeElement.tagName !== "INPUT" &&
        document.activeElement.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        el.searchInput.focus();
      }
    });
  }

  // --- Bootstrap ---
  async function init() {
    initLayoutMode();
    await initTheme();

    const savedFavs = await storageGet(STORAGE_KEYS.FAVORITES);
    if (Array.isArray(savedFavs)) {
      state.favorites = new Set(savedFavs);
    }

    const savedRecent = await storageGet(STORAGE_KEYS.RECENT);
    if (Array.isArray(savedRecent)) {
      state.recentIds = savedRecent;
    }

    const savedArchCtx = await storageGet(STORAGE_KEYS.ARCHITECT_CTX);
    state.includeArchitectContext = Boolean(savedArchCtx);
    el.includeContextToggle.checked = state.includeArchitectContext;

    const savedPrompts = await storageGet(STORAGE_KEYS.PROMPTS);
    try {
      const defaults = await loadCuratedDefaults();
      if (Array.isArray(savedPrompts) && savedPrompts.length > 0) {
        const existingIds = new Set(savedPrompts.map((p) => p.id));
        const newlyAdded = defaults.filter((d) => !existingIds.has(d.id));
        if (newlyAdded.length > 0) {
          state.allPrompts = [...savedPrompts, ...newlyAdded];
          await storageSet(STORAGE_KEYS.PROMPTS, state.allPrompts);
        } else {
          state.allPrompts = savedPrompts;
        }
      } else {
        state.allPrompts = defaults;
        await storageSet(STORAGE_KEYS.PROMPTS, state.allPrompts);
      }
    } catch (err) {
      if (Array.isArray(savedPrompts) && savedPrompts.length > 0) {
        state.allPrompts = savedPrompts;
      } else {
        el.resultsSummary.textContent = "Unable to load data/prompts.json";
        console.error(err);
      }
    }

    bindEvents();
    updateTopicDropdown();
    render();
  }

  init();
})();
