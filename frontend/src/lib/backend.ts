// src/lib/backend.ts
export interface AuthAPI {
  Login(email: string, password: string): Promise<boolean>;
  Register(email: string, password: string): Promise<void>;
  ForgotPassword(email: string): Promise<string>;
}
