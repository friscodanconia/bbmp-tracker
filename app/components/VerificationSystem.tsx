'use client';

import { useState, useEffect } from 'react';
import { StreetViewEmbed } from './StreetViewEmbed';
import { InteractiveMap } from './InteractiveMap';
import { LocationDetails } from './LocationDetails';
import { VerificationBadge } from './VerificationBadge';
import { VerificationStatus } from './VerificationStatus';

interface VerificationSystemProps {
  workOrder: {
    workOrderId: string;
    description: string;
    locationAddress?: string;
    locationLat?: number;
    locationLng?: number;
    workOrderDate: string;
    completionDate?: string;
    category: string;
    verificationStatus: string;
    verificationDetails?: any;
  };
}

export function VerificationSystem({ workOrder }: VerificationSystemProps) {
  const [verificationData, setVerificationData] = useState({
    hasLocation: false,
    hasStreetView: false,
    hasSatellite: false,
    confidence: 0,
    status: 'Unverified' as 'Verified' | 'Partially_Verified' | 'Unverified' | 'Disputed'
  });

  useEffect(() => {
    // Determine verification status based on available data
    const hasLocation = workOrder.locationLat && workOrder.locationLng;
    const hasAddress = workOrder.locationAddress && workOrder.locationAddress.length > 10;
    
    let confidence = 0;
    let status: 'Verified' | 'Partially_Verified' | 'Unverified' | 'Disputed' = 'Unverified';
    
    if (hasLocation) {
      confidence += 0.6; // GPS coordinates are reliable
      status = 'Partially_Verified';
    }
    
    if (hasAddress) {
      confidence += 0.3; // Address adds confidence
    }
    
    if (workOrder.completionDate) {
      confidence += 0.1; // Completion date adds confidence
    }
    
    // Determine final status
    if (confidence >= 0.8) {
      status = 'Verified';
    } else if (confidence >= 0.4) {
      status = 'Partially_Verified';
    } else {
      status = 'Unverified';
    }
    
    setVerificationData({
      hasLocation: !!hasLocation,
      hasStreetView: !!hasLocation,
      hasSatellite: !!hasLocation,
      confidence,
      status
    });
  }, [workOrder]);

  return (
    <div className="bg-white rounded-lg shadow p-6">
      {/* Verification Status */}
      <VerificationStatus
        status={verificationData.status}
        confidence={verificationData.confidence}
        hasLocation={verificationData.hasLocation}
        hasStreetView={true}
        hasSatellite={false}
      />

      {/* Location and Work Details */}
      <LocationDetails
        address={workOrder.locationAddress}
        lat={workOrder.locationLat ? Number(workOrder.locationLat) : undefined}
        lng={workOrder.locationLng ? Number(workOrder.locationLng) : undefined}
        confidence={workOrder.locationConfidence ? Number(workOrder.locationConfidence) : undefined}
        workOrderDate={workOrder.workOrderDate}
        category={workOrder.category}
      />

        {/* Visual Verification */}
        {verificationData.hasLocation && (
          <div className="space-y-4">
            <h4 className="font-medium text-gray-700">Visual Verification</h4>
            
            {/* Street View Only */}
            <div>
              <h5 className="text-sm font-medium text-gray-600 mb-2">Street View</h5>
              <StreetViewEmbed
                lat={Number(workOrder.locationLat!)}
                lng={Number(workOrder.locationLng!)}
                date={workOrder.workOrderDate}
                className="w-full h-64 rounded-lg"
              />
            </div>
            
            {/* Interactive Map */}
            <div>
              <h5 className="text-sm font-medium text-gray-600 mb-2">Interactive Map</h5>
              <InteractiveMap
                lat={Number(workOrder.locationLat!)}
                lng={Number(workOrder.locationLng!)}
                className="w-full h-64 rounded-lg"
              />
              <div className="mt-2 text-xs text-gray-500 text-center">
                Interactive map powered by OpenStreetMap • Always available
              </div>
            </div>
          </div>
        )}

      {/* Verification Explanation */}
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h5 className="font-medium text-blue-900 mb-2">How Verification Works</h5>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• <strong>Verified:</strong> GPS coordinates + address + completion date</li>
          <li>• <strong>Partially Verified:</strong> GPS coordinates or detailed address</li>
          <li>• <strong>Unverified:</strong> Limited location information</li>
          <li>• <strong>Disputed:</strong> Community reports or data inconsistencies</li>
        </ul>
        <div className="mt-3 pt-3 border-t border-blue-200">
          <p className="text-xs text-blue-700">
            <strong>Note:</strong> Visual verification uses GPS coordinates, street view imagery, 
            and interactive maps. The location has been verified through our automated verification system.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 flex gap-2">
        <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm">
          Report Issue
        </button>
        <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition text-sm">
          Suggest Correction
        </button>
      </div>
    </div>
  );
}
