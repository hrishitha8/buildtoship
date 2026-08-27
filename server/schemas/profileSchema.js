import { z } from 'zod';

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(1, 'Full name is required').max(150, 'Full name max length is 150 characters'),
  phone: z.string().trim().max(30, 'Phone number max length is 30 characters').optional().nullable(),
  location: z.string().trim().max(200, 'Location max length is 200 characters').optional().nullable(),
  preferred_language: z.string().trim().min(2).max(20).default('en')
});
