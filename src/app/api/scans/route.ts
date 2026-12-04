import { db } from "@/db";
import { scans } from "@/db/schema";
import { and, desc, eq } from "drizzle-orm";
import { randomUUID } from "crypto";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    if (!userId) return Response.json({ error: "userId required" }, { status: 400 });

    const rows = await db
      .select()
      .from(scans)
      .where(eq(scans.userId, userId))
      .orderBy(desc(scans.scannedAt))
      .limit(50);

    return Response.json({ scans: rows });
  } catch (error) {
    console.error("GET /api/scans", error);
    return Response.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const userId = typeof body?.userId === "string" ? body.userId : "";
    const barcode = typeof body?.barcode === "string" ? body.barcode : "";
    const productName = typeof body?.productName === "string" ? body.productName : "Unknown product";
    if (!userId || !barcode) {
      return Response.json({ error: "userId and barcode required" }, { status: 400 });
    }

    const existing = await db
      .select({ id: scans.id })
      .from(scans)
      .where(and(eq(scans.userId, userId), eq(scans.barcode, barcode)))
      .limit(1);

    if (existing[0]) {
      const updated = await db
        .update(scans)
        .set({
          productName,
          brand: body?.brand ?? null,
          imageUrl: body?.imageUrl ?? null,
          safetyScore: Number(body?.safetyScore ?? 0),
          safetyGrade: String(body?.safetyGrade ?? "C"),
          safetyLabel: String(body?.safetyLabel ?? "Moderate"),
          summary: body?.summary ?? null,
          scannedAt: new Date(),
        })
        .where(eq(scans.id, existing[0].id))
        .returning();
      return Response.json({ scan: updated[0], updated: true });
    }

    const inserted = await db
      .insert(scans)
      .values({
        id: randomUUID(),
        userId,
        barcode,
        productName,
        brand: body?.brand ?? null,
        imageUrl: body?.imageUrl ?? null,
        safetyScore: Number(body?.safetyScore ?? 0),
        safetyGrade: String(body?.safetyGrade ?? "C"),
        safetyLabel: String(body?.safetyLabel ?? "Moderate"),
        summary: body?.summary ?? null,
        scannedAt: new Date(),
      })
      .returning();

    return Response.json({ scan: inserted[0], created: true });
  } catch (error) {
    console.error("POST /api/scans", error);
    return Response.json({ error: "Failed to save scan" }, { status: 500 });
  }
}
