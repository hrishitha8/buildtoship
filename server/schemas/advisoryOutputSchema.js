import { z } from 'zod';

export const advisoryOutputSchema = z.object({
  summary: z.string(),

  crop_assessment: z.object({
    crop: z.string(),
    growth_stage: z.string(),
    observations: z.array(z.string()),
    information_sufficiency: z.enum(['sufficient', 'partial', 'insufficient'])
  }),

  immediate_actions: z.array(
    z.object({
      priority: z.enum(['immediate', 'high', 'medium', 'low']),
      action: z.string(),
      reason: z.string()
    })
  ),

  irrigation_guidance: z.object({
    recommendation: z.string(),
    considerations: z.array(z.string())
  }),

  nutrient_guidance: z.object({
    recommendation: z.string(),
    considerations: z.array(z.string()),
    caution: z.string()
  }),

  pest_disease_risk: z.object({
    risk_level: z.enum(['low', 'moderate', 'high', 'unknown']),
    possible_causes: z.array(z.string()),
    recommended_observations: z.array(z.string()),
    actions: z.array(z.string()),
    caution: z.string()
  }),

  weather_environment: z.object({
    considerations: z.array(z.string()),
    precautions: z.array(z.string())
  }),

  crop_care: z.array(
    z.object({
      task: z.string(),
      timing: z.string(),
      reason: z.string()
    })
  ),

  action_plan: z.array(
    z.object({
      timeframe: z.string(),
      actions: z.array(z.string())
    })
  ),

  warnings: z.array(z.string()),

  questions_for_farmer: z.array(z.string()),

  confidence: z.object({
    level: z.enum(['low', 'medium', 'high']),
    explanation: z.string()
  })
});
