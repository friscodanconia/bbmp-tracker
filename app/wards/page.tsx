import Link from 'next/link';
import { getApiBaseUrl } from '@/lib/api';

async function getWards() {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/wards?limit=243`, {
      next: { revalidate: 3600 }, // Revalidate every hour
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch wards: ${res.status}`);
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching wards:', error);
    return { wards: [] };
  }
}

export default async function WardsPage() {
  const { wards } = await getWards();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Link href="/" className="text-blue-100 hover:text-white text-sm mb-3 inline-flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Home
          </Link>
          <h1 className="text-3xl sm:text-4xl font-bold mb-2">All BBMP Wards</h1>
          <p className="text-blue-100">Browse all 243 wards and their spending data</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {wards.length === 0 ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-8 text-center">
            <h2 className="text-xl font-semibold text-yellow-900 mb-2">No Ward Data Available</h2>
            <p className="text-yellow-800 mb-4">
              The database tables haven't been created yet. Run the following commands:
            </p>
            <div className="bg-white rounded p-4 text-left text-sm font-mono">
              <p className="text-gray-700">cd "/Users/Soumyo/Documents/BBMP Tracker"</p>
              <p className="text-gray-700">npx drizzle-kit push</p>
            </div>
            <p className="text-yellow-800 mt-4 text-sm">
              Then seed ward data. See SETUP.md for instructions.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg overflow-hidden border border-gray-200">
            <div className="px-6 py-5 bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
              <div className="flex items-center gap-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <h2 className="text-xl font-bold text-gray-900">
                  {wards.length} Wards Found
                </h2>
              </div>
            </div>
            <div className="overflow-x-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 p-6">
                {wards.map((ward: any, index: number) => {
                  // Cycle through gradient colors
                  const gradients = [
                    'from-blue-500 to-blue-600',
                    'from-green-500 to-green-600',
                    'from-purple-500 to-purple-600',
                    'from-orange-500 to-orange-600',
                    'from-indigo-500 to-indigo-600',
                    'from-pink-500 to-pink-600',
                  ];
                  const gradient = gradients[index % gradients.length];
                  
                  return (
                    <Link
                      key={ward.wardUid}
                      href={`/ward/${ward.wardUid}`}
                      className={`group bg-gradient-to-br ${gradient} text-white rounded-xl p-5 transition-all hover:shadow-xl hover:scale-105`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-baseline gap-2 mb-2">
                            <span className="text-3xl font-bold">
                              {ward.wardNumberNew}
                            </span>
                            {ward.wardNumberOld && (
                              <span className="text-xs opacity-75">
                                (Old: {ward.wardNumberOld})
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-semibold leading-tight line-clamp-2">
                            {ward.wardNameOfficial}
                          </h3>
                        </div>
                        <svg className="w-6 h-6 opacity-80 group-hover:opacity-100 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </div>
                      
                      <div className="pt-3 border-t border-white/20">
                        <span className="text-sm opacity-90 group-hover:opacity-100 font-medium flex items-center gap-1">
                          View work orders
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                          </svg>
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
