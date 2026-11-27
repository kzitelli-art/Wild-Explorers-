// Online saves for Wild Explorers: a thin wrapper around sync-core.mjs on Netlify Blobs.
import { getStore } from "@netlify/blobs";
import type { Config } from "@netlify/functions";
import { handle } from "./sync-core.mjs";

export default async (req: Request) => {
  const blobs = getStore({ name: "family-saves", consistency: "strong" });
  const store = {
    get: (k: string) => blobs.get(k),
    set: (k: string, v: string) => blobs.set(k, v),
    list: async (prefix: string) => (await blobs.list({ prefix })).blobs.map(b => b.key),
    del: (k: string) => blobs.delete(k),
  };
  return handle(req, store);
};

export const config: Config = {
  path: "/api/sync",
  method: ["GET", "POST"],
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
