import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, LayoutDashboard, PlusCircle, History, User, LogOut, Menu, X } from 'lucide-react';

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-emerald-950 text-white border-b border-emerald-800 shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Logo & Brand */}
          <Link to={user ? "/dashboard" : "/"} className="flex items-center space-x-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-agri-500 flex items-center justify-center text-emerald-950 shadow-md group-hover:bg-agri-400 transition-colors">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white block leading-none">AgriAdvisory AI</span>
              <span className="text-[10px] text-emerald-300 font-medium tracking-wider uppercase">Smart Crop Assistant</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          {user ? (
            <div className="hidden md:flex items-center space-x-1 lg:space-x-2">
              <Link
                to="/dashboard"
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/dashboard') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-900 hover:text-white'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>

              <Link
                to="/advisory/new"
                className={`flex items-center space-x-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm ${
                  isActive('/advisory/new')
                    ? 'bg-agri-500 text-emerald-950 ring-2 ring-agri-300'
                    : 'bg-agri-600 text-white hover:bg-agri-500'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>New Advisory</span>
              </Link>

              <Link
                to="/advisories"
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/advisories') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-900 hover:text-white'
                }`}
              >
                <History className="w-4 h-4" />
                <span>History</span>
              </Link>

              <Link
                to="/profile"
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive('/profile') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-900 hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Profile</span>
              </Link>

              <div className="h-5 w-px bg-emerald-800 mx-2" />

              {/* User Identity pill */}
              <div className="flex items-center space-x-3 pl-1">
                <span className="text-xs font-medium text-emerald-200 truncate max-w-[120px]">
                  {profile?.full_name || user.email}
                </span>
                <button
                  onClick={handleLogout}
                  title="Sign Out"
                  className="p-2 rounded-lg text-emerald-300 hover:text-white hover:bg-emerald-800 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="hidden md:flex items-center space-x-3">
              <Link
                to="/login"
                className="px-4 py-2 rounded-lg text-sm font-medium text-emerald-100 hover:text-white hover:bg-emerald-900 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 rounded-lg text-sm font-semibold bg-agri-500 text-emerald-950 hover:bg-agri-400 transition-all shadow-sm"
              >
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-emerald-900 border-t border-emerald-800 px-4 pt-3 pb-5 space-y-2">
          {user ? (
            <>
              <div className="px-3 py-2 border-b border-emerald-800 text-xs text-emerald-300 font-medium">
                Signed in as <span className="text-white font-semibold">{profile?.full_name || user.email}</span>
              </div>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-base font-medium ${
                  isActive('/dashboard') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-800'
                }`}
              >
                <LayoutDashboard className="w-5 h-5" />
                <span>Dashboard</span>
              </Link>

              <Link
                to="/advisory/new"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-base font-semibold bg-agri-500 text-emerald-950"
              >
                <PlusCircle className="w-5 h-5" />
                <span>New Crop Advisory</span>
              </Link>

              <Link
                to="/advisories"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-base font-medium ${
                  isActive('/advisories') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-800'
                }`}
              >
                <History className="w-5 h-5" />
                <span>Advisory History</span>
              </Link>

              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-base font-medium ${
                  isActive('/profile') ? 'bg-emerald-800 text-white' : 'text-emerald-100 hover:bg-emerald-800'
                }`}
              >
                <User className="w-5 h-5" />
                <span>User Profile</span>
              </Link>

              <button
                onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                className="w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-base font-medium text-rose-300 hover:bg-emerald-800"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <div className="space-y-2 pt-1">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-lg text-base font-medium text-emerald-100 hover:bg-emerald-800"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full text-center px-4 py-2.5 rounded-lg text-base font-semibold bg-agri-500 text-emerald-950"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
