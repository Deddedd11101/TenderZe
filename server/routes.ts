import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // --- Tenders ---
  app.get(api.tenders.list.path, async (req, res) => {
    const data = await storage.getTenders();
    res.json(data);
  });
  
  app.get(api.tenders.get.path, async (req, res) => {
    const tender = await storage.getTender(Number(req.params.id));
    if (!tender) {
      return res.status(404).json({ message: "Not found" });
    }
    res.json(tender);
  });

  app.post(api.tenders.create.path, async (req, res) => {
    try {
      const input = api.tenders.create.input.extend({
        dueDate: z.coerce.date(),
      }).parse(req.body);
      const tender = await storage.createTender(input);
      res.status(201).json(tender);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.put(api.tenders.update.path, async (req, res) => {
    try {
      const input = api.tenders.update.input.extend({
        dueDate: z.coerce.date().optional(),
      }).parse(req.body);
      const tender = await storage.updateTender(Number(req.params.id), input);
      res.json(tender);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete(api.tenders.delete.path, async (req, res) => {
    await storage.deleteTender(Number(req.params.id));
    res.status(204).end();
  });

  // --- Columns ---
  app.get(api.columns.list.path, async (req, res) => {
    const data = await storage.getColumns();
    res.json(data);
  });

  app.post(api.columns.create.path, async (req, res) => {
    try {
      const input = api.columns.create.input.parse(req.body);
      const col = await storage.createColumn(input);
      res.status(201).json(col);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.put(api.columns.update.path, async (req, res) => {
    try {
      const input = api.columns.update.input.parse(req.body);
      const col = await storage.updateColumn(Number(req.params.id), input);
      res.json(col);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete(api.columns.delete.path, async (req, res) => {
    await storage.deleteColumn(Number(req.params.id));
    res.status(204).end();
  });

  // --- Customers ---
  app.get(api.customers.list.path, async (req, res) => {
    const data = await storage.getCustomers();
    res.json(data);
  });

  app.post(api.customers.create.path, async (req, res) => {
    try {
      const input = api.customers.create.input.parse(req.body);
      const cust = await storage.createCustomer(input);
      res.status(201).json(cust);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.put(api.customers.update.path, async (req, res) => {
    try {
      const input = api.customers.update.input.parse(req.body);
      const cust = await storage.updateCustomer(Number(req.params.id), input);
      res.json(cust);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete(api.customers.delete.path, async (req, res) => {
    await storage.deleteCustomer(Number(req.params.id));
    res.status(204).end();
  });

  // --- SEEDING ---
  async function seedDatabase() {
    try {
      const existing = await storage.getColumns();
      if (existing.length === 0) {
        const cols = ["Новые", "В работе", "Отложенные", "Архив"];
        let colIds = [];
        for (let i = 0; i < cols.length; i++) {
          const c = await storage.createColumn({ title: cols[i], order: i });
          colIds.push(c.id);
        }
        
        const c1 = await storage.createCustomer({ name: "ООО 'Ромашка'" });
        const c2 = await storage.createCustomer({ name: "ПАО 'Газпром'" });

        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 8);
        
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);

        await storage.createTender({
          title: "Поставка канцелярии",
          customerId: c1.id,
          columnId: colIds[0],
          order: 0,
          dueDate: nextWeek,
          description: "Нужно много ручек и бумаги",
        });

        await storage.createTender({
          title: "Разработка сайта",
          customerId: c2.id,
          columnId: colIds[1],
          order: 0,
          dueDate: tomorrow,
          description: "Корпоративный портал",
        });

        await storage.createTender({
          title: "Закупка ПО",
          customerId: c1.id,
          columnId: colIds[2],
          order: 0,
          dueDate: yesterday,
          description: "Лицензии на антивирус",
        });
      }
    } catch (e) {
      console.error("Failed to seed database:", e);
    }
  }

  // Run seeding asynchronously
  seedDatabase();

  return httpServer;
}