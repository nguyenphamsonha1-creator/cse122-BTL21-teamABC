import { describe, it, expect } from "vitest";
import {
  renderLoadingState,
  renderEmptyState,
  renderErrorState,
  formatApiError,
} from "../src/components/async-state.js";

describe("async-state component", () => {
  it("renders accessible loading state", () => {
    const html = renderLoadingState({ message: "Đang tải quiz...", compact: true });
    expect(html).toContain('role="status"');
    expect(html).toContain('data-async-state="loading"');
    expect(html).toContain("is-compact");
    expect(html).toContain("Đang tải quiz...");
  });

  it("renders empty state and escapes HTML", () => {
    const html = renderEmptyState({
      title: "<script>alert(1)</script>",
      message: "Không có mục nào",
      actionLabel: "Quay lại",
      actionHref: "student-today.html",
    });
    expect(html).toContain('data-async-state="empty"');
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(html).toContain('href="student-today.html"');
  });

  it("renders error state with retry button", () => {
    const html = renderErrorState({
      title: "Lỗi tải dữ liệu",
      message: "<b>Mất kết nối</b>",
      retryLabel: "Thử lại ngay",
    });
    expect(html).toContain('role="alert"');
    expect(html).toContain('data-async-state="error"');
    expect(html).toContain("data-async-retry");
    expect(html).toContain("Thử lại ngay");
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;b&gt;Mất kết nối&lt;/b&gt;");
  });

  it("formats API errors with sensible fallback", () => {
    expect(formatApiError(new Error("Máy chủ tắt"))).toBe("Máy chủ tắt");
    expect(formatApiError("Lỗi tạm thời")).toBe("Lỗi tạm thời");
    expect(formatApiError(null, "Fallback")).toBe("Fallback");
  });
});
