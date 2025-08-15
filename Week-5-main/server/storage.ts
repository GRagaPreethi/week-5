import { type Task, type InsertTask, type UpdateTask } from "@shared/schema";
import { db } from "./services/firebase";
import { randomUUID } from "crypto";

export interface IStorage {
  getTasksByUserId(userId: string): Promise<Task[]>;
  getTaskById(id: string): Promise<Task | undefined>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(task: UpdateTask): Promise<Task>;
  deleteTask(id: string): Promise<void>;
}

export class FirebaseStorage implements IStorage {
  private tasksCollection = db.collection('tasks');

  async getTasksByUserId(userId: string): Promise<Task[]> {
    try {
      const snapshot = await this.tasksCollection
        .where('userId', '==', userId)
        .get();

      const tasks = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Task[];

      // Sort by createdAt in JavaScript instead of Firestore to avoid index requirements
      return tasks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (error) {
      console.error('Error getting tasks by user ID:', error);
      throw error;
    }
  }

  async getTaskById(id: string): Promise<Task | undefined> {
    try {
      const doc = await this.tasksCollection.doc(id).get();
      
      if (!doc.exists) {
        return undefined;
      }

      return {
        id: doc.id,
        ...doc.data()
      } as Task;
    } catch (error) {
      console.error('Error getting task by ID:', error);
      throw error;
    }
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    try {
      const id = randomUUID();
      const now = new Date().toISOString();
      
      const task: Task = {
        ...insertTask,
        id,
        createdAt: now,
        updatedAt: now,
      };

      await this.tasksCollection.doc(id).set({
        title: task.title,
        description: task.description,
        status: task.status,
        dueDate: task.dueDate,
        userId: task.userId,
        createdAt: task.createdAt,
        updatedAt: task.updatedAt,
      });

      return task;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  }

  async updateTask(updateTask: UpdateTask): Promise<Task> {
    try {
      const { id, ...updateData } = updateTask;
      const now = new Date().toISOString();

      const updateObject = {
        ...updateData,
        updatedAt: now,
      };

      await this.tasksCollection.doc(id).update(updateObject);

      const updatedDoc = await this.tasksCollection.doc(id).get();
      
      return {
        id: updatedDoc.id,
        ...updatedDoc.data()
      } as Task;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  }

  async deleteTask(id: string): Promise<void> {
    try {
      await this.tasksCollection.doc(id).delete();
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  }
}

export const storage = new FirebaseStorage();
