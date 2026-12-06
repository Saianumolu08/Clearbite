import { integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  avatarHue: integer("avatar_hue").notNull().default(160),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).defaultNow().notNull(),
});

export const scans = pgTable("scans", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  barcode: text("barcode").notNull(),
  productName: text("product_name").notNull(),
  brand: text("brand"),
  imageUrl: text("image_url"),
  safetyScore: integer("safety_score").notNull(),
  safetyGrade: text("safety_grade").notNull(),
  safetyLabel: text("safety_label").notNull(),
  summary: jsonb("summary").$type<Record<string, unknown> | null>(),
  scannedAt: timestamp("scanned_at", { withTimezone: true }).defaultNow().notNull(),
});

export const customProducts = pgTable("custom_products", {
  barcode: text("barcode").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand"),
  ingredientsText: text("ingredients_text"),
  nutriScore: text("nutri_score"),
  novaGroup: integer("nova_group"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
