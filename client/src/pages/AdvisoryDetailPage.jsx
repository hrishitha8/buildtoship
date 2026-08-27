import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../utils/api';
import {
  Sprout,
  Calendar,
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Zap,
  ShieldAlert,
  CloudSun,
  FileText,
  HelpCircle,
  Clock,
  ArrowLeft,
  Trash2
} from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import Badge from '../components/Badge';
import PriorityBadge from '../components/PriorityBadge';

export default function AdvisoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [advisory, setAdvisory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showInputDetails, setShowInputDetails] = useState(false);

  useEffect(() => {
    fetchAdvisoryDetail();
  }, [id]);

  const fetchAdvisoryDetail = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await api.getAdvisoryById(id);
      if (data && data.advisory) {
        setAdvisory(data.advisory);
      } else {
        throw new Error('Advisory record not found.');
      }
    } catch (err) {
      console.error('Error fetching advisory detail:', err);
      setErrorMsg(err.message || 'Advisory record not found or access denied.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this crop advisory record?')) return;
    try {
      await api.deleteAdvisory(id);
      navigate('/advisories');
    } catch (err) {
      alert(err.message || 'Failed to delete advisory');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" message="Retrieving structured advisory report..." />
      </div>
    );
  }

  if (errorMsg || !advisory) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <ErrorAlert title="Advisory Unavailable" message={errorMsg || 'Unable to display advisory.'} />
        <Link to="/advisories" className="inline-flex items-center space-x-2 text-agri-700 font-bold text-sm">
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Advisory History</span>
        </Link>
      </div>
    );
  }

  const result = advisory.advisory_result || {};

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Bar Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/advisories"
          className="inline-flex items-center space-x-1.5 text-slate-600 hover:text-slate-900 text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Advisory History</span>
        </Link>

        <button
          onClick={handleDelete}
          className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete Advisory</span>
        </button>
      </div>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-800/80 pb-4">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-agri-500 text-emerald-950 uppercase tracking-wider">
              {advisory.crop_category}
            </span>
            <span className="text-xs text-emerald-300 font-mono">
              Stage: {advisory.growth_stage}
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <Badge variant={result.confidence?.level === 'high' ? 'success' : 'warning'}>
              Confidence: {result.confidence?.level?.toUpperCase() || advisory.ai_confidence?.toUpperCase()}
            </Badge>
            <Badge variant={result.crop_assessment?.information_sufficiency === 'sufficient' ? 'success' : 'info'}>
              Sufficiency: {result.crop_assessment?.information_sufficiency?.toUpperCase() || 'PARTIAL'}
            </Badge>
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {advisory.crop} {advisory.crop_variety ? `(${advisory.crop_variety})` : ''} Advisory
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-emerald-200 mt-2">
            <span className="flex items-center space-x-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>{advisory.district}, {advisory.state_region}, {advisory.country}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <span>Generated on {new Date(advisory.created_at).toLocaleString()}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Executive Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-3">
        <div className="flex items-center space-x-2 text-emerald-900 border-b border-slate-100 pb-3">
          <FileText className="w-5 h-5 text-agri-600" />
          <h2 className="text-lg font-bold">Executive Summary</h2>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          {result.summary || 'Summary not available.'}
        </p>

        {result.confidence?.explanation && (
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Confidence Analysis: </span>
            {result.confidence.explanation}
          </div>
        )}
      </div>

      {/* Immediate Priority Actions */}
      {Array.isArray(result.immediate_actions) && result.immediate_actions.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center space-x-2 text-slate-900">
            <Zap className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl font-bold tracking-tight">Immediate Priority Actions</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {result.immediate_actions.map((act, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <PriorityBadge priority={act.priority} />
                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{act.action}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{act.reason}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Guidance Grid: Irrigation & Nutrient */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Irrigation Guidance */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-sky-900 border-b border-slate-100 pb-3">
            <Droplets className="w-5 h-5 text-sky-600" />
            <h2 className="text-lg font-bold">Irrigation Guidance</h2>
          </div>

          <p className="text-xs font-semibold text-slate-800 bg-sky-50 p-3 rounded-xl border border-sky-100">
            {result.irrigation_guidance?.recommendation || 'No specific irrigation recommendation.'}
          </p>

          {Array.isArray(result.irrigation_guidance?.considerations) && result.irrigation_guidance.considerations.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700 block">Considerations:</span>
              <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                {result.irrigation_guidance.considerations.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Nutrient Guidance */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-emerald-900 border-b border-slate-100 pb-3">
            <Sprout className="w-5 h-5 text-agri-600" />
            <h2 className="text-lg font-bold">Nutrient & Soil Fertility</h2>
          </div>

          <p className="text-xs font-semibold text-slate-800 bg-emerald-50 p-3 rounded-xl border border-emerald-100">
            {result.nutrient_guidance?.recommendation || 'No specific nutrient recommendation.'}
          </p>

          {Array.isArray(result.nutrient_guidance?.considerations) && result.nutrient_guidance.considerations.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-xs font-bold text-slate-700 block">Nutrient Factors:</span>
              <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                {result.nutrient_guidance.considerations.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {result.nutrient_guidance?.caution && (
            <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-800 flex items-start space-x-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <span>{result.nutrient_guidance.caution}</span>
            </div>
          )}
        </div>

      </div>

      {/* Pest & Disease Risk Assessment */}
      {result.pest_disease_risk && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2 text-rose-900">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <h2 className="text-lg font-bold">Pest & Disease Risk Assessment</h2>
            </div>
            <Badge variant={result.pest_disease_risk.risk_level === 'high' ? 'danger' : result.pest_disease_risk.risk_level === 'moderate' ? 'warning' : 'success'}>
              RISK: {result.pest_disease_risk.risk_level?.toUpperCase()}
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <span className="font-bold text-slate-800 block">Possible Causes:</span>
              <ul className="space-y-1 text-slate-600 list-disc list-inside">
                {result.pest_disease_risk.possible_causes?.map((c, idx) => (
                  <li key={idx}>{c}</li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <span className="font-bold text-slate-800 block">Recommended In-Field Checks:</span>
              <ul className="space-y-1 text-slate-600 list-disc list-inside">
                {result.pest_disease_risk.recommended_observations?.map((o, idx) => (
                  <li key={idx}>{o}</li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
              <span className="font-bold text-slate-800 block">Management Actions:</span>
              <ul className="space-y-1 text-slate-600 list-disc list-inside">
                {result.pest_disease_risk.actions?.map((a, idx) => (
                  <li key={idx}>{a}</li>
                ))}
              </ul>
            </div>

          </div>

          {result.pest_disease_risk.caution && (
            <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-200 text-xs text-rose-800 flex items-start space-x-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span><strong>Safety Notice: </strong>{result.pest_disease_risk.caution}</span>
            </div>
          )}
        </div>
      )}

      {/* Action Plan Timeline & Crop Care */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Short-Term Action Plan */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-slate-900 border-b border-slate-100 pb-3">
            <Clock className="w-5 h-5 text-agri-600" />
            <h2 className="text-lg font-bold">Short-Term Action Plan</h2>
          </div>

          <div className="space-y-3">
            {Array.isArray(result.action_plan) && result.action_plan.map((plan, idx) => (
              <div key={idx} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5">
                <span className="text-xs font-bold text-agri-700 block uppercase tracking-wider">{plan.timeframe}</span>
                <ul className="space-y-1 text-xs text-slate-700 list-disc list-inside">
                  {plan.actions?.map((act, aIdx) => (
                    <li key={aIdx}>{act}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Timeline Crop Care Recommendations */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center space-x-2 text-slate-900 border-b border-slate-100 pb-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h2 className="text-lg font-bold">Crop Care Schedule</h2>
          </div>

          <div className="space-y-3">
            {Array.isArray(result.crop_care) && result.crop_care.map((care, idx) => (
              <div key={idx} className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-900">{care.task}</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">{care.timing}</span>
                </div>
                <p className="text-xs text-slate-600">{care.reason}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Warnings & Farmer Clarifications */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Warnings */}
        {Array.isArray(result.warnings) && result.warnings.length > 0 && (
          <div className="bg-amber-50 rounded-2xl border border-amber-200 p-6 shadow-xs space-y-3">
            <div className="flex items-center space-x-2 text-amber-900 border-b border-amber-200/80 pb-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              <h2 className="text-base font-bold">Warnings & Cautions</h2>
            </div>
            <ul className="space-y-1.5 text-xs text-amber-900 list-disc list-inside">
              {result.warnings.map((w, idx) => (
                <li key={idx}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Questions for Farmer */}
        {Array.isArray(result.questions_for_farmer) && result.questions_for_farmer.length > 0 && (
          <div className="bg-sky-50 rounded-2xl border border-sky-200 p-6 shadow-xs space-y-3">
            <div className="flex items-center space-x-2 text-sky-900 border-b border-sky-200/80 pb-2">
              <HelpCircle className="w-5 h-5 text-sky-600" />
              <h2 className="text-base font-bold">Follow-Up Clarification Questions</h2>
            </div>
            <ul className="space-y-1.5 text-xs text-sky-900 list-disc list-inside">
              {result.questions_for_farmer.map((q, idx) => (
                <li key={idx}>{q}</li>
              ))}
            </ul>
          </div>
        )}

      </div>

      {/* Input Context Summary Accordion Drawer */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          onClick={() => setShowInputDetails(!showInputDetails)}
          className="w-full p-4 bg-slate-50 hover:bg-slate-100 flex items-center justify-between text-xs font-bold text-slate-700 border-b border-slate-200 transition-colors"
        >
          <span>{showInputDetails ? '▼ Hide Submitted Farm Input Parameters' : '► View Submitted Farm Input Parameters'}</span>
          <span className="text-[10px] text-slate-400 font-mono">ID: {advisory.id}</span>
        </button>

        {showInputDetails && (
          <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs bg-white">
            <div className="space-y-1.5">
              <h4 className="font-bold text-slate-900 border-b pb-1">Soil & Water</h4>
              <p><span className="text-slate-500">Soil Type:</span> {advisory.soil_type}</p>
              <p><span className="text-slate-500">Soil pH:</span> {advisory.soil_ph ?? 'N/A'}</p>
              <p><span className="text-slate-500">Moisture:</span> {advisory.soil_moisture}</p>
              <p><span className="text-slate-500">Irrigation:</span> {advisory.irrigation_method}</p>
              <p><span className="text-slate-500">Water Availability:</span> {advisory.water_availability}</p>
            </div>

            <div className="space-y-1.5">
              <h4 className="font-bold text-slate-900 border-b pb-1">Weather & Conditions</h4>
              <p><span className="text-slate-500">Weather:</span> {advisory.weather_condition}</p>
              <p><span className="text-slate-500">Temp / Humidity:</span> {advisory.temperature ?? 'N/A'}°C / {advisory.humidity ?? 'N/A'}%</p>
              <p><span className="text-slate-500">Rainfall:</span> {advisory.rainfall_condition}</p>
              <p><span className="text-slate-500">Farming Method:</span> {advisory.farming_method}</p>
            </div>

            <div className="space-y-1.5">
              <h4 className="font-bold text-slate-900 border-b pb-1">Farmer Request</h4>
              <p><span className="text-slate-500">Problem:</span> {advisory.current_problem}</p>
              <p><span className="text-slate-500">Farmer Question:</span> {advisory.specific_question}</p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
