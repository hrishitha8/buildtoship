import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '../utils/api';
import {
  CROP_CATEGORIES,
  GROWTH_STAGES,
  SOIL_TYPES,
  SOIL_MOISTURE_OPTIONS,
  SOIL_FERTILITY_OPTIONS,
  WEATHER_CONDITIONS,
  RAINFALL_CONDITIONS,
  IRRIGATION_METHODS,
  WATER_AVAILABILITY_OPTIONS,
  FARMING_METHODS
} from '../utils/constants';
import { Sprout, MapPin, Thermometer, Droplets, AlertCircle, Send, Sparkles, HelpCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';

// Frontend Zod validation schema matching backend specifications
const formSchema = z.object({
  // Crop Info
  crop: z.string().trim().min(1, 'Crop name is required').max(100, 'Crop name too long'),
  crop_variety: z.string().trim().max(100).optional(),
  crop_category: z.string().min(1, 'Please select a crop category'),
  growth_stage: z.string().min(1, 'Please select a growth stage'),

  // Location
  country: z.string().trim().min(1, 'Country is required'),
  state_region: z.string().trim().min(1, 'State or region is required'),
  district: z.string().trim().min(1, 'District or city is required'),
  latitude: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(-90).max(90).optional()),
  longitude: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(-180).max(180).optional()),

  // Soil
  soil_type: z.string().min(1, 'Please select soil type'),
  soil_ph: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(0, 'pH must be >= 0').max(14, 'pH must be <= 14').optional()),
  soil_moisture: z.string().min(1, 'Please select soil moisture'),
  soil_fertility: z.string().min(1, 'Please select soil fertility status'),
  nitrogen_level: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(0).optional()),
  phosphorus_level: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(0).optional()),
  potassium_level: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(0).optional()),

  // Weather
  weather_condition: z.string().min(1, 'Please select current weather condition'),
  temperature: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(-50).max(65).optional()),
  humidity: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(0).max(100).optional()),
  rainfall_condition: z.string().min(1, 'Please select rainfall condition'),
  recent_rainfall: z.string().trim().optional(),

  // Farming Conditions
  irrigation_method: z.string().min(1, 'Please select irrigation method'),
  water_availability: z.string().min(1, 'Please select water availability'),
  previous_crop: z.string().trim().optional(),
  sowing_date: z.string().optional(),
  expected_harvest_date: z.string().optional(),

  // Context
  farming_method: z.string().min(1, 'Please select farming method'),
  farm_size: z.preprocess((v) => (v === '' || v === null ? undefined : Number(v)), z.number().min(0, 'Farm size cannot be negative').optional()),
  organic_preference: z.string().trim().optional(),

  // Problem Description
  current_problem: z.string().trim().min(1, 'Current problem description is required').max(2000),
  symptoms_observed: z.string().trim().max(2000).optional(),
  pest_observations: z.string().trim().max(2000).optional(),
  disease_observations: z.string().trim().max(2000).optional(),
  specific_question: z.string().trim().min(1, 'Specific question for AI advisor is required').max(1000),
  additional_notes: z.string().trim().max(2000).optional()
});

