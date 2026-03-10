import {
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
  getTenders(options?: {
    includeArchived?: boolean;
    search?: string;
    maxDaysUntilDue?: number;
  }): Promise<Tender[]>;
  getTender(id: number): Promise<Tender | undefined>;
  createTender(tender: InsertTender): Promise<Tender>;
  updateTender(id: number, tender: UpdateTenderRequest): Promise<Tender>;
  deleteTender(id: number): Promise<void>;
  archiveTender(id: number): Promise<Tender>;
  autoArchiveExpired(): Promise<void>;
  deleteManyIntegrators(ids: number[]): Promise<void>;
  updateManyIntegratorsTab(ids: number[], tabId: number | null): Promise<void>;
}

export class MemoryStorage implements IStorage {
  private users: Map<number, User> = new Map();
  private columns: Map<number, Column> = new Map();
  private integrators: Map<number, Integrator> = new Map();
  private tenders: Map<number, Tender> = new Map();
  private integratorTabs: Map<number, IntegratorTab> = new Map();

  private userIdCounter = 0;
  private columnIdCounter = 0;
  private integratorIdCounter = 0;
  private tenderIdCounter = 0;
  private integratorTabIdCounter = 0;

  constructor() {
    // Initialize with sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample columns
    const col1: Column = { id: 1, title: "Новые", order: 0 };
    const col2: Column = { id: 2, title: "В работе", order: 1 };
    const col3: Column = { id: 3, title: "Завершены", order: 2 };
    
    this.columns.set(1, col1);
    this.columns.set(2, col2);
    this.columns.set(3, col3);
    this.columnIdCounter = 3;

    // Create sample tenders
    const tender1: Tender = {
      id: 1,
      title: "Тендер на ремонт офиса",
      companyName: "ООО Стройка",
      cost: "500000",
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      description: "Требуется выполнить смету и ремонт офисного помещения",
      columnId: 1,
      order: 0,
      isArchived: false,
      createdAt: new Date(),
    };

    const tender2: Tender = {
      id: 2,
      title: "Поставка оборудования",
      companyName: "ООО Техсервис",
      cost: "250000",
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      description: "Закупка компьютерного оборудования для офиса",
      columnId: 2,
      order: 0,
      isArchived: false,
      createdAt: new Date(),
    };

    this.tenders.set(1, tender1);
    this.tenders.set(2, tender2);
    this.tenderIdCounter = 2;
  }

  // Users
  async getUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async createUser(user: InsertUser): Promise<User> {
    const id = ++this.userIdCounter;
    const newUser: User = {
      ...user,
      id,
      createdAt: new Date(),
    } as User;
    this.users.set(id, newUser);
    return newUser;
  }

  async updateUser(id: number, updates: Partial<InsertUser>): Promise<User> {
    const user = this.users.get(id);
    if (!user) throw new Error("User not found");
    const updated = { ...user, ...updates };
    this.users.set(id, updated as User);
    return updated as User;
  }

  // Columns
  async getColumns(): Promise<Column[]> {
    return Array.from(this.columns.values()).sort((a, b) => a.order - b.order);
  }

  async createColumn(column: InsertColumn): Promise<Column> {
    const id = ++this.columnIdCounter;
    const newColumn: Column = {
      ...column,
      id,
    } as Column;
    this.columns.set(id, newColumn);
    return newColumn;
  }

  async updateColumn(id: number, updates: UpdateColumnRequest): Promise<Column> {
    const column = this.columns.get(id);
    if (!column) throw new Error("Column not found");
    const updated = { ...column, ...updates };
    this.columns.set(id, updated as Column);
    return updated as Column;
  }

  async deleteColumn(id: number): Promise<void> {
    this.columns.delete(id);
  }

  // Integrator Tabs
  async getIntegratorTabs(): Promise<IntegratorTab[]> {
    return Array.from(this.integratorTabs.values()).sort((a, b) => a.order - b.order);
  }

