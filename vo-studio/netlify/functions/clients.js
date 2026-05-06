// netlify/functions/clients.js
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
    // GET - list all clients for user
    if (req.method === "GET") {
      const clients = await sql`
        SELECT * FROM clients WHERE user_id = ${user.userId} ORDER BY name ASC
      `;
      return Response.json({ clients }, { headers: corsHeaders() });
    }

    // POST - create new client
    if (req.method === "POST") {
      const { name, industry, services, location, contact, offer, slogan, audience } = await req.json();
      if (!name) return Response.json({ error: "Client name required" }, { status: 400, headers: corsHeaders() });

      const result = await sql`
        INSERT INTO clients (user_id, name, industry, services, location, contact, offer, slogan, audience)
        VALUES (${user.userId}, ${name}, ${industry||''}, ${services||''}, ${location||''}, ${contact||''}, ${offer||''}, ${slogan||''}, ${audience||''})
        RETURNING *
      `;
      return Response.json({ client: result[0] }, { headers: corsHeaders() });
    }

    // DELETE - remove a client
    if (req.method === "DELETE" && id) {
      await sql`DELETE FROM clients WHERE id = ${id} AND user_id = ${user.userId}`;
      return Response.json({ success: true }, { headers: corsHeaders() });
    }

    return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders() });

  } catch (err) {
    console.error("Clients error:", err);
    return Response.json({ error: err.message }, { status: 500, headers: corsHeaders() });
  }
};

export const config = { path: "/api/clients" };
