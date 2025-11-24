export interface User {
  id: string;
  username: string;
}

export interface Calculation {
  id: string;
  startNumber: number;
  userId: string;
  createdAt: string;
  user: User;
  operations: Operation[];
}

export interface Operation {
  id: string;
  calculationId: string;
  parentId: string | null;
  userId: string;
  operationType: "add" | "subtract" | "multiply" | "divide";
  rightOperand: number;
  result: number;
  createdAt: string;
  user: User;
  children?: Operation[];
}

export interface AuthResponse {
  token: string;
  user: User;
}
