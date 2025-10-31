import Link from 'next/link';
import { HomeButton } from '@/app/components/HomeButton';
import { getApiBaseUrl } from '@/lib/api';

interface PlacePageProps {
  params: Promise<{ id: string }>;
}

async function getPlaceDetails(placeId: string) {
  try {
    // For now, we'll decode the place details from the URL
    // In a real implementation, you might want to store place details in a database
    const decoded = decodeURIComponent(placeId);
    const placeData = JSON.parse(decoded);
    return placeData;
  } catch (error) {
    console.error('Error parsing place data:', error);
    return null;
  }
}

export default async function PlacePage({ params }: PlacePageProps) {
  const { id } = await params;
  const place = await getPlaceDetails(id);

  if (!place) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Place Not Found</h1>
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex items-center justify-between mb-2">
            <Link href="/" className="text-blue-600 hover:text-blue-800 text-sm inline-block">
              ← Back to Home
            </Link>
            <HomeButton variant="both" />
          </div>
          <div className="flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-4">
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
              {place.placeName || place.name}
            </h1>
            <span className="text-sm text-gray-500 bg-blue-100 px-2 py-1 rounded">
              Google Places Result
            </span>
          </div>
          {place.placeAddress && (
            <p className="text-lg text-gray-700 mt-1">{place.placeAddress}</p>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12">
        {/* Place Details */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Place Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium text-gray-700">Name</h3>
              <p className="text-gray-900">{place.placeName || place.name}</p>
            </div>
            {place.placeAddress && (
              <div>
                <h3 className="font-medium text-gray-700">Address</h3>
                <p className="text-gray-900">{place.placeAddress}</p>
              </div>
            )}
            {place.placeTypes && place.placeTypes.length > 0 && (
              <div>
                <h3 className="font-medium text-gray-700">Type</h3>
                <p className="text-gray-900">{place.placeTypes.join(', ')}</p>
              </div>
            )}
            {place.placeRating && (
              <div>
                <h3 className="font-medium text-gray-700">Rating</h3>
                <p className="text-gray-900">⭐ {place.placeRating}/5</p>
              </div>
            )}
            {place.location && (
              <div>
                <h3 className="font-medium text-gray-700">Coordinates</h3>
                <p className="text-gray-900">
                  {place.location.lat?.toFixed(6)}, {place.location.lng?.toFixed(6)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Ward Information */}
        {place.wardNumberNew && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Ward Information</h2>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  Ward {place.wardNumberNew} - {place.wardNameOfficial}
                </h3>
                {place.zone && <p className="text-gray-600">Zone: {place.zone}</p>}
              </div>
              <Link
                href={`/ward/${place.wardUid}`}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                View Ward Details →
              </Link>
            </div>
          </div>
        )}

        {/* Map Section */}
        {place.location && (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Location</h2>
            <div className="bg-gray-100 rounded-lg p-4 text-center">
              <p className="text-gray-600">
                Interactive map would be displayed here
              </p>
              <p className="text-sm text-gray-500 mt-2">
                Coordinates: {place.location.lat?.toFixed(6)}, {place.location.lng?.toFixed(6)}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
