import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { profileUpdateSchema } from '../schemas/profileSchema.js';
import { supabase } from '../config/supabase.js';

const router = express.Router();

// GET /api/profile - Fetch user profile
router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching profile from Supabase:', error);
      return res.status(500).json({ error: 'Database Error', message: 'Failed to fetch user profile' });
    }

    if (!profile) {
      // If profile hasn't been populated by trigger yet, return basic user auth fallback
      const defaultProfile = {
        id: userId,
        full_name: req.user.user_metadata?.full_name || req.user.email?.split('@')[0] || 'Farmer',
        email: req.user.email,
        phone: null,
        location: null,
        preferred_language: 'en',
        created_at: req.user.created_at,
        updated_at: new Date().toISOString()
      };
      return res.json({ profile: defaultProfile });
    }

    return res.json({
      profile: {
        ...profile,
        email: req.user.email
      }
    });
  } catch (err) {
    console.error('GET /api/profile error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
});

// PUT /api/profile - Update user profile
router.put('/', requireAuth, validateBody(profileUpdateSchema), async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, phone, location, preferred_language } = req.validatedData;

    const payload = {
      id: userId,
      full_name,
      phone: phone || null,
      location: location || null,
      preferred_language: preferred_language || 'en',
      updated_at: new Date().toISOString()
    };

    const { data: updatedProfile, error } = await supabase
      .from('profiles')
      .upsert(payload)
      .select('*')
      .single();

    if (error) {
      console.error('Error updating profile in Supabase:', error);
      return res.status(500).json({ error: 'Database Error', message: 'Failed to update profile' });
    }

    return res.json({
      message: 'Profile updated successfully',
      profile: {
        ...updatedProfile,
        email: req.user.email
      }
    });
  } catch (err) {
    console.error('PUT /api/profile error:', err);
    return res.status(500).json({ error: 'Internal Server Error', message: err.message });
  }
});

export default router;
