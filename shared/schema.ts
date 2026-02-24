import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const customers = pgTable("customers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
});

export const columns = pgTable("columns", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  order: integer("order").notNull(),
});

export const tenders = pgTable("tenders", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  customerId: integer("customer_id").references(() => customers.id),
  dueDate: timestamp("due_date").notNull(),
  description: text("description"),
  columnId: integer("column_id").notNull().references(() => columns.id),
  order: integer("order").notNull(),
});

export const insertCustomerSchema = createInsertSchema(customers).omit({ id: true });
export const insertColumnSchema = createInsertSchema(columns).omit({ id: true });
export const insertTenderSchema = createInsertSchema(tenders).omit({ id: true });

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type Column = typeof columns.$inferSelect;
export type InsertColumn = z.infer<typeof insertColumnSchema>;

export type Tender = typeof tenders.$inferSelect;
export type InsertTender = z.infer<typeof insertTenderSchema>;

// API request types
export type CreateCustomerRequest = InsertCustomer;
export type UpdateCustomerRequest = Partial<InsertCustomer>;

export type CreateColumnRequest = InsertColumn;
export type UpdateColumnRequest = Partial<InsertColumn>;

export type CreateTenderRequest = InsertTender;
export type UpdateTenderRequest = Partial<InsertTender>;
