import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { advisoryInputSchema } from '../schemas/advisoryInputSchema.js';
import { generateCropAdvisory } from '../services/gemini.js';
import { supabase } from '../config/supabase.js';

const router = express.Router();

// POST /api/advisories - Create new advisory request & process via Gemini AI
router.post('/', requireAuth, validateBody(advisoryInputSchema), async (req, res) => {
  try {
    const userId = req.user.id;
    const inputData = req.validatedData;

    // 1. Generate Structured AI Advisory using Gemini
    let aiResponse;
    try {
      aiResponse = await generateCropAdvisory(inputData);
    } catch (aiErr) {
      console.error('Gemini AI generation failed:', aiErr);
      return res.status(502).json({
        error: 'AI Advisory Generation Failed',
        message: aiErr.message || 'Unable to generate advisory from AI service at this time. Please check input parameters or try again.'
      });
    }

    const { advisory, model } = aiResponse;

    // 2. Prepare payload for database persistence
    const advisoryRecord = {
      user_id: userId,
      
      // Crop info
      crop: inputData.crop,
      crop_variety: inputData.crop_variety || null,
      crop_category: inputData.crop_category,
      growth_stage: inputData.growth_stage,

      // Location
      country: inputData.country,
      state_region: inputData.state_region,
      district: inputData.district,
      latitude: inputData.latitude || null,
      longitude: inputData.longitude || null,

      // Soil
      soil_type: inputData.soil_type,
      soil_ph: inputData.soil_ph ?? null,
      soil_moisture: inputData.soil_moisture,
      soil_fertility: inputData.soil_fertility,
      nitrogen_level: inputData.nitrogen_level ?? null,
      phosphorus_level: inputData.phosphorus_level ?? null,
      potassium_level: inputData.potassium_level ?? null,

      // Weather
      weather_condition: inputData.weather_condition,
      temperature: inputData.temperature ?? null,
      humidity: inputData.humidity ?? null,
      rainfall_condition: inputData.rainfall_condition,
      recent_rainfall: inputData.recent_rainfall || null,

      // Farming Conditions
      irrigation_method: inputData.irrigation_method,
      water_availability: inputData.water_availability,
      previous_crop: inputData.previous_crop || null,
      sowing_date: inputData.sowing_date || null,
      expected_harvest_date: inputData.expected_harvest_date || null,

      // Context
      farming_method: inputData.farming_method,
      farm_size: inputData.farm_size ?? null,
      organic_preference: inputData.organic_preference || null,

      // Problem
      current_problem: inputData.current_problem,
      symptoms_observed: inputData.symptoms_observed || null,
      pest_observations: inputData.pest_observations || null,
      disease_observations: inputData.disease_observations || null,
      specific_question: inputData.specific_question,
      additional_notes: inputData.additional_notes || null,

      // AI Output Result
      advisory_result: advisory,
      ai_model: model,
      ai_confidence: advisory.confidence?.level || 'medium'
    };

    // 3. Save to Supabase PostgreSQL database
    const { data: savedRecord, error: dbError } = await supabase
      .from('advisories')
      .insert(advisoryRecord)
      .select('*')
      .single();

    if (dbError) {
      console.error('Supabase DB Insert Error:', dbError);
      return res.status(500).json({
        error: 'Database Persistence Error',
        message: 'Failed to save advisory to persistent storage.'
      });
    }

    return res.status(201).json({
      message: 'Advisory successfully generated and saved',
      advisory: savedRecord
    });
  } catch (err) {
    console.error('POST /api/advisories error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
});

// GET /api/advisories - List all advisories for authenticated user
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { search, category, limit = 50 } = req.query;

    let query = supabase
      .from('advisories')
      .select('id, crop, crop_variety, crop_category, growth_stage, country, state_region, district, current_problem, specific_question, ai_confidence, created_at', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(Number(limit));

    if (category) {
      query = query.eq('crop_category', category);
    }

    if (search) {
      const sanitizedSearch = String(search).trim();
      query = query.or(`crop.ilike.%${sanitizedSearch}%,current_problem.ilike.%${sanitizedSearch}%,district.ilike.%${sanitizedSearch}%`);
    }

    const { data: advisories, count, error } = await query;

    if (error) {
      console.error('Error fetching advisories list from Supabase:', error);
      return res.status(500).json({ error: 'Database Error', message: 'Failed to fetch advisory history' });
    }

    return res.json({
      advisories: advisories || [],
      total: count || 0
    });
  } catch (err) {
    console.error('GET /api/advisories error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
});

// GET /api/advisories/:id - Fetch single advisory detail owned by user
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const advisoryId = req.params.id;

    const { data: advisory, error } = await supabase
      .from('advisories')
      .select('*')
      .eq('id', advisoryId)
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching single advisory from Supabase:', error);
      return res.status(500).json({ error: 'Database Error', message: 'Failed to fetch advisory detail' });
    }

    if (!advisory) {
      return res.status(404).json({ error: 'Not Found', message: 'Advisory not found or access denied' });
    }

    return res.json({ advisory });
  } catch (err) {
    console.error('GET /api/advisories/:id error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
});

// DELETE /api/advisories/:id - Delete an advisory owned by user
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const advisoryId = req.params.id;

    // Verify ownership before deleting
    const { data: existing, error: findError } = await supabase
      .from('advisories')
      .select('id')
      .eq('id', advisoryId)
      .eq('user_id', userId)
      .maybeSingle();

    if (findError) {
      console.error('Error verifying advisory ownership:', findError);
      return res.status(500).json({ error: 'Database Error', message: 'Failed to verify advisory record' });
    }

    if (!existing) {
      return res.status(404).json({ error: 'Not Found', message: 'Advisory record not found or access denied' });
    }

    const { error: deleteError } = await supabase
      .from('advisories')
      .delete()
      .eq('id', advisoryId)
      .eq('user_id', userId);

    if (deleteError) {
      console.error('Error deleting advisory from Supabase:', deleteError);
      return res.status(500).json({ error: 'Database Error', message: 'Failed to delete advisory' });
    }

    return res.json({ message: 'Advisory successfully deleted', id: advisoryId });
  } catch (err) {
    console.error('DELETE /api/advisories/:id error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
});

export default router;
