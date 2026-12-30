const MONACO_CDN = "https://cdn.jsdelivr.net/npm/monaco-editor@0.58.0/min/vs";

export async function loadMonaco() {
  if (import.meta.env) {
    const { editor } = await import("./monaco-vite.js");
    return editor;
  }

  // Branch-based GitHub Pages serves these modules without Vite's npm resolver.
  await new Promise((resolve, reject) => {
    const loader = document.createElement("script");
    loader.src = `${MONACO_CDN}/loader.js`;
    loader.addEventListener("load", resolve, { once: true });
    loader.addEventListener("error", reject, { once: true });
    document.head.append(loader);
  });

  return new Promise((resolve, reject) => {
    const amdRequire = globalThis.require;
    amdRequire.config({ paths: { vs: MONACO_CDN } });
    amdRequire(
      ["vs/editor/editor.main", "vs/basic-languages/monaco.contribution"],
      ({ editor }) => resolve(editor),
      reject,
    );
  });
}
