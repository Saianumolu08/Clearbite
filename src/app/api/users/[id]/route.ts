import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const found = await db.select().from(users).where(eq(users.id, id)).limit(1);
    if (!found[0]) return Response.json({ error: "Not found" }, { status: 404 });
    await db.update(users).set({ lastSeenAt: new Date() }).where(eq(users.id, id));
    return Response.json({ user: found[0] });
  } catch (error) {
    console.error("GET /api/users/[id]", error);
    return Response.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({} as { displayName?: string }));
    const displayName = typeof body?.displayName === "string" ? body.displayName.trim().slice(0, 40) : "";
    if (displayName.length < 2) {
      return Response.json({ error: "Display name too short" }, { status: 400 });
    }
    const updated = await db
      .update(users)
      .set({ displayName, lastSeenAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    if (!updated[0]) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ user: updated[0] });
  } catch (error) {
    console.error("PATCH /api/users/[id]", error);
    return Response.json({ error: "Failed to update user" }, { status: 500 });
  }
}