export default function NewAdvisoryPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [errorDetails, setErrorDetails] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      country: 'India',
      soil_type: 'Loamy',
      soil_moisture: 'Optimal / Adequate',
      soil_fertility: 'Moderate / Average',
      weather_condition: 'Sunny / Clear',
      rainfall_condition: 'Moderate / Normal',
      irrigation_method: 'Drip',
      water_availability: 'Adequate',
      farming_method: 'Conventional',
      crop_category: 'Vegetables',
      growth_stage: 'Vegetative growth'
    }
  });

  const onSubmit = async (data) => {
    setSubmitting(true);
    setErrorMsg('');
    setErrorDetails([]);

    try {
      const response = await api.createAdvisory(data);
      if (response && response.advisory) {
        navigate(`/advisories/${response.advisory.id}`);
      } else {
        throw new Error('Unexpected empty response from server.');
      }
    } catch (err) {
      console.error('Failed to submit crop advisory form:', err);
      setErrorMsg(err.message || 'Failed to generate advisory.');
      if (err.data && err.data.details) {
        setErrorDetails(err.data.details);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
        <div className="flex items-center space-x-2 text-agri-700 font-semibold text-xs uppercase tracking-wider">
          <Sparkles className="w-4 h-4 text-agri-500" />
          <span>Google Gemini AI Engine</span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Create Crop Advisory Request</h1>
        <p className="text-xs text-slate-500 leading-relaxed">
          Provide your current farm, soil, weather, and crop observation details to receive a personalized, priority-ranked advisory.
        </p>
      </div>

      <ErrorAlert message={errorMsg} details={errorDetails} onClose={() => setErrorMsg('')} />

      {submitting ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-6">
          <LoadingSpinner size="lg" message="Analyzing your crop conditions, processing soil & weather parameters, and preparing your AI advisory..." />
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Please wait while Google Gemini synthesizes evidence-based recommendations for your crop.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          
          {/* SECTION 1: CROP INFORMATION */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 text-emerald-900 border-b border-slate-100 pb-3">
              <Sprout className="w-5 h-5 text-agri-600" />
              <h2 className="text-lg font-bold">1. Crop Information</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Crop Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Tomato, Rice, Cotton, Wheat"
                  {...register('crop')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.crop && <p className="text-xs text-rose-600 mt-1">{errors.crop.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Crop Variety <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Hybrid Arka Rakshak, IR64"
                  {...register('crop_variety')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Crop Category <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('crop_category')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {CROP_CATEGORIES.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.crop_category && <p className="text-xs text-rose-600 mt-1">{errors.crop_category.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Growth Stage <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('growth_stage')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {GROWTH_STAGES.map(stage => (
                    <option key={stage} value={stage}>{stage}</option>
                  ))}
                </select>
                {errors.growth_stage && <p className="text-xs text-rose-600 mt-1">{errors.growth_stage.message}</p>}
              </div>
            </div>
          </div>

          {/* SECTION 2: LOCATION */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 text-emerald-900 border-b border-slate-100 pb-3">
              <MapPin className="w-5 h-5 text-agri-600" />
              <h2 className="text-lg font-bold">2. Location</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Country <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. India, Kenya, USA"
                  {...register('country')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.country && <p className="text-xs text-rose-600 mt-1">{errors.country.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  State / Region <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Maharashtra, Punjab"
                  {...register('state_region')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.state_region && <p className="text-xs text-rose-600 mt-1">{errors.state_region.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  District / City <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Nashik, Ludhiana"
                  {...register('district')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.district && <p className="text-xs text-rose-600 mt-1">{errors.district.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Latitude <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 19.9975"
                  {...register('latitude')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.latitude && <p className="text-xs text-rose-600 mt-1">{errors.latitude.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Longitude <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  step="any"
                  placeholder="e.g. 73.7898"
                  {...register('longitude')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.longitude && <p className="text-xs text-rose-600 mt-1">{errors.longitude.message}</p>}
              </div>
            </div>
          </div>

          {/* SECTION 3: SOIL DETAILS */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 text-emerald-900 border-b border-slate-100 pb-3">
              <Droplets className="w-5 h-5 text-agri-600" />
              <h2 className="text-lg font-bold">3. Soil Details</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Soil Type <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('soil_type')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {SOIL_TYPES.map(st => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Soil pH (0-14) <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 6.5"
                  {...register('soil_ph')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.soil_ph && <p className="text-xs text-rose-600 mt-1">{errors.soil_ph.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Soil Moisture Status <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('soil_moisture')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {SOIL_MOISTURE_OPTIONS.map(sm => (
                    <option key={sm} value={sm}>{sm}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Soil Fertility <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('soil_fertility')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {SOIL_FERTILITY_OPTIONS.map(sf => (
                    <option key={sf} value={sf}>{sf}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nitrogen N (kg/ha) <span className="text-slate-400 font-normal">(Opt)</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 180"
                  {...register('nitrogen_level')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phosphorus P (kg/ha) <span className="text-slate-400 font-normal">(Opt)</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 45"
                  {...register('phosphorus_level')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Potassium K (kg/ha) <span className="text-slate-400 font-normal">(Opt)</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 120"
                  {...register('potassium_level')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
              </div>
            </div>
          </div>

          {/* SECTION 4: WEATHER & ENVIRONMENT */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 text-emerald-900 border-b border-slate-100 pb-3">
              <Thermometer className="w-5 h-5 text-agri-600" />
              <h2 className="text-lg font-bold">4. Weather & Environment</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Current Weather <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('weather_condition')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {WEATHER_CONDITIONS.map(wc => (
                    <option key={wc} value={wc}>{wc}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Temperature (°C) <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 28"
                  {...register('temperature')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.temperature && <p className="text-xs text-rose-600 mt-1">{errors.temperature.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Humidity (%) <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  placeholder="e.g. 75"
                  {...register('humidity')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.humidity && <p className="text-xs text-rose-600 mt-1">{errors.humidity.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Rainfall Condition <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('rainfall_condition')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {RAINFALL_CONDITIONS.map(rc => (
                    <option key={rc} value={rc}>{rc}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Recent Rainfall Details <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Heavy shower 2 days ago (approx 40mm)"
                  {...register('recent_rainfall')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
              </div>
            </div>
          </div>

          {/* SECTION 5: FARMING CONDITIONS */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 text-emerald-900 border-b border-slate-100 pb-3">
              <Sprout className="w-5 h-5 text-agri-600" />
              <h2 className="text-lg font-bold">5. Farming Conditions & Management</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Irrigation Method <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('irrigation_method')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {IRRIGATION_METHODS.map(im => (
                    <option key={im} value={im}>{im}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Water Availability <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('water_availability')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {WATER_AVAILABILITY_OPTIONS.map(wa => (
                    <option key={wa} value={wa}>{wa}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Farming Method <span className="text-rose-500">*</span>
                </label>
                <select
                  {...register('farming_method')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500 bg-white"
                >
                  {FARMING_METHODS.map(fm => (
                    <option key={fm} value={fm}>{fm}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Farm Size (Acres/Hectares) <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="e.g. 2.5"
                  {...register('farm_size')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.farm_size && <p className="text-xs text-rose-600 mt-1">{errors.farm_size.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Previous Crop <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Legumes, Mustard"
                  {...register('previous_crop')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sowing Date <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="date"
                  {...register('sowing_date')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Expected Harvest Date <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="date"
                  {...register('expected_harvest_date')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
              </div>
            </div>
          </div>

          {/* SECTION 6: PROBLEM DESCRIPTION & QUESTION */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center space-x-2 text-emerald-900 border-b border-slate-100 pb-3">
              <AlertCircle className="w-5 h-5 text-agri-600" />
              <h2 className="text-lg font-bold">6. Problem Symptoms & Farmer Question</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Current Crop Problem Summary <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows="3"
                  placeholder="Describe main problem (e.g. Yellow leaves with brown concentric spots starting from bottom foliage, severe leaf drop after continuous rain)."
                  {...register('current_problem')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.current_problem && <p className="text-xs text-rose-600 mt-1">{errors.current_problem.message}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Symptoms Observed <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows="2"
                    placeholder="e.g. Wilting during daytime, yellowing veins"
                    {...register('symptoms_observed')}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pest Observations <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows="2"
                    placeholder="e.g. Whiteflies under leaves, stem borer holes"
                    {...register('pest_observations')}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Disease Observations <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows="2"
                    placeholder="e.g. White powdery coating on stems"
                    {...register('disease_observations')}
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Specific Question for the AI Advisor <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. What immediate step can I take to stop leaf drop, and should I adjust fertilizer dosing?"
                  {...register('specific_question')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
                {errors.specific_question && <p className="text-xs text-rose-600 mt-1">{errors.specific_question.message}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Additional Context / Notes <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <textarea
                  rows="2"
                  placeholder="Any extra context (e.g. Organic farmer preference, previous fertilizer applied last week)."
                  {...register('additional_notes')}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
                />
              </div>
            </div>
          </div>

          {/* Submit Action CTA */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 px-6 rounded-2xl bg-agri-500 hover:bg-agri-400 text-emerald-950 font-extrabold text-base shadow-lg transition-all flex items-center justify-center space-x-2 transform hover:-translate-y-0.5"
            >
              <Sparkles className="w-5 h-5" />
              <span>Generate AI Crop Advisory</span>
            </button>
          </div>

        </form>
      )}

    </div>
  );
}
