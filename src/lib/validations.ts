import { z } from 'zod';

// Email validation schema
export const emailSchema = z
  .string()
  .trim()
  .min(1, { message: 'Email is required' })
  .email({ message: 'Please enter a valid email address' })
  .max(255, { message: 'Email must be less than 255 characters' });

// Password validation schema with strength requirements
export const passwordSchema = z
  .string()
  .min(8, { message: 'Password must be at least 8 characters' })
  .max(128, { message: 'Password must be less than 128 characters' })
  .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
  .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
  .regex(/[0-9]/, { message: 'Password must contain at least one number' });

// Name validation schema
export const nameSchema = z
  .string()
  .trim()
  .min(2, { message: 'Name must be at least 2 characters' })
  .max(100, { message: 'Name must be less than 100 characters' })
  .regex(/^[a-zA-Z\s\-'.]+$/, { message: 'Name can only contain letters, spaces, hyphens, apostrophes, and periods' });

// Phone validation schema (Indian format: 10 digits)
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, { message: 'Phone must be 10 digits starting with 6-9 (format: 9876543210)' });

// Medical/Pharmacy License number validation schema (format: MH/YYYY/NNNNNN)
export const licenseNumberSchema = z
  .string()
  .trim()
  .regex(/^[A-Z]{2}\/\d{4}\/\d{6}$/, { message: 'License format: XX/YYYY/NNNNNN (e.g., MH/2025/123456)' });

// Generic text field schema
export const textFieldSchema = (fieldName: string, minLength = 2, maxLength = 200) =>
  z
    .string()
    .trim()
    .min(minLength, { message: `${fieldName} must be at least ${minLength} characters` })
    .max(maxLength, { message: `${fieldName} must be less than ${maxLength} characters` });

// Address validation schema
export const addressSchema = z
  .string()
  .trim()
  .min(10, { message: 'Address must be at least 10 characters' })
  .max(300, { message: 'Address must be less than 300 characters' });

// Login form schema
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, { message: 'Password is required' }),
});

// Signup base schema
export const signupBaseSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  name: nameSchema,
  phone: phoneSchema,
});

// Patient signup schema
export const patientSignupSchema = signupBaseSchema;

// Doctor signup schema
export const doctorSignupSchema = signupBaseSchema.extend({
  specialization: textFieldSchema('Specialization', 2, 100),
  licenseNumber: licenseNumberSchema,
  hospitalName: textFieldSchema('Hospital name', 0, 200).optional().or(z.literal('')),
});

// Pharmacy signup schema
export const pharmacySignupSchema = signupBaseSchema.extend({
  pharmacyName: textFieldSchema('Pharmacy name', 2, 150),
  licenseNumber: licenseNumberSchema,
  address: addressSchema,
});

// Admin signup schema
export const adminSignupSchema = signupBaseSchema;

// Health ID validation (format: HID-YYYY-NNNNNN, e.g., HID-2026-883673)
export const healthIdSchema = z
  .string()
  .trim()
  .regex(/^HID-\d{4}-\d{6}$/, { message: 'Patient ID format: HID-YYYY-NNNNNN (e.g., HID-2026-883673)' });

// Search query validation (general purpose)
export const searchQuerySchema = z
  .string()
  .trim()
  .max(200, { message: 'Search query must be less than 200 characters' })
  .refine(
    (val) => !/<script|javascript:|on\w+=/i.test(val),
    { message: 'Invalid characters in search query' }
  );

// Type exports for form data
export type LoginFormData = z.infer<typeof loginSchema>;
export type PatientSignupData = z.infer<typeof patientSignupSchema>;
export type DoctorSignupData = z.infer<typeof doctorSignupSchema>;
export type PharmacySignupData = z.infer<typeof pharmacySignupSchema>;
export type AdminSignupData = z.infer<typeof adminSignupSchema>;
