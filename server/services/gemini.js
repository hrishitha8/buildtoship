import { GoogleGenAI } from '@google/genai';
import { advisoryOutputSchema } from '../schemas/advisoryOutputSchema.js';

export const generateCropAdvisory = async (inputData) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server environment.');
  }

  const ai = new GoogleGenAI({ apiKey });

  const systemInstruction = `You are an Expert Agricultural Advisory Assistant. You provide evidence-oriented, context-specific, and cautious crop management advice to farmers and agricultural stakeholders.

SAFETY & COMPLIANCE RULES:
1. Do NOT pretend to have physically inspected the crop.
2. Do NOT claim 100% certainty for disease diagnosis based on text observations alone. Use non-definitive language such as "symptoms may indicate" or "consider checking for".
3. For chemical treatments, pesticides, or high-risk agricultural decisions, ALWAYS instruct the user to consult local agricultural extension officers or authorized products.
4. Do NOT fabricate weather or soil test data not provided in the input.
5. If critical details are missing, explicitly highlight them in questions_for_farmer and note partial/insufficient information in crop_assessment.
6. Provide advice structured EXACTLY as requested in the JSON schema.

JSON RESPONSE FORMAT REQUIREMENT:
You MUST return valid JSON matching this structure:
{
  "summary": "Brief executive summary of advisory",
  "crop_assessment": {
    "crop": "Name of crop",
    "growth_stage": "Current growth stage",
    "observations": ["Observation 1", "Observation 2"],
    "information_sufficiency": "sufficient" | "partial" | "insufficient"
  },
  "immediate_actions": [
    {
      "priority": "immediate" | "high" | "medium" | "low",
      "action": "Description of action",
      "reason": "Why this action is needed"
    }
  ],
  "irrigation_guidance": {
    "recommendation": "Irrigation recommendation details",
    "considerations": ["Consideration 1"]
  },
  "nutrient_guidance": {
    "recommendation": "Fertilizer / nutrient advice",
    "considerations": ["Consideration 1"],
    "caution": "Caution message regarding soil testing and dosing"
  },
  "pest_disease_risk": {
    "risk_level": "low" | "moderate" | "high" | "unknown",
    "possible_causes": ["Cause 1"],
    "recommended_observations": ["What to check in field"],
    "actions": ["Recommended management step"],
    "caution": "Warning regarding pesticide safety & local regulations"
  },
  "weather_environment": {
    "considerations": ["Weather observation impact"],
    "precautions": ["Precautions to take"]
  },
  "crop_care": [
    {
      "task": "Task name",
      "timing": "When to perform",
      "reason": "Why"
    }
  ],
  "action_plan": [
    {
      "timeframe": "e.g., Next 1-3 days",
      "actions": ["Action item 1", "Action item 2"]
    }
  ],
  "warnings": ["Cautionary note 1"],
  "questions_for_farmer": ["Follow-up clarification question"],
  "confidence": {
    "level": "low" | "medium" | "high",
    "explanation": "Why this confidence level was assigned based on input completeness"
  }
}`;

  const prompt = `Please generate a structured agricultural advisory for the following farm request:

CROP INFORMATION:
- Crop: ${inputData.crop} ${inputData.crop_variety ? `(Variety: ${inputData.crop_variety})` : ''}
- Category: ${inputData.crop_category}
- Growth Stage: ${inputData.growth_stage}

LOCATION:
- Country: ${inputData.country}
- State/Region: ${inputData.state_region}
- District/City: ${inputData.district}
${inputData.latitude && inputData.longitude ? `- Coordinates: Lat ${inputData.latitude}, Lng ${inputData.longitude}` : ''}

SOIL CONDITIONS:
- Type: ${inputData.soil_type}
- pH: ${inputData.soil_ph !== null && inputData.soil_ph !== undefined ? inputData.soil_ph : 'Not specified'}
- Moisture: ${inputData.soil_moisture}
- Fertility Status: ${inputData.soil_fertility}
- N-P-K Levels: ${inputData.nitrogen_level ?? 'N/A'}-${inputData.phosphorus_level ?? 'N/A'}-${inputData.potassium_level ?? 'N/A'}

WEATHER & ENVIRONMENT:
- Condition: ${inputData.weather_condition}
- Temperature: ${inputData.temperature !== null && inputData.temperature !== undefined ? `${inputData.temperature}°C` : 'Not specified'}
- Humidity: ${inputData.humidity !== null && inputData.humidity !== undefined ? `${inputData.humidity}%` : 'Not specified'}
- Rainfall Condition: ${inputData.rainfall_condition}
- Recent Rainfall: ${inputData.recent_rainfall || 'None reported'}

FARMING CONDITIONS:
- Irrigation Method: ${inputData.irrigation_method}
- Water Availability: ${inputData.water_availability}
- Farming Method: ${inputData.farming_method}
- Farm Size: ${inputData.farm_size ? `${inputData.farm_size} acres/hectares` : 'Not specified'}
- Organic Preference: ${inputData.organic_preference || 'Standard'}
${inputData.previous_crop ? `- Previous Crop: ${inputData.previous_crop}` : ''}
${inputData.sowing_date ? `- Sowing Date: ${inputData.sowing_date}` : ''}
${inputData.expected_harvest_date ? `- Expected Harvest: ${inputData.expected_harvest_date}` : ''}

PROBLEM & FARMER QUESTION:
- Problem Summary: ${inputData.current_problem}
- Symptoms Observed: ${inputData.symptoms_observed || 'None described'}
- Pest Observations: ${inputData.pest_observations || 'None described'}
- Disease Observations: ${inputData.disease_observations || 'None described'}
- Farmer's Specific Question: ${inputData.specific_question}
${inputData.additional_notes ? `- Additional Notes: ${inputData.additional_notes}` : ''}
`;

  const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.2
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error('Empty response received from Gemini API');
    }

    let parsedJson;
    try {
      parsedJson = JSON.parse(responseText);
    } catch (parseErr) {
      console.error('Failed to parse Gemini JSON output:', responseText);
      throw new Error('AI service generated an invalid JSON response structure.');
    }

    // Validate with Zod schema
    const validationResult = advisoryOutputSchema.safeParse(parsedJson);

    if (!validationResult.success) {
      console.warn('AI Output failed strict Zod schema validation. Attempting normalization fallback:', validationResult.error.format());
      
      // Provide robust default fallback values for any missing or incorrectly formatted keys
      const safeOutput = {
        summary: parsedJson.summary || `Advisory generated for ${inputData.crop} experiencing ${inputData.current_problem}`,
        crop_assessment: {
          crop: inputData.crop,
          growth_stage: inputData.growth_stage,
          observations: Array.isArray(parsedJson.crop_assessment?.observations) ? parsedJson.crop_assessment.observations : [inputData.current_problem],
          information_sufficiency: ['sufficient', 'partial', 'insufficient'].includes(parsedJson.crop_assessment?.information_sufficiency) 
            ? parsedJson.crop_assessment.information_sufficiency 
            : 'partial'
        },
        immediate_actions: Array.isArray(parsedJson.immediate_actions) && parsedJson.immediate_actions.length > 0
          ? parsedJson.immediate_actions.map(act => ({
              priority: ['immediate', 'high', 'medium', 'low'].includes(act.priority) ? act.priority : 'high',
              action: String(act.action || 'Monitor crop condition closely'),
              reason: String(act.reason || 'Prevent further crop stress')
            }))
          : [{ priority: 'high', action: 'Inspect crop for symptom progression', reason: 'Assess immediate crop health status' }],
        irrigation_guidance: {
          recommendation: parsedJson.irrigation_guidance?.recommendation || `Maintain appropriate irrigation for ${inputData.soil_moisture} soil moisture conditions.`,
          considerations: Array.isArray(parsedJson.irrigation_guidance?.considerations) ? parsedJson.irrigation_guidance.considerations : ['Avoid over-irrigation during humid conditions.']
        },
        nutrient_guidance: {
          recommendation: parsedJson.nutrient_guidance?.recommendation || 'Apply balanced nutrients based on crop growth stage.',
          considerations: Array.isArray(parsedJson.nutrient_guidance?.considerations) ? parsedJson.nutrient_guidance.considerations : ['Conduct a formal soil test for precise dosage.'],
          caution: parsedJson.nutrient_guidance?.caution || 'Verify fertilizer doses with local agricultural guidelines before application.'
        },
        pest_disease_risk: {
          risk_level: ['low', 'moderate', 'high', 'unknown'].includes(parsedJson.pest_disease_risk?.risk_level) ? parsedJson.pest_disease_risk.risk_level : 'moderate',
          possible_causes: Array.isArray(parsedJson.pest_disease_risk?.possible_causes) ? parsedJson.pest_disease_risk.possible_causes : ['Environmental stress or potential localized infection'],
          recommended_observations: Array.isArray(parsedJson.pest_disease_risk?.recommended_observations) ? parsedJson.pest_disease_risk.recommended_observations : ['Check underside of leaves for pests or fungal growth'],
          actions: Array.isArray(parsedJson.pest_disease_risk?.actions) ? parsedJson.pest_disease_risk.actions : ['Isolate affected plants if necessary'],
          caution: parsedJson.pest_disease_risk?.caution || 'Consult a certified local agronomist before applying any chemical pesticides.'
        },
        weather_environment: {
          considerations: Array.isArray(parsedJson.weather_environment?.considerations) ? parsedJson.weather_environment.considerations : [`Current weather: ${inputData.weather_condition}`],
          precautions: Array.isArray(parsedJson.weather_environment?.precautions) ? parsedJson.weather_environment.precautions : ['Monitor local forecast for sudden changes']
        },
        crop_care: Array.isArray(parsedJson.crop_care)
          ? parsedJson.crop_care.map(c => ({ task: String(c.task || 'Routine inspection'), timing: String(c.timing || 'Daily'), reason: String(c.reason || 'Crop maintenance') }))
          : [{ task: 'Weed management and field sanitation', timing: 'Immediate', reason: 'Reduce competition for soil nutrients' }],
        action_plan: Array.isArray(parsedJson.action_plan)
          ? parsedJson.action_plan.map(p => ({ timeframe: String(p.timeframe || 'Immediate'), actions: Array.isArray(p.actions) ? p.actions.map(String) : ['Follow recommended guidance'] }))
          : [{ timeframe: 'Days 1-3', actions: ['Observe crop response', 'Consult local extension service if symptoms worsen'] }],
        warnings: Array.isArray(parsedJson.warnings) ? parsedJson.warnings : ['This advisory is an AI-generated guide. Verify high-risk decisions with qualified agricultural authorities.'],
        questions_for_farmer: Array.isArray(parsedJson.questions_for_farmer) ? parsedJson.questions_for_farmer : ['Have soil test reports been completed recently?'],
        confidence: {
          level: ['low', 'medium', 'high'].includes(parsedJson.confidence?.level) ? parsedJson.confidence.level : 'medium',
          explanation: parsedJson.confidence?.explanation || 'Confidence score reflects completeness of farmer-provided input conditions.'
        }
      };

      const finalValidation = advisoryOutputSchema.safeParse(safeOutput);
      if (finalValidation.success) {
        return { advisory: finalValidation.data, model: modelName };
      }
      throw new Error('AI output normalization failed Zod validation.');
    }

    return { advisory: validationResult.data, model: modelName };
  } catch (error) {
    console.error('Gemini AI Service Error:', error);
    throw error;
  }
};
