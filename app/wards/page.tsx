import Link from 'next/link';
import { getApiBaseUrl } from '@/lib/api';

async function getWards() {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/wards?limit=243`, {
      cache: 'no-store',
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
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 text-sm mb-2 inline-block">
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">All BBMP Wards</h1>
          <p className="mt-2 text-gray-600">Browse all 243 wards and their spending data</p>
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
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                {wards.length} Wards Found
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ward #
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ward Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Zone
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Population
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Area (sq km)
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {wards.map((ward: any) => (
                    <tr key={ward.wardUid} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {ward.wardNumberNew}
                        {ward.wardNumberOld && (
                          <span className="ml-2 text-xs text-gray-500">
                            (Old: {ward.wardNumberOld})
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {ward.wardNameOfficial}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {ward.zone || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {ward.population?.toLocaleString() || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {ward.areaSqKm || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <Link
                          href={`/ward/${ward.wardUid}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          View Details →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
