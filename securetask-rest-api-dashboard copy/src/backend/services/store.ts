import bcrypt from "bcryptjs";
import { User } from "../models/user.js";
import { Task } from "../models/task.js";
import { isDbConnected } from "../config/db.js";

// In-memory data store interfaces
export interface IUserDocument {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "admin" | "user";
  createdAt: Date;
  updatedAt: Date;
}

export interface ITaskDocument {
  _id: string;
  title: string;
  description: string;
  status: "pending" | "completed";
  createdBy: string; // User ID
  createdAt: Date;
  updatedAt: Date;
}

// In-Memory Database State
const inMemoryUsers: Map<string, IUserDocument> = new Map();
const inMemoryTasks: Map<string, ITaskDocument> = new Map();

// Helper to generate a unique string ID (similar to Mongo ObjectId strings)
function generateId(): string {
  return Math.random().toString(36).substring(2, 10) + Math.random().toString(36).substring(2, 10);
}

// Populate standard test accounts inside In-Memory Database so preview works instantly
async function bootstrapInMemoryDB() {
  const adminPassword = await bcrypt.hash("password123", 10);
  const userPassword = await bcrypt.hash("password123", 10);

  const adminId = "admin_user_id_123456";
  const userId = "standard_user_id_123456";

  // Bootstrap Admin
  inMemoryUsers.set(adminId, {
    _id: adminId,
    name: "System Administrator",
    email: "admin@example.com",
    role: "admin",
    passwordHash: adminPassword,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // Bootstrap User
  inMemoryUsers.set(userId, {
    _id: userId,
    name: "Jane Doe",
    email: "user@example.com",
    role: "user",
    passwordHash: userPassword,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // Bootstrap Tasks
  inMemoryTasks.set("task_1", {
    _id: "task_1",
    title: "Implement JWT Security Suite",
    description: "Structure middleware for cookies, stateless JWT generation, and cross-site protections.",
    status: "completed",
    createdBy: adminId,
    createdAt: new Date(Date.now() - 3600000 * 2), // 2 hours ago
    updatedAt: new Date(Date.now() - 3600000 * 2),
  });

  inMemoryTasks.set("task_2", {
    _id: "task_2",
    title: "Design Responsive dark UI Dashboard",
    description: "Utilize Tailwind CSS utility classes to design high-fidelity sidebar interfaces.",
    status: "pending",
    createdBy: adminId,
    createdAt: new Date(Date.now() - 3600000), // 1 hour ago
    updatedAt: new Date(Date.now() - 3600000),
  });

  inMemoryTasks.set("task_3", {
    _id: "task_3",
    title: "Configure MongoDB Atlas Cluster Pipeline",
    description: "Provide Mongoose model declarations and schemas with dynamic fallback triggers.",
    status: "pending",
    createdBy: userId,
    createdAt: new Date(),
    updatedAt: new Date(),
  });
}

// Trigger in-memory initial bootstrap asynchronously
bootstrapInMemoryDB();

export const DataStore = {
  // Check if server is running in mongoose mode
  isMongooseMode(): boolean {
    return isDbConnected();
  },

  // -------------------------------------------------------------------------
  // USER OPERATIONS
  // -------------------------------------------------------------------------
  async findUserById(id: string): Promise<any | null> {
    if (this.isMongooseMode()) {
      try {
        return await User.findById(id).select("-password");
      } catch (e) {
        return null;
      }
    }
    const memUser = inMemoryUsers.get(id);
    if (!memUser) return null;
    const { passwordHash, ...rest } = memUser;
    return { ...rest, id: memUser._id };
  },

  async findUserByEmail(email: string): Promise<any | null> {
    const cleanEmail = email.trim().toLowerCase();
    
    if (this.isMongooseMode()) {
      return await User.findOne({ email: cleanEmail });
    }

    for (const user of inMemoryUsers.values()) {
      if (user.email === cleanEmail) {
        // Return structured user with password for auth checking
        return {
          _id: user._id,
          id: user._id,
          name: user.name,
          email: user.email,
          password: user.passwordHash,
          role: user.role,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        };
      }
    }
    return null;
  },

  async createUser(userData: { name: string; email: string; passwordHash: string; role?: "admin" | "user" }): Promise<any> {
    const cleanEmail = userData.email.trim().toLowerCase();

    if (this.isMongooseMode()) {
      // For Mongoose, we save the pre-hashed password
      const newUser = new User({
        name: userData.name,
        email: cleanEmail,
        password: userData.passwordHash,
        role: userData.role || "user",
      });
      const saved = await newUser.save();
      const output = saved.toObject();
      delete output.password;
      return output;
    }

    const nextId = generateId();
    const newUser: IUserDocument = {
      _id: nextId,
      name: userData.name,
      email: cleanEmail,
      passwordHash: userData.passwordHash,
      role: userData.role || "user",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    inMemoryUsers.set(nextId, newUser);
    const { passwordHash, ...rest } = newUser;
    return { ...rest, id: nextId };
  },

  // -------------------------------------------------------------------------
  // TASK OPERATIONS
  // -------------------------------------------------------------------------
  async findTaskById(id: string): Promise<any | null> {
    if (this.isMongooseMode()) {
      try {
        return await Task.findById(id).populate("createdBy", "name email role");
      } catch (e) {
        return null;
      }
    }
    const memTask = inMemoryTasks.get(id);
    if (!memTask) return null;

    // Simulate Populate
    const creator = inMemoryUsers.get(memTask.createdBy);
    const populatedCreator = creator
      ? { _id: creator._id, name: creator.name, email: creator.email, role: creator.role }
      : null;

    return {
      ...memTask,
      id: memTask._id,
      createdBy: populatedCreator,
    };
  },

  async getTasks(filter: { createdBy?: string } = {}): Promise<any[]> {
    if (this.isMongooseMode()) {
      const dbQuery: any = {};
      if (filter.createdBy) {
        dbQuery.createdBy = filter.createdBy;
      }
      return await Task.find(dbQuery)
        .populate("createdBy", "name email role")
        .sort({ createdAt: -1 });
    }

    const out: any[] = [];
    for (const task of inMemoryTasks.values()) {
      if (filter.createdBy && task.createdBy !== filter.createdBy) {
        continue;
      }
      // Populate creator meta
      const creator = inMemoryUsers.get(task.createdBy);
      const populatedCreator = creator
        ? { _id: creator._id, name: creator.name, email: creator.email, role: creator.role }
        : null;

      out.push({
        ...task,
        id: task._id,
        createdBy: populatedCreator,
      });
    }

    // Sort by createdAt descending
    return out.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  },

  async createTask(taskData: { title: string; description?: string; status?: "pending" | "completed"; createdBy: string }): Promise<any> {
    if (this.isMongooseMode()) {
      const newTask = new Task({
        title: taskData.title,
        description: taskData.description || "",
        status: taskData.status || "pending",
        createdBy: taskData.createdBy,
      });
      const saved = await newTask.save();
      // Populate creator for consistent format response
      return await Task.findById(saved._id).populate("createdBy", "name email role");
    }

    const nextId = generateId();
    const newTask: ITaskDocument = {
      _id: nextId,
      title: taskData.title,
      description: taskData.description || "",
      status: taskData.status || "pending",
      createdBy: taskData.createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    inMemoryTasks.set(nextId, newTask);

    const creator = inMemoryUsers.get(taskData.createdBy);
    const populatedCreator = creator
      ? { _id: creator._id, name: creator.name, email: creator.email, role: creator.role }
      : null;

    return {
      ...newTask,
      id: nextId,
      createdBy: populatedCreator,
    };
  },

  async updateTask(id: string, updates: { title?: string; description?: string; status?: "pending" | "completed" }): Promise<any | null> {
    if (this.isMongooseMode()) {
      try {
        const updated = await Task.findByIdAndUpdate(
          id,
          { $set: updates },
          { new: true, runValidators: true }
        ).populate("createdBy", "name email role");
        return updated;
      } catch (e) {
        return null;
      }
    }

    const task = inMemoryTasks.get(id);
    if (!task) return null;

    const updatedTask: ITaskDocument = {
      ...task,
      ...updates,
      updatedAt: new Date(),
    };

    inMemoryTasks.set(id, updatedTask);

    const creator = inMemoryUsers.get(updatedTask.createdBy);
    const populatedCreator = creator
      ? { _id: creator._id, name: creator.name, email: creator.email, role: creator.role }
      : null;

    return {
      ...updatedTask,
      id,
      createdBy: populatedCreator,
    };
  },

  async deleteTask(id: string): Promise<boolean> {
    if (this.isMongooseMode()) {
      try {
        const result = await Task.findByIdAndDelete(id);
        return result !== null;
      } catch (e) {
        return false;
      }
    }

    if (inMemoryTasks.has(id)) {
      inMemoryTasks.delete(id);
      return true;
    }
    return false;
  },
};
