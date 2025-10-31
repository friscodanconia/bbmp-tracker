import Link from 'next/link';
import { VerificationBadge } from '@/app/components/VerificationBadge';
import { WorkOrdersList } from '@/app/components/WorkOrdersList';
import { WardComparison } from '@/app/components/WardComparison';
import { HomeButton } from '@/app/components/HomeButton';
import { getApiBaseUrl } from '@/lib/api';

async function getWardDetails(id: string) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/wards/${id}`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch ward: ${res.status}`);
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching ward details:', error);
    return null;
  }
}

async function getWorkOrders(id: string) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/wards/${id}/work-orders?page_size=10`, {
      cache: 'no-store',
    });
    if (!res.ok) {
      throw new Error(`Failed to fetch work orders: ${res.status}`);
    }
    return res.json();
  } catch (error) {
    console.error('Error fetching work orders:', error);
    return { items: [] };
  }
}

export default async function WardPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { id } = await params;
  const search = await searchParams;
  const data = await getWardDetails(id);

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Ward Not Found</h1>
          <Link href="/wards" className="text-blue-600 hover:text-blue-800">
            ← Back to Wards List
          </Link>
        </div>
      </div>
    );
  }

  const { ward, stats, topCategories } = data;
  
  // Extract filters from search params
  const filters = {
    category: typeof search.category === 'string' ? search.category : undefined,
    min_amount: typeof search.min_amount === 'string' ? search.min_amount : undefined,
    max_amount: typeof search.max_amount === 'string' ? search.max_amount : undefined,
    status: typeof search.status === 'string' ? search.status : undefined,
    date_from: typeof search.date_from === 'string' ? search.date_from : undefined,
    date_to: typeof search.date_to === 'string' ? search.date_to : undefined,
    contractor: typeof search.contractor === 'string' ? search.contractor : undefined,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex items-center justify-between mb-3">
            <Link href="/wards" className="text-blue-100 hover:text-white text-sm inline-flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to All Wards
            </Link>
            <HomeButton variant="both" className="text-white hover:text-blue-100 font-bold" />
          </div>
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h1 className="text-3xl sm:text-4xl font-bold mb-2">
                {ward.wardNameOfficial}
              </h1>
              <div className="flex items-center gap-3 text-blue-100">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 rounded-full text-sm font-medium">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                  </svg>
                  Ward #{ward.wardNumberNew}
                </span>
                {ward.wardNumberOld && (
                  <span className="text-sm">
                    Previously Ward #{ward.wardNumberOld}
                  </span>
                )}
                {ward.zone && (
                  <span className="text-sm">
                    • {ward.zone}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs sm:text-sm font-medium opacity-90">Total Spending</h3>
              <svg className="w-6 h-6 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">
              ₹{stats?.totalSpending ? (Number(stats.totalSpending) / 10000000).toFixed(2) : '0'} Cr
            </p>
            <p className="text-xs sm:text-sm opacity-90 mt-1">Across all projects</p>
          </div>
          
          <div className="bg-gradient-to-br from-green-500 to-green-600 text-white rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs sm:text-sm font-medium opacity-90">Work Orders</h3>
              <svg className="w-6 h-6 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">
              {stats?.totalWorkOrders || 0}
            </p>
            <p className="text-xs sm:text-sm opacity-90 mt-1">
              {stats?.verifiedCount || 0} verified projects
            </p>
          </div>
          
          <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs sm:text-sm font-medium opacity-90">Data Updated</h3>
              <svg className="w-6 h-6 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <p className="text-2xl sm:text-3xl font-bold">March 2024</p>
            <p className="text-xs sm:text-sm opacity-90 mt-1">Last sync from OpenCity</p>
          </div>
        </div>

        {/* Ward Comparison Dashboard */}
        <div className="mb-6 sm:mb-8">
          <WardComparison wardId={id} />
        </div>

        {/* Top Categories */}
        {topCategories && topCategories.length > 0 && (
          <div className="bg-white rounded-lg shadow p-4 sm:p-6 mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-semibold mb-4">Top Spending Categories</h2>
            <div className="space-y-3">
              {topCategories.map((cat: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">{cat.category}</span>
                      <span className="text-sm text-gray-600">
                        ₹{(Number(cat.totalAmount) / 10000000).toFixed(2)} Cr
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full"
                        style={{
                          width: `${(Number(cat.totalAmount) / Number(topCategories[0].totalAmount)) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Work Orders List */}
        <WorkOrdersList wardId={id} initialFilters={filters} />
      </main>
    </div>
  );
}
