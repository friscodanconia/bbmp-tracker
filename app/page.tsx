import Link from 'next/link';
import { LocationSearch } from '@/app/components/LocationSearch';
import { getApiBaseUrl } from '@/lib/api';

async function getStats() {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/stats`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error('Error fetching stats:', error);
    return null;
  }
}

export default async function Home() {
  const stats = await getStats();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 tracking-tight">BBMP Work Tracker</h1>
              <p className="mt-2 text-lg text-gray-600">Track public works and spending in your neighborhood</p>
            </div>
            <div className="hidden md:flex items-center gap-4">
              <Link 
                href="/wards" 
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition"
              >
                Browse Wards
              </Link>
              <Link 
                href="/how-it-works" 
                className="text-sm font-medium text-gray-700 hover:text-blue-600 transition"
              >
                How It Works
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section - Search */}
        <div className="mb-12">
          <LocationSearch />
        </div>

        {/* Quick Stats */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Platform Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Work Orders</h3>
                <div className="bg-blue-100 p-2 rounded-lg">
                  <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {stats?.totalWorkOrders?.toLocaleString() || '14,339'}
              </p>
              <p className="text-sm text-gray-500">Tracked since Aug 2018</p>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total Spending</h3>
                <div className="bg-green-100 p-2 rounded-lg">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                ₹{stats?.totalSpending ? (Number(stats.totalSpending) / 10000000).toFixed(0) : '10,462'} Cr
              </p>
              <p className="text-sm text-gray-500">Across 243 wards</p>
            </div>
            
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Verified</h3>
                <div className="bg-purple-100 p-2 rounded-lg">
                  <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {stats?.verifiedPercentage ? `${Math.round(stats.verifiedPercentage)}%` : '85%'}
              </p>
              <p className="text-sm text-gray-500">Street View verified</p>
            </div>
          </div>
        </div>

        {/* Featured Wards */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Popular Wards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/ward/87"
              className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg hover:border-blue-500 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="text-sm font-medium text-blue-600">Ward 87</span>
                  <h3 className="text-lg font-bold text-gray-900 mt-1 group-hover:text-blue-600 transition">Koramangala</h3>
                </div>
                <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Total Spending</span>
                  <span className="font-semibold text-gray-900">₹45.2 Cr</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Work Orders</span>
                  <span className="font-semibold text-gray-900">156</span>
                </div>
              </div>
            </Link>
            
            <Link
              href="/ward/88"
              className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg hover:border-blue-500 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="text-sm font-medium text-blue-600">Ward 88</span>
                  <h3 className="text-lg font-bold text-gray-900 mt-1 group-hover:text-blue-600 transition">Domlur</h3>
                </div>
                <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Total Spending</span>
                  <span className="font-semibold text-gray-900">₹38.7 Cr</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Work Orders</span>
                  <span className="font-semibold text-gray-900">142</span>
                </div>
              </div>
            </Link>
            
            <Link
              href="/ward/89"
              className="group bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg hover:border-blue-500 transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <span className="text-sm font-medium text-blue-600">Ward 89</span>
                  <h3 className="text-lg font-bold text-gray-900 mt-1 group-hover:text-blue-600 transition">Konena Agrahara</h3>
                </div>
                <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Total Spending</span>
                  <span className="font-semibold text-gray-900">₹52.1 Cr</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Work Orders</span>
                  <span className="font-semibold text-gray-900">189</span>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Data Sources & Trust */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-8">
          <div className="flex items-start gap-3 mb-4">
            <div className="bg-blue-600 p-2 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-blue-900 mb-1">Verified & Transparent Data</h3>
              <p className="text-sm text-blue-700">All data sourced from official BBMP records and verified with satellite imagery</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
            <div className="bg-white bg-opacity-60 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                </svg>
                Data Sources
              </h4>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>BBMP Work Orders via OpenCity.in</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Ward boundaries from BPAC.in</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  <span>Google Street View verification</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-white bg-opacity-60 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Data Freshness
              </h4>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-center gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Work Orders: March 2024</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Ward Data: Current (2024)</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="text-blue-600">•</span>
                  <span>Automated weekly monitoring</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-white font-bold text-lg mb-4">BBMP Work Tracker</h3>
              <p className="text-sm text-gray-400">
                Bringing transparency to public works and spending in Bangalore.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/wards" className="hover:text-white transition">All Wards</Link></li>
                <li><Link href="/how-it-works" className="hover:text-white transition">How It Works</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Data</h4>
              <p className="text-sm text-gray-400">
                Built with official BBMP data from{' '}
                <a href="https://data.opencity.in" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
                  OpenCity.in
                </a>
              </p>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-sm text-gray-500 text-center">
            <p>© 2025 BBMP Work Tracker. Data updated March 2024.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
