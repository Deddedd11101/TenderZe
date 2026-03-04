import { db } from "./db";
  import {
    tenders, integrators, columns, users, integratorTabs,
    type Tender, type InsertTender,
    type Integrator, type InsertIntegrator,
    type IntegratorTab, type InsertIntegratorTab,
    type Column, type InsertColumn,
    type User, type InsertUser,
    type UpdateTenderRequest,
    type UpdateColumnRequest,
    type UpdateIntegratorRequest,
    type UpdateIntegratorTabRequest
  } from "@shared/schema";
  import { eq, or, lt, asc } from "drizzle-orm";

  export interface IStorage {
    // Users
    getUsers(): Promise<User[]>;
    getUserByEmail(email: string): Promise<User | undefined>;
    createUser(user: InsertUser): Promise<User>;
    updateUser(id: number, user: Partial<InsertUser>): Promise<User>;

    // Columns
    getColumns(): Promise<Column[]>;
    createColumn(column: InsertColumn): Promise<Column>;
    updateColumn(id: number, column: UpdateColumnRequest): Promise<Column>;
    deleteColumn(id: number): Promise<void>;

    // Integrator Tabs
    getIntegratorTabs(): Promise<IntegratorTab[]>;
    createIntegratorTab(tab: InsertIntegratorTab): Promise<IntegratorTab>;
    updateIntegratorTab(id: number, updates: UpdateIntegratorTabRequest): Promise<IntegratorTab>;
    deleteIntegratorTab(id: number): Promise<void>;

    // Integrators
    getIntegrators(): Promise<Integrator[]>;
    createIntegrator(integrator: InsertIntegrator): Promise<Integrator>;
    updateIntegrator(id: number, integrator: UpdateIntegratorRequest): Promise<Integrator>;
    deleteIntegrator(id: number): Promise<void>;

    // Tenders
    getTenders(includeArchived?: boolean): Promise<Tender[]>;
    getTender(id: number): Promise<Tender | undefined>;
    createTender(tender: InsertTender): Promise<Tender>;
    updateTender(id: number, tender: UpdateTenderRequest): Promise<Tender>;
    deleteTender(id: number): Promise<void>;
    archiveTender(id: number): Promise<Tender>;
    autoArchiveExpired(): Promise<void>;
    deleteManyIntegrators(ids: number[]): Promise<void>;
    updateManyIntegratorsTab(ids: number[], tabId: number | null): Promise<void>;
  }

  export class DatabaseStorage implements IStorage {
    // ... (rest of methods)
    async deleteManyIntegrators(ids: number[]): Promise<void> {
      if (ids.length === 0) return;
      await db.delete(integrators).where(inArray(integrators.id, ids));
    }

    async updateManyIntegratorsTab(ids: number[], tabId: number | null): Promise<void> {
      if (ids.length === 0) return;
      await db.update(integrators).set({ tabId }).where(inArray(integrators.id, ids));
    }
    // Users
    async getUsers(): Promise<User[]> {
      return await db.select().from(users);
    }
    async getUserByEmail(email: string): Promise<User | undefined> {
      const [user] = await db.select().from(users).where(eq(users.email, email));
      return user;
    }
    async createUser(user: InsertUser): Promise<User> {
      const [created] = await db.insert(users).values(user).returning();
      return created;
    }
    async updateUser(id: number, updates: Partial<InsertUser>): Promise<User> {
      const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
      return updated;
    }

    // Columns
    async getColumns(): Promise<Column[]> {
      return await db.select().from(columns).orderBy(asc(columns.order));
    }
    async createColumn(column: InsertColumn): Promise<Column> {
      const [created] = await db.insert(columns).values(column).returning();
      return created;
    }
    async updateColumn(id: number, updates: UpdateColumnRequest): Promise<Column> {
      const [updated] = await db.update(columns).set(updates).where(eq(columns.id, id)).returning();
      return updated;
    }
    async deleteColumn(id: number): Promise<void> {
      await db.delete(columns).where(eq(columns.id, id));
    }

    // Integrator Tabs
    async getIntegratorTabs(): Promise<IntegratorTab[]> {
      return await db.select().from(integratorTabs).orderBy(asc(integratorTabs.order));
    }
    async createIntegratorTab(tab: InsertIntegratorTab): Promise<IntegratorTab> {
      const [created] = await db.insert(integratorTabs).values(tab).returning();
      return created;
    }
    async updateIntegratorTab(id: number, updates: UpdateIntegratorTabRequest): Promise<IntegratorTab> {
      const [updated] = await db.update(integratorTabs).set(updates).where(eq(integratorTabs.id, id)).returning();
      return updated;
    }
    async deleteIntegratorTab(id: number): Promise<void> {
      await db.delete(integratorTabs).where(eq(integratorTabs.id, id));
    }

    // Integrators
    async getIntegrators(): Promise<Integrator[]> {
      return await db.select().from(integrators);
    }
    async createIntegrator(integrator: InsertIntegrator): Promise<Integrator> {
      const [created] = await db.insert(integrators).values(integrator).returning();
      return created;
    }
    async updateIntegrator(id: number, updates: UpdateIntegratorRequest): Promise<Integrator> {
      const [updated] = await db.update(integrators).set(updates).where(eq(integrators.id, id)).returning();
      return updated;
    }
    async deleteIntegrator(id: number): Promise<void> {
      await db.delete(integrators).where(eq(integrators.id, id));
    }

    // Tenders
    async getTenders(includeArchived = false): Promise<Tender[]> {
      if (includeArchived) {
        return await db.select().from(tenders);
      }
      return await db.select().from(tenders).where(eq(tenders.isArchived, false));
    }
    async getTender(id: number): Promise<Tender | undefined> {
      const [tender] = await db.select().from(tenders).where(eq(tenders.id, id));
      return tender;
    }
    async createTender(tender: InsertTender): Promise<Tender> {
      const [created] = await db.insert(tenders).values(tender).returning();
      return created;
    }
    async updateTender(id: number, updates: UpdateTenderRequest): Promise<Tender> {
      const [updated] = await db.update(tenders).set(updates).where(eq(tenders.id, id)).returning();
      return updated;
    }
    async deleteTender(id: number): Promise<void> {
      await db.delete(tenders).where(eq(tenders.id, id));
    }
    async archiveTender(id: number): Promise<Tender> {
      const [updated] = await db.update(tenders).set({ isArchived: true }).where(eq(tenders.id, id)).returning();
      return updated;
    }
    async autoArchiveExpired(): Promise<void> {
      const now = new Date();
      await db.update(tenders).set({ isArchived: true }).where(lt(tenders.dueDate, now));
    }
  }

  export const storage = new DatabaseStorage();
  