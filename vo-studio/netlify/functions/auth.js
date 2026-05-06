// netlify/functions/auth.js
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb, response, corsHeaders } from "./_db.js";

const JWT_SECRET = process.env.JWT_SECRET || "vo-studio-secret-change-in-production";

export default async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("", { headers: corsHeaders() });
  }

  const url = new URL(req.url);
  const action = url.searchParams.get("action"); // "register" or "login"
  const sql = getDb();

  try {
    const body = await req.json();

    if (action === "register") {
      const { name, email, password } = body;
      if (!name || !email || !password) {
        return Response.json({ error: "All fields required" }, { status: 400, headers: corsHeaders() });
      }

      // Check existing
      const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
      if (existing.length > 0) {
        return Response.json({ error: "Email already registered" }, { status: 409, headers: corsHeaders() });
      }

      const hash = await bcrypt.hash(password, 10);
      const result = await sql`
        INSERT INTO users (name, email, password_hash)
        VALUES (${name}, ${email}, ${hash})
        RETURNING id, name, email, plan, scripts_generated, created_at
      `;

      const user = result[0];
      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "30d" });
      return Response.json({ token, user }, { headers: corsHeaders() });
    }

    if (action === "login") {
      const { email, password } = body;
      const result = await sql`SELECT * FROM users WHERE email = ${email}`;
      if (result.length === 0) {
        return Response.json({ error: "Invalid email or password" }, { status: 401, headers: corsHeaders() });
      }

      const user = result[0];
      const valid = await bcrypt.compare(password, user.password_hash);
      if (!valid) {
        return Response.json({ error: "Invalid email or password" }, { status: 401, headers: corsHeaders() });
      }

      const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: "30d" });
      const { password_hash, ...safeUser } = user;
      return Response.json({ token, user: safeUser }, { headers: corsHeaders() });
    }

    return Response.json({ error: "Invalid action" }, { status: 400, headers: corsHeaders() });

  } catch (err) {
    console.error("Auth error:", err);
    return Response.json({ error: err.message }, { status: 500, headers: corsHeaders() });
  }
};

export const config = { path: "/api/auth" };
