import { generateDemoData, type DemoDB } from "./seed";

// Persist the demo DB on globalThis so it survives Next.js HMR / module
// reloads during dev. One process = one shared in-memory dataset.
const globalForDemo = globalThis as unknown as { __biyahero_db?: DemoDB };

export function db(): DemoDB {
  if (!globalForDemo.__biyahero_db) {
    globalForDemo.__biyahero_db = generateDemoData();
  }
  return globalForDemo.__biyahero_db;
}

/** Reset demo data (used by the "Reset demo" action). */
export function resetDemo(): void {
  globalForDemo.__biyahero_db = generateDemoData();
}
