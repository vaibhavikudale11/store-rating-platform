import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(20, "Name must be at least 20 characters").max(60, "Name cannot exceed 60 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(16, "Password cannot exceed 16 characters")
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+={}\[\]:;"'<>,.?/\\|`~]).*$/, "Password must contain at least 1 uppercase letter and 1 special character"),
  address: z.string().max(400, "Address cannot exceed 400 characters"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export const passwordUpdateSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string()
    .min(8, "Password must be at least 8 characters")
    .max(16, "Password cannot exceed 16 characters")
    .regex(/^(?=.*[A-Z])(?=.*[!@#$%^&*()_+={}\[\]:;"'<>,.?/\\|`~]).*$/, "Password must contain at least 1 uppercase letter and 1 special character"),
});
