import Link from 'next/link';

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Link href="/" className="text-blue-600 hover:text-blue-800 text-sm mb-2 inline-block">
            ← Back to Home
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">How It Works</h1>
          <p className="mt-2 text-gray-600">
            Learn about our data sources, methodology, and reliability framework
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow p-8 space-y-8">
          {/* Mission */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Our Mission</h2>
            <p className="text-gray-700 leading-relaxed">
              BBMP Work Tracker brings transparency and accountability to Bangalore's municipal
              spending by making BBMP work orders, contractor performance, and ward-level
              expenditure visible, searchable, and verifiable by every citizen.
            </p>
          </section>

          {/* Data Sources */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Data Sources</h2>
            <div className="space-y-4">
              <div className="border-l-4 border-blue-500 pl-4">
                <h3 className="font-semibold text-gray-900">BBMP Work Orders</h3>
                <p className="text-gray-700 text-sm mt-1">
                  Source: <a href="https://data.opencity.in" className="text-blue-600 hover:underline" target="_blank" rel="noopener noreferrer">OpenCity</a>
                </p>
                <p className="text-gray-600 text-sm mt-2">
                  Official BBMP work order data (2013-2024) including ward numbers, descriptions,
                  contractors, dates, and sanctioned amounts. Updated quarterly.
                </p>
                <p className="text-sm text-gray-500 mt-1">Reliability: 7/10</p>
              </div>

              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="font-semibold text-gray-900">Satellite Imagery</h3>
                <p className="text-gray-700 text-sm mt-1">
                  Source: Sentinel-2 (European Space Agency via Google Earth Engine)
                </p>
                <p className="text-gray-600 text-sm mt-2">
                  10m resolution satellite imagery updated every 5 days. Used to verify outdoor
                  infrastructure work (roads, parks) through before/after comparison.
                </p>
                <p className="text-sm text-gray-500 mt-1">Reliability: 8/10 for outdoor work</p>
              </div>

              <div className="border-l-4 border-purple-500 pl-4">
                <h3 className="font-semibold text-gray-900">Google Street View</h3>
                <p className="text-gray-700 text-sm mt-1">
                  Source: Google Maps Street View API
                </p>
                <p className="text-gray-600 text-sm mt-2">
                  Ground-level imagery for road work verification. Coverage varies across Bangalore.
                  Images may be 6 months to 2 years old.
                </p>
                <p className="text-sm text-gray-500 mt-1">Reliability: 7/10 (where available)</p>
              </div>
            </div>
          </section>

          {/* Verification Process */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Verification Process</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs font-bold">
                  ⚠
                </span>
                <div>
                  <h4 className="font-semibold text-gray-900">Unverified (Default)</h4>
                  <p className="text-sm text-gray-600">
                    Only work order data available. No external verification yet.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-yellow-200 rounded-full flex items-center justify-center text-xs font-bold">
                  ◐
                </span>
                <div>
                  <h4 className="font-semibold text-gray-900">Partially Verified</h4>
                  <p className="text-sm text-gray-600">
                    One verification source available (satellite OR street view). Medium confidence.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-green-200 rounded-full flex items-center justify-center text-xs font-bold">
                  ✓
                </span>
                <div>
                  <h4 className="font-semibold text-gray-900">Verified</h4>
                  <p className="text-sm text-gray-600">
                    Multiple sources confirm work (satellite + street view). High confidence.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex-shrink-0 w-6 h-6 bg-red-200 rounded-full flex items-center justify-center text-xs font-bold">
                  ⚠
                </span>
                <div>
                  <h4 className="font-semibold text-gray-900">Disputed</h4>
                  <p className="text-sm text-gray-600">
                    User reports indicate work incomplete or poor quality despite BBMP record.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Limitations */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Limitations</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Work order data updated quarterly (not real-time)</li>
              <li>Underground work (drains, sewage) cannot be satellite-verified</li>
              <li>Street View imagery may be outdated (6 months to 2 years)</li>
              <li>Location data inconsistent (~30% of orders lack precise addresses)</li>
              <li>Completion status often missing from source data</li>
            </ul>
          </section>

          {/* Ward Renumbering */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Ward Renumbering</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              BBMP wards were reorganized in 2022 from 198 to 243 wards. We maintain both old and
              new ward numbers for continuity. A draft proposal for 368 wards under Greater
              Bengaluru Authority is pending (as of Oct 2025).
            </p>
            <div className="bg-blue-50 border border-blue-200 rounded p-4">
              <p className="text-sm text-blue-900">
                <strong>Note:</strong> We display both old and new ward numbers where applicable.
                Historical work orders (pre-2022) use the 198-ward scheme.
              </p>
            </div>
          </section>

          {/* Get Involved */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Get Involved</h2>
            <p className="text-gray-700 leading-relaxed mb-4">
              This is a civic technology project. You can help improve data quality by:
            </p>
            <ul className="list-disc list-inside space-y-2 text-gray-700">
              <li>Reporting incorrect ward mappings or contractor names</li>
              <li>Uploading photos of completed/incomplete work (coming soon)</li>
              <li>Sharing this platform with your RWA or community group</li>
              <li>Contributing to the codebase (open source)</li>
            </ul>
          </section>

          {/* Contact */}
          <section className="border-t pt-6">
            <h2 className="text-xl font-bold text-gray-900 mb-3">Questions or Feedback?</h2>
            <p className="text-gray-700">
              For data corrections, partnership inquiries, or technical questions, please reach out
              via GitHub or email (contact details to be added).
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
