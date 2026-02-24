import { db } from "./db";
import {
  tenders, customers, columns,
  type Tender, type InsertTender,
  type Customer, type InsertCustomer,
  type Column, type InsertColumn,
  type UpdateTenderRequest,
  type UpdateColumnRequest,
  type UpdateCustomerRequest
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  // Columns
  getColumns(): Promise<Column[]>;
  createColumn(column: InsertColumn): Promise<Column>;
  updateColumn(id: number, column: UpdateColumnRequest): Promise<Column>;
  deleteColumn(id: number): Promise<void>;

  // Customers
  getCustomers(): Promise<Customer[]>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: number, customer: UpdateCustomerRequest): Promise<Customer>;
  deleteCustomer(id: number): Promise<void>;

  // Tenders
  getTenders(): Promise<Tender[]>;
  getTender(id: number): Promise<Tender | undefined>;
  createTender(tender: InsertTender): Promise<Tender>;
  updateTender(id: number, tender: UpdateTenderRequest): Promise<Tender>;
  deleteTender(id: number): Promise<void>;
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

  // Customers
  async getCustomers(): Promise<Customer[]> {
    return await db.select().from(customers);
  }
  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [created] = await db.insert(customers).values(customer).returning();
    return created;
  }
  async updateCustomer(id: number, updates: UpdateCustomerRequest): Promise<Customer> {
    const [updated] = await db.update(customers).set(updates).where(eq(customers.id, id)).returning();
    return updated;
  }
  async deleteCustomer(id: number): Promise<void> {
    await db.delete(customers).where(eq(customers.id, id));
  }

  // Tenders
  async getTenders(): Promise<Tender[]> {
    return await db.select().from(tenders);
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
}

export const storage = new DatabaseStorage();