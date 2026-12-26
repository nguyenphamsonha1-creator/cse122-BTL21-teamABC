import { describe, expect, it } from "vitest";
import { illustrationUrl, orderedLessonSections, readIllustration } from "../src/lib/lesson-media.js";

describe("Lesson sections", () => {
  it("uses theory as the only section of a legacy lesson", () => {
    expect(orderedLessonSections(undefined, ["theory"])).toEqual(["theory"]);
  });

  it("preserves authored order and omits duplicates, unknown and disabled sections", () => {
    expect(orderedLessonSections(["lab", "image", "lab", "other", "theory"], ["theory", "lab"]))
      .toEqual(["lab", "theory"]);
  });

  it("appends enabled sections missing from a saved order", () => {
    expect(orderedLessonSections(["image"], ["theory", "lab", "image"]))
      .toEqual(["image", "theory", "lab"]);
  });
});

describe("Lesson illustrations", () => {
  it("resolves the built-in image and supported uploads", () => {
    expect(illustrationUrl({ sample: "variables" })).toContain("variable-jars.jpg");
    expect(illustrationUrl({ data: "data:image/webp;base64,AAAA" })).toBe("data:image/webp;base64,AAAA");
  });

  it("rejects unexpected image URLs and unsupported uploads", async () => {
    expect(illustrationUrl({ data: "data:image/svg+xml;base64,AAAA" })).toBe("");
    expect(illustrationUrl({ data: "https://example.com/image.png" })).toBe("");
    await expect(readIllustration({ type: "image/svg+xml", size: 10 })).rejects.toThrow("800 KB");
    await expect(readIllustration({ type: "image/jpeg", size: 800 * 1024 + 1 })).rejects.toThrow("800 KB");
  });
});
