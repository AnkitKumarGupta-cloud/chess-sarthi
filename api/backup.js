import { handler, whoIs, mustBeTeacher, HttpError } from "./_lib.js";
import { exportBackup } from "./_backup-data.js";

// Teacher only: one JSON file with everything in the database (accounts, classes, recordings list,
// every student's progress), so the teacher can keep their own copy. Passwords are stored hashed.
export default handler(async ({ req }) => {
  mustBeTeacher(await whoIs(req));
  if (req.method !== "GET") throw new HttpError(405, "Use GET.");
  return exportBackup();
}, { needs: ["base", "db"] });
