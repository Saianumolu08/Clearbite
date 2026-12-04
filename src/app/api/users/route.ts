import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export const dynamic = "force-dynamic";

const ADJECTIVES = ["Curious", "Mindful", "Bright", "Fresh", "Green", "Happy", "Calm", "Smart", "Kind", "Bold"];
const NOUNS = ["Taster", "Explorer", "Scanner", "Foodie", "Guide", "Seeker", "Palate", "Sprout", "Nomad", "Picker"];

function randomName() {
  const a = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const n = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = Math.floor(Math.random() * 90) + 10;
  return `${a} ${n} ${num}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({} as { id?: string; displayName?: string }));
    const existingId = typeof body?.id === "string" ? body.id : undefined;

    if (existingId) {
      const found = await db.select().from(users).where(eq(users.id, existingId)).limit(1);
      if (found[0]) {
        const updated = await db
          .update(users)
          .set({ lastSeenAt: new Date() })
          .where(eq(users.id, existingId))
          .returning();
        return Response.json({ user: updated[0] });
      }
    }

    const id = existingId && existingId.length <= 64 ? existingId : randomUUID();
    const displayName =
      typeof body?.displayName === "string" && body.displayName.trim().length >= 2
        ? body.displayName.trim().slice(0, 40)
        : randomName();
    const avatarHue = Math.floor(Math.random() * 360);

    const inserted = await db
      .insert(users)
      .values({ id, displayName, avatarHue, createdAt: new Date(), lastSeenAt: new Date() })
      .onConflictDoUpdate({
        target: users.id,
        set: { lastSeenAt: new Date() },
      })
      .returning();

    return Response.json({ user: inserted[0], isNew: !existingId });
  } catch (error) {
    console.error("POST /api/users error", error);
    return Response.json({ error: "Failed to initialize user" }, { status: 500 });
  }
}
