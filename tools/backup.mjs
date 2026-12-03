import { readFile, writeFile } from "node:fs/promises";
import { exportBackup, restoreBackup } from "../api/_backup-data.js";

const [action, path, flag, ...extra] = process.argv.slice(2);
if (!path || !["export", "restore"].includes(action) || extra.length || (flag && (action !== "restore" || flag !== "--apply"))) {
  console.error("Usage: node tools/backup.mjs export FILE | restore FILE [--apply]");
  process.exitCode = 1;
} else {
  try {
    if (action === "export") {
      await writeFile(path, JSON.stringify(await exportBackup({ privateData: true }), null, 2), { mode: 0o600, flag: "wx" });
      console.log("Backup saved. It contains private family data.");
    } else {
      console.log(await restoreBackup(JSON.parse(await readFile(path, "utf8")), { apply: flag === "--apply" }));
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
