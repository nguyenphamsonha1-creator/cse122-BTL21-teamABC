import { fetchTopics, createTopic } from "../lib/data/topics.js";
import { fetchLanguages, createLanguage } from "../lib/data/languages.js";
import { safeCreateIcons, escapeHtml } from "../lib/ui.js";
import { bindRoleAndLogoutEvents, requireRole } from "../lib/auth.js";
import { renderNavbar } from "../components/navbar.js";
import { initLayout } from "../components/layout.js";
import { showToast } from "../components/toast.js";
import {
  formatApiError,
  renderEmptyState,
  renderErrorState,
  renderLoadingState,
} from "../components/async-state.js";

let topicsCache = [];
let languagesCache = [];

function renderTopicsList() {
  const stateEl = document.getElementById("topics-state");
  const listEl = document.getElementById("list-topics");
  if (!listEl || !stateEl) return;

  if (!topicsCache.length) {
    listEl.innerHTML = "";
    stateEl.innerHTML = renderEmptyState({
      title: "Chưa có chủ đề nào",
      message: "Thêm chủ đề đầu tiên bằng biểu mẫu phía trên.",
      compact: true,
    });
    return;
  }

  stateEl.innerHTML = "";
  listEl.innerHTML = topicsCache
    .map((item) => {
      const desc = item.description ? ` title="${escapeHtml(item.description)}"` : "";
      return `<li class="cs-bg-gray-100 rounded-pill px-4 py-1 text-sm"${desc}>${escapeHtml(item.name)}</li>`;
    })
    .join("");
}

function renderLanguagesList() {
  const stateEl = document.getElementById("languages-state");
  const listEl = document.getElementById("list-languages");
  if (!listEl || !stateEl) return;

  if (!languagesCache.length) {
    listEl.innerHTML = "";
    stateEl.innerHTML = renderEmptyState({
      title: "Chưa có ngôn ngữ nào",
      message: "Thêm ngôn ngữ đầu tiên bằng biểu mẫu phía trên.",
      compact: true,
    });
    return;
  }

  stateEl.innerHTML = "";
  listEl.innerHTML = languagesCache
    .map((item) => {
      const meta = [item.version, item.fileExtension ? `.${item.fileExtension}` : ""]
        .filter(Boolean)
        .join(" · ");
      return `<li class="cs-bg-gray-100 rounded-pill px-4 py-1 text-sm">${escapeHtml(item.name)}${meta ? ` <span class="fg-4 text-xs">(${escapeHtml(meta)})</span>` : ""}</li>`;
    })
    .join("");
}

async function loadTopics() {
  const stateEl = document.getElementById("topics-state");
  const listEl = document.getElementById("list-topics");
  if (!stateEl || !listEl) return;

  listEl.innerHTML = "";
  stateEl.innerHTML = renderLoadingState({
    message: "Đang tải danh sách chủ đề...",
    compact: true,
  });

  try {
    topicsCache = await fetchTopics();
    renderTopicsList();
  } catch (error) {
    topicsCache = [];
    stateEl.innerHTML = renderErrorState({
      title: "Không thể tải chủ đề",
      message: formatApiError(error),
      retryAttr: 'data-retry="topics"',
      compact: true,
    });
    stateEl
      .querySelector('[data-retry="topics"]')
      ?.addEventListener("click", () => {
        loadTopics();
      });
  }
}

async function loadLanguages() {
  const stateEl = document.getElementById("languages-state");
  const listEl = document.getElementById("list-languages");
  if (!stateEl || !listEl) return;

  listEl.innerHTML = "";
  stateEl.innerHTML = renderLoadingState({
    message: "Đang tải danh sách ngôn ngữ...",
    compact: true,
  });

  try {
    languagesCache = await fetchLanguages();
    renderLanguagesList();
  } catch (error) {
    languagesCache = [];
    stateEl.innerHTML = renderErrorState({
      title: "Không thể tải ngôn ngữ",
      message: formatApiError(error),
      retryAttr: 'data-retry="languages"',
      compact: true,
    });
    stateEl
      .querySelector('[data-retry="languages"]')
      ?.addEventListener("click", () => {
        loadLanguages();
      });
  }
}

async function handleTopicSubmit(form) {
  const nameInput = document.getElementById("config-topics");
  const descInput = document.getElementById("config-topics-description");
  const submitBtn = form.querySelector('button[type="submit"]');
  const name = nameInput?.value.trim() || "";
  const description = descInput?.value.trim() || "";

  if (!name) {
    showToast("Vui lòng nhập tên chủ đề.");
    return;
  }

  const normalized = name.toLocaleLowerCase("vi");
  if (topicsCache.some((t) => String(t.name || "").trim().toLocaleLowerCase("vi") === normalized)) {
    showToast("Chủ đề này đã tồn tại.");
    return;
  }

  if (submitBtn) submitBtn.disabled = true;
  try {
    const created = await createTopic({ name, description });
    topicsCache.push(created);
    if (nameInput) nameInput.value = "";
    if (descInput) descInput.value = "";
    renderTopicsList();
    showToast(`Đã thêm chủ đề "${created.name}".`);
  } catch (error) {
    showToast(`Không thể thêm chủ đề: ${formatApiError(error)}`);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

async function handleLanguageSubmit(form) {
  const nameInput = document.getElementById("config-languages");
  const versionInput = document.getElementById("config-languages-version");
  const extInput = document.getElementById("config-languages-ext");
  const submitBtn = form.querySelector('button[type="submit"]');

  const name = nameInput?.value.trim() || "";
  const version = versionInput?.value.trim() || "";
  const fileExtension = extInput?.value.trim().replace(/^\.+/, "").toLowerCase() || "";

  if (!name || !version || !fileExtension) {
    showToast("Vui lòng nhập đầy đủ tên, phiên bản và đuôi tệp.");
    return;
  }

  const normalized = name.toLocaleLowerCase("vi");
  if (
    languagesCache.some(
      (l) => String(l.name || "").trim().toLocaleLowerCase("vi") === normalized,
    )
  ) {
    showToast("Ngôn ngữ này đã tồn tại.");
    return;
  }

  if (submitBtn) submitBtn.disabled = true;
  try {
    const created = await createLanguage({ name, version, fileExtension });
    languagesCache.push(created);
    if (nameInput) nameInput.value = "";
    if (versionInput) versionInput.value = "";
    if (extInput) extInput.value = "";
    renderLanguagesList();
    showToast(`Đã thêm ngôn ngữ "${created.name}".`);
  } catch (error) {
    showToast(`Không thể thêm ngôn ngữ: ${formatApiError(error)}`);
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

function bindEvents() {
  bindRoleAndLogoutEvents("admin");

  document.querySelectorAll("[data-config-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (form.dataset.configForm === "topics") {
        handleTopicSubmit(form);
      } else if (form.dataset.configForm === "languages") {
        handleLanguageSubmit(form);
      }
    });
  });
}

function boot() {
  if (!requireRole(["admin"])) return;
  initLayout();
  renderNavbar("admin", "admin-problem-config.html");
  bindEvents();
  safeCreateIcons();
  loadTopics();
  loadLanguages();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
