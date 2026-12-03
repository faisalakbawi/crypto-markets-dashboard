// Starts a throwaway local PostgreSQL (embedded) on port 54329 for development.
import EmbeddedPostgres from "embedded-postgres";

const pg = new EmbeddedPostgres({
  databaseDir: "./.pgdata", user: "postgres", password: "postgres", port: 54329, persistent: true, initdbFlags: ["--encoding=UTF8", "--locale=C.UTF-8"],
});
try { await pg.initialise(); } catch { /* already initialised */ }
await pg.start();
try { await pg.createDatabase("markets"); } catch { /* exists */ }
console.log("Postgres ready: postgres://postgres:postgres@localhost:54329/markets");
process.on("SIGINT", async () => { await pg.stop(); process.exit(0); });
setInterval(() => {}, 1 << 30);
