interface VerificationBadgeProps {
  status: 'Verified' | 'Partially_Verified' | 'Unverified' | 'Disputed';
  confidence?: number;
  showDescription?: boolean;
}

export function VerificationBadge({ status, confidence, showDescription = false }: VerificationBadgeProps) {
  const config = {
    Verified: {
      icon: '✅',
      color: 'green',
      label: 'Verified',
      description: 'Confirmed via satellite imagery and street view'
    },
    Partially_Verified: {
      icon: '⚠️',
      color: 'yellow',
      label: 'Partially Verified',
      description: 'Some evidence found, needs more verification'
    },
    Unverified: {
      icon: '❓',
      color: 'gray',
      label: 'Unverified',
      description: 'No verification data available yet'
    },
    Disputed: {
      icon: '⚠️',
      color: 'red',
      label: 'Disputed',
      description: 'Data accuracy questioned by users'
    }
  };

  const { icon, color, label, description } = config[status];

  return (
    <div className="flex items-center gap-2">
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-${color}-100 text-${color}-800`}>
        {icon} {label}
        {confidence && (
          <span className="ml-1">({Math.round(confidence * 100)}%)</span>
        )}
      </span>
      {showDescription && (
        <span className="text-xs text-gray-500">{description}</span>
      )}
    </div>
  );
}
