import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../utils/api';
import { CROP_CATEGORIES } from '../utils/constants';
import { Search, Filter, Trash2, ArrowRight, MapPin, Calendar, Sprout, PlusCircle, AlertCircle } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorAlert from '../components/ErrorAlert';
import Badge from '../components/Badge';

export default function HistoryPage() {
  const [advisories, setAdvisories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Delete modal state
  const [deletingId, setDeletingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetchAdvisories();
  }, [selectedCategory]);

  const fetchAdvisories = async (searchQuery = search) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await api.getAdvisories({
        search: searchQuery,
        category: selectedCategory
      });
      setAdvisories(data.advisories || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error('Failed to fetch advisories:', err);
      setErrorMsg(err.message || 'Failed to load advisory history.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAdvisories(search);
  };

  const handleDelete = async (id) => {
    setIsDeleting(true);
    try {
      await api.deleteAdvisory(id);
      setAdvisories(prev => prev.filter(item => item.id !== id));
      setTotal(prev => prev - 1);
      setDeletingId(null);
    } catch (err) {
      console.error('Failed to delete advisory:', err);
      setErrorMsg(err.message || 'Failed to delete advisory record.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Advisory History</h1>
          <p className="text-xs text-slate-500 mt-1">
            Browse, search, and manage your previously generated crop advisories.
          </p>
        </div>

        <Link
          to="/advisory/new"
          className="inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl bg-agri-500 hover:bg-agri-400 text-emerald-950 font-bold text-sm shadow-xs transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Advisory</span>
        </Link>
      </div>

      <ErrorAlert message={errorMsg} onClose={() => setErrorMsg('')} />

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by crop, problem keywords, or district..."
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl shadow-xs"
          >
            Search
          </button>
        </form>

        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-xl text-xs font-medium text-slate-700 bg-white focus:ring-2 focus:ring-agri-500 focus:border-agri-500"
          >
            <option value="">All Categories</option>
            {CROP_CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Advisories List Container */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <LoadingSpinner message="Loading advisory records..." />
        </div>
      ) : advisories.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center space-y-4">
          <div className="w-14 h-14 bg-slate-100 text-slate-500 rounded-2xl flex items-center justify-center mx-auto">
            <Sprout className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-slate-900">No Advisories Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {search || selectedCategory
              ? 'No advisories match your current filter parameters. Try clearing your search filters.'
              : 'You have not created any crop advisories yet.'}
          </p>
          {(search || selectedCategory) && (
            <button
              onClick={() => { setSearch(''); setSelectedCategory(''); fetchAdvisories(''); }}
              className="text-xs font-bold text-agri-700 hover:underline"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs text-slate-500 px-1">
            Showing <span className="font-bold text-slate-800">{advisories.length}</span> of <span className="font-bold text-slate-800">{total}</span> records
          </div>

          <div className="grid grid-cols-1 gap-3">
            {advisories.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:border-agri-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900">
                      {item.crop} {item.crop_variety ? `(${item.crop_variety})` : ''}
                    </h3>
                    <Badge variant="neutral">{item.crop_category}</Badge>
                    <Badge variant={item.ai_confidence === 'high' ? 'success' : 'warning'}>
                      {item.ai_confidence} Confidence
                    </Badge>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-1">
                    <span className="font-semibold text-slate-700">Problem: </span>{item.current_problem}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-1">
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      <span>{item.district}, {item.state_region}, {item.country}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
                  <Link
                    to={`/advisories/${item.id}`}
                    className="inline-flex items-center space-x-1 px-4 py-2 rounded-xl bg-agri-500 hover:bg-agri-400 text-emerald-950 font-bold text-xs shadow-xs transition-colors"
                  >
                    <span>View Detail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    onClick={() => setDeletingId(item.id)}
                    className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 hover:text-rose-700 transition-colors"
                    title="Delete Advisory"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingId && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-rose-600">
              <AlertCircle className="w-6 h-6" />
              <h3 className="text-lg font-bold text-slate-900">Delete Crop Advisory</h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to delete this advisory record? This action is permanent and cannot be undone.
            </p>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setDeletingId(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deletingId)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs"
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
