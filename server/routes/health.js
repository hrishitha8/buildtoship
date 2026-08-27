import express from 'express';

const router = express.Router();

router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'AI-Powered Agriculture Crop Advisory Assistant API',
    timestamp: new Date().toISOString(),
    env: {
      supabaseConfigured: Boolean(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY)
    }
  });
});

export default router;
