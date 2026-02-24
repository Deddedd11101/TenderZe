import { db } from "./db";
import {
  tenders, integrators, columns,
  type Tender, type InsertTender,
  type Integrator, type InsertIntegrator,
  type Column, type InsertColumn,
  type UpdateTenderRequest,
  type UpdateColumnRequest,
  type UpdateIntegratorRequest
} from "@shared/schema";
import { eq, or, lt } from "drizzle-orm";

export interface IStorage {
  // Columns
  getColumns(): Promise<Column[]>;
  createColumn(column: InsertColumn): Promise<Column>;
  updateColumn(id: number, column: UpdateColumnRequest): Promise<Column>;
  deleteColumn(id: number): Promise<void>;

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
}

export class DatabaseStorage implements IStorage {
  // Columns
  async getColumns(): Promise<Column[]> {
    return await db.select().from(columns);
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