  async createIntegratorTab(tab: InsertIntegratorTab): Promise<IntegratorTab> {
    const id = ++this.integratorTabIdCounter;
    const newTab: IntegratorTab = {
      ...tab,
      id,
      createdAt: new Date(),
    } as IntegratorTab;
    this.integratorTabs.set(id, newTab);
    return newTab;
  }

  async updateIntegratorTab(id: number, updates: UpdateIntegratorTabRequest): Promise<IntegratorTab> {
    const tab = this.integratorTabs.get(id);
    if (!tab) throw new Error("Tab not found");
    const updated = { ...tab, ...updates };
    this.integratorTabs.set(id, updated as IntegratorTab);
    return updated as IntegratorTab;
  }

  async deleteIntegratorTab(id: number): Promise<void> {
    this.integratorTabs.delete(id);
  }

  // Integrators
  async getIntegrators(): Promise<Integrator[]> {
    return Array.from(this.integrators.values());
  }

  async createIntegrator(integrator: InsertIntegrator): Promise<Integrator> {
    const id = ++this.integratorIdCounter;
    const newIntegrator: Integrator = {
      ...integrator,
      id,
      createdAt: new Date(),
    } as Integrator;
    this.integrators.set(id, newIntegrator);
    return newIntegrator;
  }

  async updateIntegrator(id: number, updates: UpdateIntegratorRequest): Promise<Integrator> {
    const integrator = this.integrators.get(id);
    if (!integrator) throw new Error("Integrator not found");
    const updated = { ...integrator, ...updates };
    this.integrators.set(id, updated as Integrator);
    return updated as Integrator;
  }

  async deleteIntegrator(id: number): Promise<void> {
    this.integrators.delete(id);
  }

  // Tenders
  async getTenders(options?: {
    includeArchived?: boolean;
    search?: string;
  }): Promise<Tender[]> {
    let tenders = Array.from(this.tenders.values());
    
    // Filter archived
    if (!options?.includeArchived) {
      tenders = tenders.filter(t => !t.isArchived);
    } else {
      tenders = tenders.filter(t => t.isArchived);
    }
    
    // Filter by search text
    if (options?.search) {
      const search = options.search.toLowerCase();
      tenders = tenders.filter(t => 
        t.title.toLowerCase().includes(search) ||
        t.companyName.toLowerCase().includes(search) ||
        (t.responsiblePerson?.toLowerCase().includes(search) ?? false)
      );
    }
    
    return tenders;
  }

  async getTender(id: number): Promise<Tender | undefined> {
    return this.tenders.get(id);
  }

  async createTender(tender: InsertTender): Promise<Tender> {
    const id = ++this.tenderIdCounter;
    const newTender: Tender = {
      ...tender,
      id,
      isArchived: false,
      createdAt: new Date(),
    } as Tender;
    this.tenders.set(id, newTender);
    return newTender;
  }

  async updateTender(id: number, updates: UpdateTenderRequest): Promise<Tender> {
    const tender = this.tenders.get(id);
    if (!tender) throw new Error("Tender not found");
    const updated = { ...tender, ...updates };
    this.tenders.set(id, updated as Tender);
    return updated as Tender;
  }

  async deleteTender(id: number): Promise<void> {
    this.tenders.delete(id);
  }

  async archiveTender(id: number): Promise<Tender> {
    const tender = this.tenders.get(id);
    if (!tender) throw new Error("Tender not found");
    const archived = { ...tender, isArchived: !tender.isArchived };
    this.tenders.set(id, archived as Tender);
    return archived as Tender;
  }

  async autoArchiveExpired(): Promise<void> {
    const now = new Date();
    for (const [id, tender] of this.tenders) {
      if (tender.dueDate < now && !tender.isArchived) {
        this.tenders.set(id, { ...tender, isArchived: true });
      }
    }
  }

  async deleteManyIntegrators(ids: number[]): Promise<void> {
    for (const id of ids) {
      this.integrators.delete(id);
    }
  }

  async updateManyIntegratorsTab(ids: number[], tabId: number | null): Promise<void> {
    for (const id of ids) {
      const integrator = this.integrators.get(id);
      if (integrator) {
        this.integrators.set(id, { ...integrator, tabId });
      }
    }
  }
}
