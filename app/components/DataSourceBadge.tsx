'use client';

interface DataSourceBadgeProps {
  source: 'opencity' | 'tender' | 'news' | 'rti' | 'manual';
  confidence?: 'official' | 'verified' | 'unverified';
  sourceUrl?: string;
  className?: string;
}

export function DataSourceBadge({ source, confidence = 'official', sourceUrl, className = '' }: DataSourceBadgeProps) {
  const getSourceConfig = () => {
    switch (source) {
      case 'opencity':
        return {
          label: 'OpenCity',
          icon: '🏛️',
          bgColor: 'bg-green-100',
          textColor: 'text-green-800',
          borderColor: 'border-green-300',
          description: 'Official BBMP data from OpenCity portal'
        };
      case 'tender':
        return {
          label: 'Tender Portal',
          icon: '📋',
          bgColor: 'bg-blue-100',
          textColor: 'text-blue-800',
          borderColor: 'border-blue-300',
          description: 'From government e-procurement portal'
        };
      case 'news':
        return {
          label: 'News Source',
          icon: '📰',
          bgColor: 'bg-yellow-100',
          textColor: 'text-yellow-800',
          borderColor: 'border-yellow-300',
          description: 'Reported by verified news sources'
        };
      case 'rti':
        return {
          label: 'RTI Response',
          icon: '📝',
          bgColor: 'bg-purple-100',
          textColor: 'text-purple-800',
          borderColor: 'border-purple-300',
          description: 'Official RTI response from BBMP'
        };
      case 'manual':
        return {
          label: 'Manual Entry',
          icon: '✏️',
          bgColor: 'bg-gray-100',
          textColor: 'text-gray-800',
          borderColor: 'border-gray-300',
          description: 'Manually verified and entered'
        };
    }
  };

  const getConfidenceConfig = () => {
    switch (confidence) {
      case 'official':
        return {
          label: 'Official',
          badge: '✓',
          tooltip: 'Verified from official government sources'
        };
      case 'verified':
        return {
          label: 'Verified',
          badge: '~',
          tooltip: 'Cross-verified from multiple sources'
        };
      case 'unverified':
        return {
          label: 'Unverified',
          badge: '!',
          tooltip: 'Not yet verified - use with caution'
        };
    }
  };

  const sourceConfig = getSourceConfig();
  const confidenceConfig = getConfidenceConfig();

  const BadgeContent = () => (
    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${sourceConfig.bgColor} ${sourceConfig.textColor} ${sourceConfig.borderColor} ${className}`}>
      <span className="text-sm">{sourceConfig.icon}</span>
      <span>{sourceConfig.label}</span>
      {confidence !== 'official' && (
        <span className="ml-0.5 opacity-75" title={confidenceConfig.tooltip}>
          {confidenceConfig.badge}
        </span>
      )}
    </div>
  );

  if (sourceUrl) {
    return (
      <a 
        href={sourceUrl} 
        target="_blank" 
        rel="noopener noreferrer"
        className="inline-block group"
        title={`${sourceConfig.description} - Click to view source`}
      >
        <BadgeContent />
      </a>
    );
  }

  return (
    <div title={sourceConfig.description}>
      <BadgeContent />
    </div>
  );
}

// Compact version for lists
export function DataSourceIcon({ source, className = '' }: { source: string; className?: string }) {
  const getIcon = () => {
    switch (source) {
      case 'opencity': return '🏛️';
      case 'tender': return '📋';
      case 'news': return '📰';
      case 'rti': return '📝';
      case 'manual': return '✏️';
      default: return '📄';
    }
  };

  const getLabel = () => {
    switch (source) {
      case 'opencity': return 'OpenCity (Official)';
      case 'tender': return 'Tender Portal';
      case 'news': return 'News Source';
      case 'rti': return 'RTI Response';
      case 'manual': return 'Manual Entry';
      default: return 'Unknown Source';
    }
  };

  return (
    <span className={`text-base ${className}`} title={getLabel()}>
      {getIcon()}
    </span>
  );
}

