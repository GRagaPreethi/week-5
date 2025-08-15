import { z } from "zod";

export const insertTaskSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  status: z.enum(["pending", "completed"]).default("pending"),
  dueDate: z.string().min(1, "Due date is required"),
  userId: z.string().min(1, "User ID is required"),
});

export const updateTaskSchema = insertTaskSchema.partial().extend({
  id: z.string().min(1, "Task ID is required"),
});

export const taskSchema = insertTaskSchema.extend({
  id: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const userSchema = z.object({
  id: z.string(),
  email: z.string().email(),
  displayName: z.string().optional(),
  createdAt: z.string(),
});

export type InsertTask = z.infer<typeof insertTaskSchema>;
export type UpdateTask = z.infer<typeof updateTaskSchema>;
export type Task = z.infer<typeof taskSchema>;
export type User = z.infer<typeof userSchema>;
