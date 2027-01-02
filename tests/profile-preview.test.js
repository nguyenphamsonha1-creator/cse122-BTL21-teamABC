import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  session: {}, role: "student", findUser: vi.fn(), fetchNotes: vi.fn(), saveNote: vi.fn(),
}));

vi.mock("../src/components/navbar.js", () => ({ renderNavbar: vi.fn() }));
vi.mock("../src/components/layout.js", () => ({ initLayout: vi.fn() }));
vi.mock("../src/components/async-state.js", () => ({
  formatApiError: () => "Lỗi API",
  renderEmptyState: ({ title }) => title,
  renderErrorState: ({ title }) => title,
  renderLoadingState: () => "Đang tải",
}));
vi.mock("../src/lib/ui.js", () => ({ safeCreateIcons: vi.fn() }));
vi.mock("../src/lib/auth.js", () => ({
  bindRoleAndLogoutEvents: vi.fn(),
  getRoleLabel: (role) => ({ student: "Sinh viên", lecturer: "Giảng viên", admin: "Quản trị viên" })[role],
  requireRole: () => mocks.role,
}));
vi.mock("../src/lib/session.js", () => ({ loadSession: () => mocks.session }));
vi.mock("../src/lib/data/users.js", () => ({ findUserById: mocks.findUser }));
vi.mock("../src/lib/data/notes.js", () => ({ fetchNotesByUser: mocks.fetchNotes, saveUserNote: mocks.saveNote }));

function element() {
  const classes = new Set(["d-none"]);
  return {
    textContent: "", innerHTML: "", value: "", disabled: true,
    classList: {
      add: (name) => classes.add(name),
      remove: (name) => classes.delete(name),
      toggle: (name, force) => force ? classes.add(name) : classes.delete(name),
      contains: (name) => classes.has(name),
    },
    addEventListener: vi.fn(),
  };
}

describe("Trang hồ sơ theo chế độ đăng nhập", () => {
  let elements;
  let boot;
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    mocks.session = {};
    mocks.role = "student";
    elements = new Map();
    vi.stubGlobal("document", {
      readyState: "loading",
      addEventListener: (_event, callback) => { boot = callback; },
      getElementById: (id) => {
        if (!elements.has(id)) elements.set(id, element());
        return elements.get(id);
      },
    });
  });

  it("đăng nhập nhanh hiển thị hồ sơ xem thử và không tải ghi chú của ai", async () => {
    await import("../src/pages/profile.js");
    await boot();
    expect(elements.get("profile-state").innerHTML).toBe("Chế độ xem thử");
    expect(elements.get("profile-state").classList.contains("d-none")).toBe(false);
    expect(elements.get("profile-name").textContent).toBe("Hồ sơ xem thử");
    expect(elements.get("profile-detail-role").textContent).toBe("Sinh viên");
    expect(elements.get("profile-notes").disabled).toBe(true);
    expect(mocks.findUser).not.toHaveBeenCalled();
    expect(mocks.fetchNotes).not.toHaveBeenCalled();
    expect(mocks.saveNote).not.toHaveBeenCalled();
  });

  it("đăng nhập bằng tài khoản tải đúng hồ sơ và ghi chú theo id", async () => {
    mocks.session = { currentUser: { id: "sv01", role: "student" } };
    mocks.findUser.mockResolvedValue({ id: "sv01", name: "An", email: "an@sv.edu.vn", role: "student" });
    mocks.fetchNotes.mockResolvedValue([{ id: "n1", content: "Ghi chú của An" }]);
    await import("../src/pages/profile.js");
    await boot();
    await vi.waitFor(() => expect(elements.get("profile-notes").disabled).toBe(false));
    expect(mocks.findUser).toHaveBeenCalledWith("sv01");
    expect(mocks.fetchNotes).toHaveBeenCalledWith("sv01");
    expect(elements.get("profile-detail-name").textContent).toBe("An");
    expect(elements.get("profile-notes").value).toBe("Ghi chú của An");
  });
});
