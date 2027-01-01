/**
 * P3.1 — Layout chung của toàn trang.
 *
 * - Topbar: ủy quyền render từ `renderNavbar()` (src/components/navbar.js), mọi vai trò
 *   dùng chung một khung `cs-topbar`.
 * - Toast: tự chèn node `#toast`/`#toast-msg` nếu trang chưa có, để
 *   `showToast()` (src/components/toast.js) luôn hoạt động.
 * - Bề rộng nội trang: 4 cỡ đặt trên `<html data-width="...">`:
 *     narrow  — form (28rem)
 *     medium  — trang đọc (48rem)
 *     wide    — dashboard, bảng (80rem)
 *     full    — IDE, terminal, debugger (100%)
 *   Mỗi trang khai báo `<html data-screen data-width="...">`; CSS trong
 *   style.css ánh xạ cỡ vào phần nội trang (`.page-shell` hoặc `[data-page-width]`).
 */
export const PAGE_WIDTHS = ["narrow", "medium", "wide", "full"];

/**
 * Assurance nhanh khi dev: cảnh báo nếu trang khai báo data-width lạ.
 * @param {string} size một trong PAGE_WIDTHS
 */
export function warnIfUnknownWidth(size) {
  if (size && !PAGE_WIDTHS.includes(size)) {
    console.warn(`layout: data-width="${size}" không hợp lệ (hợp lệ: ${PAGE_WIDTHS.join(", ")}).`);
  }
}

/**
 * Khởi tạo layout chung cho trang: áp data-width lên <html>, đảm bảo có toast,
 * và bật điều hướng chờ tải xong trang đích.
 * @param {{ width?: "narrow"|"medium"|"wide"|"full" }} [options]
 */
export function initLayout(options = {}) {
  const size = options.width || document.documentElement.getAttribute("data-width");
  if (size) {
    warnIfUnknownWidth(size);
    document.documentElement.setAttribute("data-width", size);
  }
  ensureToast();
  bindPreloadNavigation();
}

let activeNavigationHref = null;

/**
 * Tải trước HTML, CSS và JS module cùng gốc của trang đích rồi mới điều hướng,
 * giúp tránh nháy thanh điều hướng / trắng trang khi chuyển giữa các màn hình.
 * @param {string} href
 */
export async function preloadAndNavigate(href) {
  let targetUrl;
  try {
    targetUrl = new URL(href, window.location.href);
  } catch {
    window.location.href = href;
    return;
  }

  if (activeNavigationHref === targetUrl.href) return;
  activeNavigationHref = targetUrl.href;

  try {
    const res = await fetch(targetUrl.href, { credentials: "same-origin" });
    if (res.ok && (res.headers.get("content-type") || "").includes("text/html")) {
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, "text/html");
      const assetUrls = new Set();

      doc.querySelectorAll('link[rel="stylesheet"][href]').forEach((el) => {
        const asset = new URL(el.getAttribute("href"), targetUrl.href);
        if (asset.origin === window.location.origin) assetUrls.add(asset.href);
      });
      doc.querySelectorAll('script[type="module"][src]').forEach((el) => {
        const asset = new URL(el.getAttribute("src"), targetUrl.href);
        if (asset.origin === window.location.origin) assetUrls.add(asset.href);
      });

      await Promise.allSettled(
        [...assetUrls].map((assetUrl) =>
          fetch(assetUrl, { credentials: "same-origin" }),
        ),
      );
    }
  } catch {
    // Fallback điều hướng bình thường nếu fetch lỗi (offline, CORS...)
  } finally {
    activeNavigationHref = null;
    window.location.href = targetUrl.href;
  }
}

const boundPreloadRoots = new WeakSet();

/**
 * Bắt sự kiện click trên các liên kết nội bộ cùng gốc để tải xong trang đích
 * (HTML, CSS, JS) trước khi chuyển trang. Chỉ gắn 1 lần trên mỗi root.
 * @param {Document | Element} [root=document]
 */
export function bindPreloadNavigation(root = document) {
  if (!root || typeof root.addEventListener !== "function") return;
  if (boundPreloadRoots.has(root)) return;
  boundPreloadRoots.add(root);

  root.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = event.target?.closest?.("a[href]");
    if (!link) return;
    if (link.hasAttribute("download")) return;
    const target = link.getAttribute("target");
    if (target && target !== "_self") return;

    const rawHref = link.getAttribute("href");
    if (!rawHref || rawHref.startsWith("#")) return;

    let url;
    try {
      url = new URL(rawHref, window.location.href);
    } catch {
      return;
    }

    if (url.origin !== window.location.origin) return;
    if (
      url.pathname === window.location.pathname &&
      url.search === window.location.search &&
      url.hash
    ) {
      return;
    }

    event.preventDefault();
    preloadAndNavigate(url.href);
  });
}

/**
 * Đảm bảo trang có node toast dùng chung (id khớp với showToast()).
 */
function ensureToast() {
  if (document.getElementById("toast") && document.getElementById("toast-msg")) return;
  const toast = document.createElement("div");
  toast.id = "toast";
  toast.className =
    "position-fixed cs-bottom-5 cs-right-5 cs-z-50 d-none cs-bg-gray-900 fg-white px-5 py-4 rounded-7 shadow-lg text-sm d-flex align-items-center gap-3 cs-transition";
  toast.innerHTML =
    '<i data-lucide="info" class="cs-w-4 cs-h-4 cs-fg-blue-400"></i><span id="toast-msg"></span>';
  document.body.appendChild(toast);
}
