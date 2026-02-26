import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const integrators = pgTable("integrators", {
  id: serial("id").primaryKey(),
  company: text("company").notNull(),
  emailContact: boolean("email_contact").default(false).notNull(),
  callContact: boolean("call_contact").default(false).notNull(),
  meetContact: boolean("meet_contact").default(false).notNull(),
  communication: text("communication"), // This is the text field now renamed to "Contacts" in UI
  projects: text("projects"),
  clients: text("clients"),
  experience: text("experience"),
  cases: text("cases"),
});

export const columns = pgTable("columns", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  order: integer("order").notNull(),
});

export const tenders = pgTable("tenders", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  companyName: text("company_name"),
  dueDate: timestamp("due_date").notNull(),
  description: text("description"),
  columnId: integer("column_id").notNull().references(() => columns.id),
  order: integer("order").notNull(),
  sourceUrl: text("source_url"),
  etpName: text("etp_name"),
  tenderType: text("tender_type"),
  cost: text("cost"),
  paymentTerms: text("payment_terms"),
  requirements: text("requirements"),
  comment: text("comment"),
  isArchived: boolean("is_archived").default(false).notNull(),
  // New fields
  responsiblePerson: text("responsible_person"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  emailComm: boolean("email_comm").default(false).notNull(),
  callComm: boolean("call_comm").default(false).notNull(),
  meetComm: boolean("meet_comm").default(false).notNull(),
});

export const insertIntegratorSchema = createInsertSchema(integrators).omit({ id: true });
export const insertColumnSchema = createInsertSchema(columns).omit({ id: true });
export const insertTenderSchema = createInsertSchema(tenders).omit({ id: true });

export type Integrator = typeof integrators.$inferSelect;
export type InsertIntegrator = z.infer<typeof insertIntegratorSchema>;

export type Column = typeof columns.$inferSelect;
export type InsertColumn = z.infer<typeof insertColumnSchema>;

export type Tender = typeof tenders.$inferSelect;
export type InsertTender = z.infer<typeof insertTenderSchema>;
