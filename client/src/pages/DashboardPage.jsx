import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../utils/api';
import { PlusCircle, FileText, Sprout, ArrowRight, MapPin, Calendar, Activity, ChevronRight } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import Badge from '../components/Badge';

export default function DashboardPage() {
  const { user, profile } = useAuth();

  const [advisories, setAdvisories] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await api.getAdvisories({ limit: 5 });
      setAdvisories(data.advisories || []);
      setTotalCount(data.total || 0);
    } catch (err) {
      console.error('Failed to load dashboard advisories:', err);
      setErrorMsg(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const displayName = profile?.full_name || user?.email?.split('@')[0] || 'Farmer';
  const mostRecentCrop = advisories.length > 0 ? advisories[0].crop : 'None yet';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-800/80 border border-emerald-700 text-agri-300 text-xs font-semibold">
              <Sprout className="w-3.5 h-3.5" />
              <span>Smart Farming Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {displayName}! 👋
            </h1>
            <p className="text-emerald-100 text-sm sm:text-base leading-relaxed">
              Get personalized AI diagnostics and management advice for your crops based on real-time soil, weather, and symptom inputs.
            </p>
          </div>

          <div className="flex-shrink-0">
            <Link
              to="/advisory/new"
              className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-xl bg-agri-500 hover:bg-agri-400 text-emerald-950 font-bold text-sm shadow-md transition-all transform hover:-translate-y-0.5"
            >
              <PlusCircle className="w-5 h-5" />
              <span>Create New Advisory</span>
            </Link>
          </div>
        </div>
      </div>

      <ErrorAlert message={errorMsg} onClose={() => setErrorMsg('')} />

      {/* Quick Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-agri-100 text-agri-700 flex items-center justify-center flex-shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 block uppercase tracking-wider">Total Advisories</span>
            <span className="text-2xl font-extrabold text-slate-900">{totalCount}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center flex-shrink-0">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 block uppercase tracking-wider">Latest Crop</span>
            <span className="text-lg font-bold text-slate-900 truncate block max-w-[160px]">{mostRecentCrop}</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex items-center space-x-4">
          <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center flex-shrink-0">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 block uppercase tracking-wider">AI Service Status</span>
            <span className="text-sm font-bold text-emerald-600 flex items-center space-x-1 mt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block mr-1"></span>
              Gemini Active
            </span>
          </div>
        </div>

      </div>

      {/* Recent Advisories Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 tracking-tight">Recent Advisories</h2>
            <p className="text-xs text-slate-500">Your latest AI-generated crop management recommendations.</p>
          </div>
          {advisories.length > 0 && (
            <Link
              to="/advisories"
              className="text-xs font-bold text-agri-700 hover:text-agri-800 flex items-center space-x-1 hover:underline"
            >
              <span>View All ({totalCount})</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          )}
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center">
            <LoadingSpinner message="Fetching your advisories..." />
          </div>
        ) : advisories.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-4">
            <div className="w-16 h-16 bg-agri-50 rounded-2xl flex items-center justify-center mx-auto text-agri-600">
              <Sprout className="w-8 h-8" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-lg font-bold text-slate-900">No Crop Advisories Yet</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Create your first agricultural request to receive detailed recommendations for irrigation, fertilization, pest risks, and crop care.
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/advisory/new"
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-agri-500 hover:bg-agri-400 text-emerald-950 font-bold text-sm shadow-xs transition-colors"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Create Advisory</span>
              </Link>
            </div>
          </div>
        ) : (
          /* Advisories Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {advisories.map((adv) => (
              <div
                key={adv.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-xs font-semibold text-agri-700 uppercase tracking-wider block">{adv.crop_category}</span>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-agri-700 transition-colors">
                        {adv.crop} {adv.crop_variety ? `(${adv.crop_variety})` : ''}
                      </h3>
                    </div>
                    <Badge variant={adv.ai_confidence === 'high' ? 'success' : adv.ai_confidence === 'medium' ? 'info' : 'warning'}>
                      {adv.ai_confidence?.toUpperCase()} CONFIDENCE
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2">
                    <span className="font-semibold text-slate-700">Problem: </span>{adv.current_problem}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center space-x-3">
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{adv.district}, {adv.state_region}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(adv.created_at).toLocaleDateString()}</span>
                    </span>
                  </div>

                  <Link
                    to={`/advisories/${adv.id}`}
                    className="inline-flex items-center space-x-1 font-bold text-agri-700 hover:text-agri-900"
                  >
                    <span>View</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
