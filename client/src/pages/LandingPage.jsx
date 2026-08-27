import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, ShieldCheck, Cpu, ArrowRight, CheckCircle2, Leaf, CloudSun, AlertTriangle, FileText } from 'lucide-react';

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="bg-slate-50 min-h-screen flex flex-col">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-emerald-950 via-emerald-900 to-slate-900 text-white overflow-hidden py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-emerald-800/80 border border-emerald-700/60 text-emerald-200 text-xs font-semibold uppercase tracking-wider">
              <Sprout className="w-4 h-4 text-agri-400" />
              <span>Next-Gen Agricultural Intelligence</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight text-white">
              AI-Powered <span className="text-transparent bg-clip-text bg-gradient-to-r from-agri-300 via-agri-400 to-emerald-200">Crop Advisory</span> Assistant
            </h1>

            <p className="text-lg sm:text-xl text-emerald-100/90 font-normal leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Transform complex crop symptoms, soil metrics, and weather conditions into clear, priority-ranked, evidence-based agricultural recommendations powered by Google Gemini.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-4">
              <Link
                to={user ? "/advisory/new" : "/register"}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-7 py-3.5 rounded-xl bg-agri-500 hover:bg-agri-400 text-emerald-950 font-bold text-base transition-all shadow-lg hover:shadow-emerald-500/25 transform hover:-translate-y-0.5"
              >
                <span>{user ? "Create New Advisory" : "Get Started Free"}</span>
                <ArrowRight className="w-5 h-5" />
              </Link>

              {!user && (
                <Link
                  to="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-7 py-3.5 rounded-xl bg-emerald-900/60 hover:bg-emerald-800 border border-emerald-700/80 text-white font-semibold text-base transition-colors"
                >
                  Sign In to Dashboard
                </Link>
              )}
            </div>

            {/* Quick Badges */}
            <div className="pt-6 border-t border-emerald-800/60 flex flex-wrap justify-center lg:justify-start gap-6 text-xs text-emerald-200 font-medium">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-agri-400" />
                <span>Zero Fake Diagnostic Claims</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-agri-400" />
                <span>Strict PostgreSQL RLS Security</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-agri-400" />
                <span>Zod Structured Validation</span>
              </div>
            </div>
          </div>

          {/* Hero Feature Visual Card */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900/80 backdrop-blur-md border border-emerald-800/80 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center space-x-2 text-agri-400 font-semibold text-sm">
                  <Leaf className="w-4 h-4" />
                  <span>Sample Advisory Output</span>
                </div>
                <span className="text-[10px] bg-emerald-900 text-emerald-300 px-2 py-0.5 rounded font-mono uppercase">Gemini 2.5</span>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-800/60 p-3 rounded-lg border border-slate-700 text-xs">
                  <span className="text-slate-400 font-medium block">Crop Request:</span>
                  <span className="text-white font-semibold">Tomato (Solanum lycopersicum) — Flowering Stage</span>
                  <p className="text-slate-300 text-[11px] mt-1">Yellowing lower leaves with brown leaf concentric rings during humid weather.</p>
                </div>

                <div className="bg-amber-950/40 p-3 rounded-lg border border-amber-800/60 text-xs space-y-1">
                  <div className="flex items-center space-x-1.5 text-amber-400 font-semibold">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Immediate Priority Action</span>
                  </div>
                  <p className="text-amber-100/90 text-[11px]">Prune infected lower foliage immediately and improve row ventilation. Avoid overhead irrigation during evening hours.</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="bg-emerald-950/60 p-2.5 rounded-lg border border-emerald-800">
                    <span className="text-emerald-400 font-medium text-[11px] block">Irrigation</span>
                    <span className="text-white text-[11px]">Drip irrigation recommended; reduce frequency by 20%.</span>
                  </div>
                  <div className="bg-sky-950/60 p-2.5 rounded-lg border border-sky-800">
                    <span className="text-sky-400 font-medium text-[11px] block">Disease Risk</span>
                    <span className="text-white text-[11px]">Moderate Early Blight risk (Alternaria solani).</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* How it Works Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-3">How The System Works</h2>
          <p className="text-slate-600 text-base">From input to actionable guidance in four simple, validated steps.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs relative flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-agri-100 text-agri-800 flex items-center justify-center font-bold text-lg mb-4">
              1
            </div>
            <h3 className="font-semibold text-slate-900 text-base mb-2">Input Crop Info</h3>
            <p className="text-xs text-slate-600 leading-relaxed">Enter crop type, growth stage, location, soil pH, weather conditions, and problem symptoms.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs relative flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-lg mb-4">
              2
            </div>
            <h3 className="font-semibold text-slate-900 text-base mb-2">Zod & Server Auth</h3>
            <p className="text-xs text-slate-600 leading-relaxed">Frontend and Express backend validate parameters to enforce reasonable agricultural ranges.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs relative flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-lg mb-4">
              3
            </div>
            <h3 className="font-semibold text-slate-900 text-base mb-2">Gemini AI Engine</h3>
            <p className="text-xs text-slate-600 leading-relaxed">Google Gemini generates structured JSON recommendations adhering to strict safety rules.</p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs relative flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-lg mb-4">
              4
            </div>
            <h3 className="font-semibold text-slate-900 text-base mb-2">Persist & History</h3>
            <p className="text-xs text-slate-600 leading-relaxed">Advisory saves securely to PostgreSQL via Supabase with full Row-Level Security isolation.</p>
          </div>

        </div>
      </section>

      {/* Domain Categories Supported */}
      <section className="py-14 bg-emerald-950 text-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Supported Agricultural Domains</h2>
            <p className="text-emerald-200 text-sm">Comprehensive advice across grain, vegetable, fruit, cash, and plantation crops.</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-center">
            {[
              { title: 'Cereals', desc: 'Rice, Wheat, Maize, Barley' },
              { title: 'Pulses', desc: 'Chickpea, Lentil, Pigeon Pea' },
              { title: 'Vegetables', desc: 'Tomato, Potato, Onion, Pepper' },
              { title: 'Fruits', desc: 'Mango, Citrus, Banana, Apple' },
              { title: 'Spices', desc: 'Cardamom, Turmeric, Pepper' },
              { title: 'Cash Crops', desc: 'Cotton, Sugarcane, Tea, Coffee' }
            ].map((cat, idx) => (
              <div key={idx} className="bg-emerald-900/60 p-4 rounded-xl border border-emerald-800/80 hover:border-agri-400 transition-colors">
                <Sprout className="w-6 h-6 text-agri-400 mx-auto mb-2" />
                <h4 className="font-semibold text-sm text-white">{cat.title}</h4>
                <p className="text-[11px] text-emerald-300 mt-1">{cat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Footer banner */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full text-center">
        <div className="bg-gradient-to-r from-agri-600 to-emerald-800 rounded-3xl p-10 text-white shadow-xl space-y-6">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">Ready to Get Practical Crop Guidance?</h2>
          <p className="text-emerald-100 text-base max-w-2xl mx-auto">
            Join agricultural stakeholders using AI-driven advisories to optimize yield, protect crop health, and mitigate environmental risks.
          </p>
          <div className="pt-2">
            <Link
              to={user ? "/advisory/new" : "/register"}
              className="inline-flex items-center space-x-2 px-8 py-4 rounded-xl bg-white text-emerald-950 font-bold text-lg hover:bg-emerald-50 transition-all shadow-md transform hover:-translate-y-0.5"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-5 h-5 text-emerald-900" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
