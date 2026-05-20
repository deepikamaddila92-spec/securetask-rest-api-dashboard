export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  createdAt?: string;
}

export interface Task {
  _id: string;
  id?: string;
  title: string;
  description: string;
  status: "pending" | "completed";
  createdBy: {
    _id: string;
    name: string;
    email: string;
    role: "admin" | "user";
  } | null | string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  dbMode: string;
}
