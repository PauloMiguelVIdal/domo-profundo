import { PrismaClient } from "@prisma/client";
import { createApp } from "./app.js";
import { loadEnv } from "./config/env.js";
import { InMemorySaveRepository } from "./repositories/inMemorySaveRepository.js";
import { PrismaSaveRepository } from "./repositories/prismaSaveRepository.js";

const env = loadEnv();

let prisma: PrismaClient | null = null;
const repository = (() => {
  if (env.DATABASE_URL) {
    prisma = new PrismaClient();
    return new PrismaSaveRepository(prisma);
  }
  console.warn(
    "[domo-profundo-api] DATABASE_URL not set; running with InMemorySaveRepository (non-persistent)."
  );
  return new InMemorySaveRepository();
})();

const app = createApp({ repository });

const server = app.listen(env.PORT, () => {
  console.log(`[domo-profundo-api] listening on http://localhost:${env.PORT}`);
});

async function shutdown() {
  server.close();
  if (prisma) {
    await prisma.$disconnect();
  }
  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
