'use client';

interface VerificationStatusProps {
  status: 'Verified' | 'Partially_Verified' | 'Unverified' | 'Disputed';
  confidence?: number;
  hasLocation: boolean;
  hasStreetView: boolean;
  hasSatellite: boolean;
}

export function VerificationStatus({ 
  status, 
  confidence, 
  hasLocation, 
  hasStreetView, 
  hasSatellite 
}: VerificationStatusProps) {
  const getStatusConfig = () => {
    switch (status) {
      case 'Verified':
        return {
          icon: '✅',
          color: 'green',
          label: 'Verified',
          description: 'Confirmed via satellite imagery and street view',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          textColor: 'text-green-800'
        };
      case 'Partially_Verified':
        return {
          icon: '⚠️',
          color: 'yellow',
          label: 'Partially Verified',
          description: 'Some evidence found',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-800'
        };
      case 'Unverified':
        return {
          icon: '❓',
          color: 'gray',
          label: 'Unverified',
          description: 'No verification data available yet',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-800'
        };
      case 'Disputed':
        return {
          icon: '⚠️',
          color: 'red',
          label: 'Disputed',
          description: 'Community reports or data inconsistencies',
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          textColor: 'text-red-800'
        };
      default:
        return {
          icon: '❓',
          color: 'gray',
          label: 'Unknown',
          description: 'Status unknown',
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          textColor: 'text-gray-800'
        };
    }
  };

  const config = getStatusConfig();
  const confidencePercent = confidence ? Math.round(confidence * 100) : 0;

  return (
    <div className={`p-4 rounded-lg border-2 ${config.bgColor} ${config.borderColor}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-2xl">{config.icon}</span>
          <div>
            <h3 className={`font-semibold ${config.textColor}`}>
              {config.label}
              {confidencePercent > 0 && (
                <span className="ml-2 text-sm font-normal">
                  ({confidencePercent}%)
                </span>
              )}
            </h3>
            <p className={`text-sm ${config.textColor} opacity-80`}>
              {config.description}
            </p>
          </div>
        </div>
      </div>

      {/* Verification Sources */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className={`p-2 rounded ${hasLocation ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
          <div className="font-medium">📍 Location</div>
          <div>{hasLocation ? 'GPS Verified' : 'Pending'}</div>
        </div>
        <div className={`p-2 rounded ${hasStreetView ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-500'}`}>
          <div className="font-medium">🗺️ Street View</div>
          <div>{hasStreetView ? 'Available' : 'Loading...'}</div>
        </div>
      </div>

      {/* Progress Bar */}
      {confidencePercent > 0 && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-600 mb-1">
            <span>Verification Confidence</span>
            <span>{confidencePercent}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className={`h-2 rounded-full transition-all duration-500 ${
                confidencePercent >= 80 ? 'bg-green-500' : 
                confidencePercent >= 50 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${confidencePercent}%` }}
            ></div>
          </div>
        </div>
      )}
    </div>
  );
}
