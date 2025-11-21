import { db } from "./index";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Cleaning database...");

  try {
    const tables = [
      "user",
      "session",
      "account",
      "verification",
      "role",
      "permission",
      "user_role",
      "role_permission",
      "user_permission",
      "menu_item",
      "menu_permission",
      "menu_role",
    ];

    // Quote table names to handle reserved keywords like "user"
    const quotedTables = tables.map((t) => `"${t}"`).join(", ");

    const query = sql.raw(`TRUNCATE TABLE ${quotedTables} CASCADE;`);

    await db.execute(query);

    console.log("Database cleaned successfully");
  } catch (error) {
    console.error("Error cleaning database:", error);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

main();
