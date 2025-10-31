import Link from 'next/link';
import { VerificationSystem } from '@/app/components/VerificationSystem';
import { HomeButton } from '@/app/components/HomeButton';
import { ImageCarousel } from '@/app/components/ImageCarousel';
import { getApiBaseUrl } from '@/lib/api';
import { CategoryIconBadge } from '@/app/components/CategoryIcons';
import { cleanDescription } from '@/lib/description-utils';

async function getWorkOrder(id: string) {
  try {
    const res = await fetch(`${getApiBaseUrl()}/api/work-orders/${id}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch (error) {
    console.error('Error fetching work order:', error);
    return null;
  }
}

export default async function WorkOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const workOrder = await getWorkOrder(id);

  if (!workOrder) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Work Order Not Found</h1>
          <Link href="/" className="text-blue-600 hover:text-blue-800">
            ← Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const verificationConfig = {
    Verified: { icon: '✓', color: 'green', label: 'Verified' },
    Partially_Verified: { icon: '◐', color: 'yellow', label: 'Partially Verified' },
    Unverified: { icon: '⚠', color: 'gray', label: 'Unverified' },
    Disputed: { icon: '⚠', color: 'red', label: 'Disputed' },
  };

  const verification = verificationConfig[workOrder.verificationStatus as keyof typeof verificationConfig] || verificationConfig.Unverified;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-between mb-4">
            <Link href="/" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors group">
              <svg className="w-4 h-4 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Home
            </Link>
            <HomeButton variant="both" />
          </div>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-3xl font-bold text-gray-900">
                  {cleanDescription(workOrder.description, workOrder.category)}
                </h1>
                <CategoryIconBadge category={workOrder.category} size="lg" />
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-gray-100 font-mono">
                  {workOrder.workOrderNumber}
                </span>
                <span>•</span>
                <span>Ward {workOrder.wardNumberNew}</span>
                {workOrder.wardNumberOld && (
                  <>
                    <span>•</span>
                    <span className="text-gray-500">Old Ward: {workOrder.wardNumberOld}</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Key Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Sanctioned Amount</p>
                </div>
                <p className="text-2xl font-bold text-gray-900">
                  {new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: 'INR',
                    maximumFractionDigits: 0,
                  }).format(Number(workOrder.sanctionedAmount))}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                <div className="flex items-center gap-3 mb-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</p>
                </div>
                <CategoryIconBadge category={workOrder.category} size="md" />
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Work Order Date</p>
                </div>
                <p className="text-lg font-semibold text-gray-900">
                  {new Date(workOrder.workOrderDate).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            {/* Basic Info Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Additional Details
              </h2>
              <dl className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {workOrder.completionDate && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Completion Date</dt>
                    <dd className="mt-1 text-sm text-gray-900">
                      {new Date(workOrder.completionDate).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-gray-500">Sanctioned Amount</dt>
                  <dd className="mt-1 text-lg font-bold text-gray-900">
                    {new Intl.NumberFormat('en-IN', {
                      style: 'currency',
                      currency: 'INR',
                      maximumFractionDigits: 0,
                    }).format(Number(workOrder.sanctionedAmount))}
                  </dd>
                </div>
                {workOrder.paymentStatus && (
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Payment Status</dt>
                    <dd className="mt-1 text-sm text-gray-900">{workOrder.paymentStatus}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Location */}
            {workOrder.locationAddress && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-semibold mb-4">Location</h2>
                <p className="text-gray-700">{workOrder.locationAddress}</p>
                {workOrder.locationLat && workOrder.locationLng && (
                  <>
                    <p className="text-sm text-gray-500 mt-2">
                      Coordinates: {workOrder.locationLat}, {workOrder.locationLng}
                      {workOrder.locationConfidence && (
                        <span className="ml-2">
                          (Confidence: {Math.round(Number(workOrder.locationConfidence) * 100)}%)
                        </span>
                      )}
                    </p>
                    {/* Street View Carousel */}
                    <div className="mt-6">
                      <ImageCarousel
                        images={[
                          {
                            lat: workOrder.locationLat,
                            lng: workOrder.locationLng,
                            heading: 0,
                            label: 'Current View',
                          },
                          {
                            lat: workOrder.locationLat,
                            lng: workOrder.locationLng,
                            heading: 90,
                            label: '90° View',
                          },
                          {
                            lat: workOrder.locationLat,
                            lng: workOrder.locationLng,
                            heading: 180,
                            label: '180° View',
                          },
                          {
                            lat: workOrder.locationLat,
                            lng: workOrder.locationLng,
                            heading: 270,
                            label: '270° View',
                          },
                        ]}
                        autoRotate={false}
                        className="mt-4"
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Description */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-4">Work Description</h2>
              <p className="text-gray-700 leading-relaxed">{workOrder.description}</p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Verification System */}
            <VerificationSystem workOrder={workOrder} />

            {/* Contractor Info */}
            {workOrder.contractor && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold mb-3">Contractor</h2>
                <p className="text-gray-900 font-medium">{workOrder.contractor.name}</p>
                <Link
                  href={`/contractor/${workOrder.contractor.id}`}
                  className="mt-3 inline-block text-sm text-blue-600 hover:text-blue-800"
                >
                  View all work by this contractor →
                </Link>
              </div>
            )}

            {/* Actions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-semibold mb-3">Actions</h2>
              <div className="space-y-2">
                <button className="w-full px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                  📥 Download Data
                </button>
                <button className="w-full px-4 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition">
                  🔗 Share
                </button>
                <button className="w-full px-4 py-2 text-sm border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition">
                  ⚠ Report Issue
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
