import { db } from "./db";
import { MemoryStorage, type IStorage } from "./memory-storage";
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
import { eq, or, lt, asc, inArray, and, like, lte } from "drizzle-orm";

export type { IStorage };

export class DatabaseStorage implements IStorage {
  async deleteManyIntegrators(ids: number[]): Promise<void> {
    if (ids.length === 0) return;
    if (!db) throw new Error("Database not available");
    await db.delete(integrators).where(inArray(integrators.id, ids));
  }

  async updateManyIntegratorsTab(ids: number[], tabId: number | null): Promise<void> {
    if (ids.length === 0) return;
    if (!db) throw new Error("Database not available");
    await db.update(integrators).set({ tabId }).where(inArray(integrators.id, ids));
  }

  // Users
  async getUsers(): Promise<User[]> {
    if (!db) throw new Error("Database not available");
    return await db.select().from(users);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    if (!db) throw new Error("Database not available");
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    if (!db) throw new Error("Database not available");
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User> {
    if (!db) throw new Error("Database not available");
    const [updated] = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return updated;
  }

  // Columns
  async getColumns(): Promise<Column[]> {
    if (!db) throw new Error("Database not available");
    return await db.select().from(columns).orderBy(asc(columns.order));
  }

  async createColumn(column: InsertColumn): Promise<Column> {
    if (!db) throw new Error("Database not available");
    const [created] = await db.insert(columns).values(column).returning();
    return created;
  }

  async updateColumn(id: number, updates: UpdateColumnRequest): Promise<Column> {
    if (!db) throw new Error("Database not available");
    const [updated] = await db.update(columns).set(updates).where(eq(columns.id, id)).returning();
    return updated;
  }

  async deleteColumn(id: number): Promise<void> {
    if (!db) throw new Error("Database not available");
    await db.delete(columns).where(eq(columns.id, id));
  }

  // Integrator Tabs
  async getIntegratorTabs(): Promise<IntegratorTab[]> {
    if (!db) throw new Error("Database not available");
    return await db.select().from(integratorTabs).orderBy(asc(integratorTabs.order));
  }

  async createIntegratorTab(tab: InsertIntegratorTab): Promise<IntegratorTab> {
    if (!db) throw new Error("Database not available");
    const [created] = await db.insert(integratorTabs).values(tab).returning();
    return created;
  }

  async updateIntegratorTab(id: number, updates: UpdateIntegratorTabRequest): Promise<IntegratorTab> {
    if (!db) throw new Error("Database not available");
    const [updated] = await db.update(integratorTabs).set(updates).where(eq(integratorTabs.id, id)).returning();
    return updated;
  }

  async deleteIntegratorTab(id: number): Promise<void> {
    if (!db) throw new Error("Database not available");
    await db.delete(integratorTabs).where(eq(integratorTabs.id, id));
  }

  // Integrators
  async getIntegrators(): Promise<Integrator[]> {
    if (!db) throw new Error("Database not available");
    return await db.select().from(integrators);
  }

  async createIntegrator(integrator: InsertIntegrator): Promise<Integrator> {
    if (!db) throw new Error("Database not available");
    const [created] = await db.insert(integrators).values(integrator).returning();
    return created;
  }

  async updateIntegrator(id: number, updates: UpdateIntegratorRequest): Promise<Integrator> {
    if (!db) throw new Error("Database not available");
    const [updated] = await db.update(integrators).set(updates).where(eq(integrators.id, id)).returning();
    return updated;
  }

  async deleteIntegrator(id: number): Promise<void> {
    if (!db) throw new Error("Database not available");
    await db.delete(integrators).where(eq(integrators.id, id));
  }

  // Tenders
  async getTenders(options?: {
    includeArchived?: boolean;
    search?: string;
  }): Promise<Tender[]> {
    if (!db) throw new Error("Database not available");
    
    const conditions: any[] = [];
    
    // Filter archived
    if (!options?.includeArchived) {
      conditions.push(eq(tenders.isArchived, false));
    } else {
      conditions.push(eq(tenders.isArchived, true));
    }
    
    // Filter by search text
    if (options?.search) {
      const searchPattern = `%${options.search}%`;
      conditions.push(
        or(
          like(tenders.title, searchPattern),
          like(tenders.companyName, searchPattern),
          like(tenders.responsiblePerson || '', searchPattern)
        )
      );
    }
    
    if (conditions.length === 0) {
      return await db.select().from(tenders);
    }
    
    return await db.select().from(tenders).where(and(...conditions));
  }

  async getTender(id: number): Promise<Tender | undefined> {
    if (!db) throw new Error("Database not available");
    const [tender] = await db.select().from(tenders).where(eq(tenders.id, id));
    return tender;
  }

  async createTender(tender: InsertTender): Promise<Tender> {
    if (!db) throw new Error("Database not available");
    const [created] = await db.insert(tenders).values(tender).returning();
    return created;
  }

  async updateTender(id: number, updates: UpdateTenderRequest): Promise<Tender> {
    if (!db) throw new Error("Database not available");
    const [updated] = await db.update(tenders).set(updates).where(eq(tenders.id, id)).returning();
    return updated;
  }

  async deleteTender(id: number): Promise<void> {
    if (!db) throw new Error("Database not available");
    await db.delete(tenders).where(eq(tenders.id, id));
  }

  async archiveTender(id: number): Promise<Tender> {
    if (!db) throw new Error("Database not available");
    const [updated] = await db.update(tenders).set({ isArchived: true }).where(eq(tenders.id, id)).returning();
    return updated;
  }

  async autoArchiveExpired(): Promise<void> {
    if (!db) throw new Error("Database not available");
    const now = new Date();
    await db.update(tenders).set({ isArchived: true }).where(lt(tenders.dueDate, now));
  }
}

// Use in-memory storage by default (works without database)
// Switch to DatabaseStorage if you have a real database
export const storage: IStorage = new MemoryStorage();
  