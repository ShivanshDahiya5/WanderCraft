import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Compass, RotateCcw } from 'lucide-react';
import { destinationService } from '../services/destinationService.js';
import { DestinationCard } from '../components/DestinationCard.jsx';
import { EmptyState, LoadingSpinner } from '../components/UIStates.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { CATEGORIES, SEASONS } from '../assets/constants.js';

export const DestinationsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [bestSeason, setBestSeason] = useState(searchParams.get('bestSeason') || 'All');
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const params = {};
    if (debouncedQuery.trim()) params.q = debouncedQuery.trim();
    if (category !== 'All') params.category = category;
    if (bestSeason !== 'All') params.bestSeason = bestSeason;
    setSearchParams(params, { replace: true });

    const fetchDestinations = async () => {
      setLoading(true);
      try {
        const res = await destinationService.getAll({ ...params, limit: 24 });
        setDestinations(res.data || []);
      } catch {
        setDestinations([]);
      } finally {
        setLoading(false);
      }
    };

    fetchDestinations();
  }, [debouncedQuery, category, bestSeason, setSearchParams]);

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setBestSeason('All');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Explore Destinations
        </h1>
        <p className="mt-2 text-slate-600 text-sm sm:text-base">
          Discover curated regions by travel category and peak visiting season.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs mb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search destination, country, or keyword..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                Category: {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={bestSeason}
            onChange={(e) => setBestSeason(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
          >
            {SEASONS.map((season) => (
              <option key={season} value={season}>
                Season: {season}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-1 flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            title="Reset filters"
            className="w-full md:w-auto px-3 py-2.5 rounded-xl border border-stone-200 text-slate-600 hover:bg-stone-100 flex items-center justify-center gap-1.5 text-sm font-medium"
          >
            <RotateCcw className="w-4 h-4" />
            <span className="md:hidden">Reset</span>
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Searching destinations..." />
      ) : destinations.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="No destinations matched your filters"
          description="Try broadening your search keyword or resetting the category and season filters."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold hover:bg-teal-800"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest) => (
            <DestinationCard key={dest._id} destination={dest} />
          ))}
        </div>
      )}
    </div>
  );
};
