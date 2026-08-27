import { z } from 'zod';

export const advisoryInputSchema = z.object({
  // Crop Information
  crop: z.string().trim().min(1, 'Crop name is required').max(100, 'Crop name too long'),
  crop_variety: z.string().trim().max(100).optional().nullable(),
  crop_category: z.string().trim().min(1, 'Crop category is required').max(50),
  growth_stage: z.string().trim().min(1, 'Growth stage is required').max(50),

  // Location
  country: z.string().trim().min(1, 'Country is required').max(100),
  state_region: z.string().trim().min(1, 'State/Region is required').max(150),
  district: z.string().trim().min(1, 'District is required').max(150),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),

  // Soil Details
  soil_type: z.string().trim().min(1, 'Soil type is required'),
  soil_ph: z.number().min(0, 'Soil pH must be >= 0').max(14, 'Soil pH must be <= 14').optional().nullable(),
  soil_moisture: z.string().trim().min(1, 'Soil moisture status is required'),
  soil_fertility: z.string().trim().min(1, 'Soil fertility status is required'),
  nitrogen_level: z.number().min(0).optional().nullable(),
  phosphorus_level: z.number().min(0).optional().nullable(),
  potassium_level: z.number().min(0).optional().nullable(),

  // Weather & Environment
  weather_condition: z.string().trim().min(1, 'Weather condition is required'),
  temperature: z.number().min(-50, 'Invalid temperature').max(65, 'Invalid temperature').optional().nullable(),
  humidity: z.number().min(0, 'Humidity must be >= 0').max(100, 'Humidity must be <= 100').optional().nullable(),
  rainfall_condition: z.string().trim().min(1, 'Rainfall condition is required'),
  recent_rainfall: z.string().trim().optional().nullable(),

  // Farming Conditions
  irrigation_method: z.string().trim().min(1, 'Irrigation method is required'),
  water_availability: z.string().trim().min(1, 'Water availability is required'),
  previous_crop: z.string().trim().optional().nullable(),
  sowing_date: z.string().trim().optional().nullable(),
  expected_harvest_date: z.string().trim().optional().nullable(),

  // Farming Context
  farming_method: z.string().trim().min(1, 'Farming method is required'),
  farm_size: z.number().min(0, 'Farm size cannot be negative').optional().nullable(),
  organic_preference: z.string().trim().optional().nullable(),

  // Problem Description
  current_problem: z.string().trim().min(1, 'Current problem description is required').max(2000),
  symptoms_observed: z.string().trim().max(2000).optional().nullable(),
  pest_observations: z.string().trim().max(2000).optional().nullable(),
  disease_observations: z.string().trim().max(2000).optional().nullable(),
  specific_question: z.string().trim().min(1, 'Specific question for the advisor is required').max(1000),
  additional_notes: z.string().trim().max(2000).optional().nullable()
});
