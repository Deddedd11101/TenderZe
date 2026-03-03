import { pgTable, text, serial, integer, timestamp, boolean } from "drizzle-orm/pg-core";
  import { createInsertSchema } from "drizzle-zod";
  import { z } from "zod";

  export const users = pgTable("users", {
    id: serial("id").primaryKey(),
    email: text("email").notNull().unique(),
    password: text("password").notNull(),
    firstName: text("first_name"),
    lastName: text("last_name"),
    photoUrl: text("photo_url"),
  });

  export const integrators = pgTable("integrators", {
    id: serial("id").primaryKey(),
    company: text("company").notNull(),
    emailContact: boolean("email_contact").default(false).notNull(),
    callContact: boolean("call_contact").default(false).notNull(),
    meetContact: boolean("meet_contact").default(false).notNull(),
    communication: text("communication"),
    projects: text("projects"),
    clients: text("clients"),
    experience: text("experience"),
    cases: text("cases"),
    phones: text("phones").array(),
    emails: text("emails").array(),
    websites: text("websites").array(),
    reaction: text("reaction"), // интересно, отказ, отложено
    tabId: integer("tab_id"),
  });

  export const integratorTabs = pgTable("integrator_tabs", {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    order: integer("order").notNull(),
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
    createdAt: timestamp("created_at").defaultNow().notNull(),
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
    responsiblePerson: text("responsible_person"),
    contactEmail: text("contact_email"),
    contactPhone: text("contact_phone"),
    emailComm: boolean("email_comm").default(false).notNull(),
    callComm: boolean("call_comm").default(false).notNull(),
    meetComm: boolean("meet_comm").default(false).notNull(),
  });

  export const insertUserSchema = createInsertSchema(users).omit({ id: true });
  export const insertIntegratorSchema = createInsertSchema(integrators).omit({ id: true });
  export const insertColumnSchema = createInsertSchema(columns).omit({ id: true });
  export const insertTenderSchema = createInsertSchema(tenders).omit({ id: true });
  export const insertIntegratorTabSchema = createInsertSchema(integratorTabs).omit({ id: true });

  export type User = typeof users.$inferSelect;
  export type InsertUser = z.infer<typeof insertUserSchema>;

  export type Integrator = typeof integrators.$inferSelect;
  export type InsertIntegrator = z.infer<typeof insertIntegratorSchema>;

  export type IntegratorTab = typeof integratorTabs.$inferSelect;
  export type InsertIntegratorTab = z.infer<typeof insertIntegratorTabSchema>;

  export type Column = typeof columns.$inferSelect;
  export type InsertColumn = z.infer<typeof insertColumnSchema>;

  export type Tender = typeof tenders.$inferSelect;
  export type InsertTender = z.infer<typeof insertTenderSchema>;

  export type UpdateTenderRequest = Partial<InsertTender>;
  export type UpdateColumnRequest = Partial<InsertColumn>;
  export type UpdateIntegratorRequest = Partial<InsertIntegrator>;
  export type UpdateIntegratorTabRequest = Partial<InsertIntegratorTab>;
  