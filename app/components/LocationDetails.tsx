'use client';

interface LocationDetailsProps {
  address?: string;
  lat?: number;
  lng?: number;
  confidence?: number;
  workOrderDate: string;
  category: string;
}

export function LocationDetails({ 
  address, 
  lat, 
  lng, 
  confidence, 
  workOrderDate, 
  category 
}: LocationDetailsProps) {
  const hasLocation = lat && lng;
  const hasAddress = address && address.length > 10;

  return (
    <div className="space-y-4">
      {/* Location Status */}
      <div className="flex items-center gap-3">
        <div className={`w-3 h-3 rounded-full ${hasLocation ? 'bg-green-500' : 'bg-gray-400'}`}></div>
        <div>
          <p className="font-medium text-gray-900">
            {hasLocation ? 'Location Verified' : 'Location Pending'}
          </p>
          <p className="text-sm text-gray-600">
            {hasLocation 
              ? `GPS coordinates confirmed (${Math.round((confidence || 0) * 100)}% confidence)`
              : 'Location data being processed'
            }
          </p>
        </div>
      </div>

      {/* Address Information */}
      {hasAddress && (
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-sm font-medium text-gray-700 mb-1">📍 Address</p>
          <p className="text-gray-900">{address}</p>
        </div>
      )}

      {/* Coordinates */}
      {hasLocation && (
        <div className="bg-blue-50 p-3 rounded-lg">
          <p className="text-sm font-medium text-blue-700 mb-1">🌐 GPS Coordinates</p>
          <div className="flex items-center gap-2">
            <code className="text-sm bg-white px-2 py-1 rounded border">
              {lat!.toFixed(6)}, {lng!.toFixed(6)}
            </code>
            <button 
              onClick={() => navigator.clipboard.writeText(`${lat}, ${lng}`)}
              className="text-xs text-blue-600 hover:text-blue-800"
            >
              Copy
            </button>
          </div>
        </div>
      )}

      {/* Work Context */}
      <div className="bg-green-50 p-3 rounded-lg">
        <p className="text-sm font-medium text-green-700 mb-1">🔧 Work Details</p>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-gray-600">Category:</span>
            <span className="ml-1 font-medium">{category}</span>
          </div>
          <div>
            <span className="text-gray-600">Date:</span>
            <span className="ml-1 font-medium">{new Date(workOrderDate).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      {/* Verification Sources */}
      {hasLocation && (
        <div className="bg-purple-50 p-3 rounded-lg">
          <p className="text-sm font-medium text-purple-700 mb-2">🔍 Verification Sources</p>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
              ✓ GPS Coordinates
            </span>
            {hasAddress && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                ✓ Address Match
              </span>
            )}
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
              ✓ Automated Verification
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
