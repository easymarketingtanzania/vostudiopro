// netlify/functions/scripts.js
import jwt from "jsonwebtoken";
import { getDb, corsHeaders } from "./_db.js";

const JWT_SECRET = process.env.JWT_SECRET || "vo-studio-secret-change-in-production";

function getUser(req) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.replace("Bearer ", "");
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("", { headers: corsHeaders() });
  }

  const user = getUser(req);
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders() });
  }

  const sql = getDb();
  const url = new URL(req.url);
  const id = url.searchParams.get("id");

  try {
    // GET - fetch script history
    if (req.method === "GET") {
      const scripts = await sql`
        SELECT * FROM scripts
        WHERE user_id = ${user.userId}
        ORDER BY created_at DESC
        LIMIT 100
      `;
      return Response.json({ scripts }, { headers: corsHeaders() });
    }

    // POST - save a new script
    if (req.method === "POST") {
      const { client_id, client_name, script_text, language, tone, duration } = await req.json();
      if (!script_text || !client_name) {
        return Response.json({ error: "Missing required fields" }, { status: 400, headers: corsHeaders() });
      }

      // Save script
      const result = await sql`
        INSERT INTO scripts (user_id, client_id, client_name, script_text, language, tone, duration)
        VALUES (${user.userId}, ${client_id||null}, ${client_name}, ${script_text}, ${language||''}, ${tone||''}, ${duration||''})
        RETURNING *
      `;

      // Increment user counter
      await sql`UPDATE users SET scripts_generated = scripts_generated + 1 WHERE id = ${user.userId}`;

      return Response.json({ script: result[0] }, { headers: corsHeaders() });
    }

    // DELETE - remove a script
    if (req.method === "DELETE" && id) {
      await sql`DELETE FROM scripts WHERE id = ${id} AND user_id = ${user.userId}`;
      return Response.json({ success: true }, { headers: corsHeaders() });
    }

    return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders() });

  } catch (err) {
    console.error("Scripts error:", err);
    return Response.json({ error: err.message }, { status: 500, headers: corsHeaders() });
  }
};

export const config = { path: "/api/scripts" };
