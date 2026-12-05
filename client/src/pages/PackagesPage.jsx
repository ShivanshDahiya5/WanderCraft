import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Package as PackageIcon, RotateCcw } from 'lucide-react';
import { packageService } from '../services/packageService.js';
import { PackageCard } from '../components/PackageCard.jsx';
import { EmptyState, LoadingSpinner } from '../components/UIStates.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { CATEGORIES, PACKAGE_TYPES, SEASONS } from '../assets/constants.js';

export const PackagesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [bestSeason, setBestSeason] = useState(searchParams.get('bestSeason') || 'All');
  const [packageType, setPackageType] = useState(searchParams.get('packageType') || 'All');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');
  const destinationId = searchParams.get('destinationId') || '';

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    const params = {};
    if (debouncedQuery.trim()) params.q = debouncedQuery.trim();
    if (category !== 'All') params.category = category;
    if (bestSeason !== 'All') params.bestSeason = bestSeason;
    if (packageType !== 'All') params.packageType = packageType;
    if (maxPrice) params.maxPrice = maxPrice;
    if (destinationId) params.destinationId = destinationId;
    if (sort !== 'newest') params.sort = sort;

    setSearchParams(params, { replace: true });

    const fetchPackages = async () => {
      setLoading(true);
      try {
        const res = await packageService.getAll({ ...params, limit: 24 });
        setPackages(res.data || []);
      } catch {
        setPackages([]);
      } finally {
        setLoading(false);
      }
    };
    fetchPackages();
  }, [debouncedQuery, category, bestSeason, packageType, maxPrice, sort, destinationId, setSearchParams]);

  const resetFilters = () => {
    setQuery('');
    setCategory('All');
    setBestSeason('All');
    setPackageType('All');
    setMaxPrice('');
    setSort('newest');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-slate-900">
          Curated Travel Packages
        </h1>
        <p className="mt-2 text-slate-600 text-sm sm:text-base">
          Compare guided tours, boutique hotel stays, and outdoor activities by price, season, and rating.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-stone-200 p-4 sm:p-5 shadow-xs mb-8 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search packages or inclusions..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  Category: {c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={packageType}
              onChange={(e) => setPackageType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {PACKAGE_TYPES.map((t) => (
                <option key={t} value={t}>
                  Type: {t}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={bestSeason}
              onChange={(e) => setBestSeason(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              {SEASONS.map((s) => (
                <option key={s} value={s}>
                  Season: {s}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
            >
              <option value="newest">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-100">
          <div className="flex items-center gap-3">
            <label className="text-xs font-medium text-slate-600">
              Max Price (INR):
            </label>
            <input
              type="number"
              min="1000"
              step="500"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Any"
              className="w-28 px-3 py-1.5 rounded-lg border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset all filters
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading packages..." />
      ) : packages.length === 0 ? (
        <EmptyState
          icon={PackageIcon}
          title="No packages found"
          description="Try removing some filters or increasing your maximum budget."
          action={
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-xl bg-teal-700 text-white text-sm font-semibold"
            >
              Show All Packages
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <PackageCard key={pkg._id} pkg={pkg} />
          ))}
        </div>
      )}
    </div>
  );
};
