import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  applyPasteWarning,
  dismissPasteBanner,
  shouldShowPasteBanner,
} from "../src/lib/paste-warning.js";

describe("paste warning behavior", () => {
  it("hiện banner ngay khi phát hiện dán code lớn và đặt cờ cảnh báo", () => {
    const state = { idePasteWarning: false, idePasteBannerDismissed: true };
    const next = applyPasteWarning(state);

    expect(next.idePasteWarning).toBe(true);
    expect(next.idePasteBannerDismissed).toBe(false);
    expect(shouldShowPasteBanner(next)).toBe(true);
  });

  it("bấm Ẩn chỉ ẩn banner hiển thị và không xóa cờ cảnh báo", () => {
    const state = { idePasteWarning: true, idePasteBannerDismissed: false };
    const next = dismissPasteBanner(state);

    expect(next.idePasteWarning).toBe(true);
    expect(next.idePasteBannerDismissed).toBe(true);
    expect(shouldShowPasteBanner(next)).toBe(false);
  });

  it("student-code-editor.js không dùng class hidden kiểu Tailwind cho banner Bootstrap", () => {
    const source = readFileSync(resolve("src/pages/student-code-editor.js"), "utf8");
    expect(source).not.toContain('classList.remove("hidden")');
    expect(source).toContain("d-none");
  });
});
