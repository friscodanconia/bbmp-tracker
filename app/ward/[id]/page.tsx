import Link from 'next/link';
import { VerificationBadge } from '@/app/components/VerificationBadge';
import { WorkOrdersList } from '@/app/components/WorkOrdersList';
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
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <Link href="/wards" className="text-blue-600 hover:text-blue-800 text-sm mb-2 inline-block">
            ← Back to Wards
          </Link>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              Ward {ward.wardNumberNew}
              {ward.wardNumberOld && (
                <span className="text-lg sm:text-xl text-gray-500 ml-2">(Old: {ward.wardNumberOld})</span>
              )}
            </h1>
          </div>
          <h2 className="text-lg sm:text-xl text-gray-700 mt-1">{ward.wardNameOfficial}</h2>
          {ward.zone && <p className="text-gray-600 mt-1">Zone: {ward.zone}</p>}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg shadow p-3 sm:p-6">
            <h3 className="text-xs sm:text-sm font-medium text-gray-500">Total Spending</h3>
            <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-bold text-gray-900">
              ₹{stats?.totalSpending ? (Number(stats.totalSpending) / 10000000).toFixed(2) : '0'} Cr
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-3 sm:p-6">
            <h3 className="text-xs sm:text-sm font-medium text-gray-500">Work Orders</h3>
            <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-bold text-gray-900">
              {stats?.totalWorkOrders || 0}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-3 sm:p-6">
            <h3 className="text-xs sm:text-sm font-medium text-gray-500">Verified</h3>
            <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-bold text-gray-900">
              {stats?.verifiedCount || 0}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-3 sm:p-6">
            <h3 className="text-xs sm:text-sm font-medium text-gray-500">Population</h3>
            <p className="mt-1 sm:mt-2 text-lg sm:text-2xl font-bold text-gray-900">
              {ward.population?.toLocaleString() || '-'}
            </p>
          </div>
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
