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
    const includeArchived = req.query.archived === 'true';
    const data = await storage.getTenders(includeArchived);
    res.json(data);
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

  app.post(api.tenders.archive.path, async (req, res) => {
    try {
      const tender = await storage.archiveTender(Number(req.params.id));
      res.json(tender);
    } catch (err) {
      res.status(404).json({ message: "Tender not found" });
    }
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

  // --- Integrators ---
  app.get(api.integrators.list.path, async (req, res) => {
    const data = await storage.getIntegrators();
    res.json(data);
  });

  app.post(api.integrators.create.path, async (req, res) => {
    try {
      const input = api.integrators.create.input.parse(req.body);
      const item = await storage.createIntegrator(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.put(api.integrators.update.path, async (req, res) => {
    try {
      const input = api.integrators.update.input.parse(req.body);
      const item = await storage.updateIntegrator(Number(req.params.id), input);
      res.json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete(api.integrators.delete.path, async (req, res) => {
    await storage.deleteIntegrator(Number(req.params.id));
    res.status(204).end();
  });

  // --- Integrator Tabs ---
  app.get(api.integratorTabs.list.path, async (req, res) => {
    const data = await storage.getIntegratorTabs();
    res.json(data);
  });

  app.post(api.integratorTabs.create.path, async (req, res) => {
    try {
      const input = api.integratorTabs.create.input.parse(req.body);
      const item = await storage.createIntegratorTab(input);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.put(api.integratorTabs.update.path, async (req, res) => {
    try {
      const input = api.integratorTabs.update.input.parse(req.body);
      const item = await storage.updateIntegratorTab(Number(req.params.id), input);
      res.json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.delete(api.integratorTabs.delete.path, async (req, res) => {
    await storage.deleteIntegratorTab(Number(req.params.id));
    res.status(204).end();
  });

  // Auto-archive task
  setInterval(() => {
    storage.autoArchiveExpired();
  }, 1000 * 60 * 60); // Every hour

  return httpServer;
}