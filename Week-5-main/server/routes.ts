import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { authenticateToken, AuthenticatedRequest } from "./middleware/auth";
import { insertTaskSchema, updateTaskSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all tasks for authenticated user
  app.get("/api/tasks", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const tasks = await storage.getTasksByUserId(req.user!.uid);
      res.json(tasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  // Create a new task
  app.post("/api/tasks", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const taskData = insertTaskSchema.parse({
        ...req.body,
        userId: req.user!.uid,
      });
      
      const task = await storage.createTask(taskData);
      res.status(201).json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid task data", errors: error.errors });
      } else {
        console.error('Error creating task:', error);
        res.status(500).json({ message: "Failed to create task" });
      }
    }
  });

  // Update a task
  app.put("/api/tasks/:id", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const taskId = req.params.id;
      const updateData = updateTaskSchema.parse({
        ...req.body,
        id: taskId,
      });

      // Verify task ownership
      const existingTask = await storage.getTaskById(taskId);
      if (!existingTask) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      if (existingTask.userId !== req.user!.uid) {
        return res.status(403).json({ message: "Access denied" });
      }

      const task = await storage.updateTask(updateData);
      res.json(task);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid task data", errors: error.errors });
      } else {
        console.error('Error updating task:', error);
        res.status(500).json({ message: "Failed to update task" });
      }
    }
  });

  // Delete a task
  app.delete("/api/tasks/:id", authenticateToken, async (req: AuthenticatedRequest, res) => {
    try {
      const taskId = req.params.id;

      // Verify task ownership
      const existingTask = await storage.getTaskById(taskId);
      if (!existingTask) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      if (existingTask.userId !== req.user!.uid) {
        return res.status(403).json({ message: "Access denied" });
      }

      await storage.deleteTask(taskId);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting task:', error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
