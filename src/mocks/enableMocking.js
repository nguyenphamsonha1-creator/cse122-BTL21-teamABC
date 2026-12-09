// src/mocks/enableMocking.js
export async function enableMocking() {
  // if (import.meta.env.VITE_USE_MOCKS !== "true") return;

  const { worker } = await import("./browser");   // dynamic import
  return worker.start({ onUnhandledRequest: "bypass" });
}
