import { defineConfig } from "prisma/config";
import { sqliteUrl } from "./src/lib/competition/sqlite-url";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations-sqlite",
  },
  datasource: {
    url: sqliteUrl,
  },
});
