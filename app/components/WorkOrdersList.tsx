'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { VerificationBadge } from './VerificationBadge';

interface WorkOrder {
  workOrderId: string;
  description: string;
  category: string;
  sanctionedAmount: string;
  workOrderDate: string;
  completionDate: string | null;
  verificationStatus: string;
  locationConfidence: string | null;
  contractor?: {
    id: string;
    name: string;
  };
}

interface WorkOrdersListProps {
  wardId: string;
  initialFilters?: {
    category?: string;
    min_amount?: string;
    max_amount?: string;
    status?: string;
    date_from?: string;
    date_to?: string;
    contractor?: string;
  };
}

export function WorkOrdersList({ wardId, initialFilters = {} }: WorkOrdersListProps) {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'status'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showFilters, setShowFilters] = useState(false);

  // Mobile-friendly filters
  const [filters, setFilters] = useState({
    category: initialFilters.category || '',
    minAmount: initialFilters.min_amount || '',
    maxAmount: initialFilters.max_amount || '',
    verificationStatus: initialFilters.status || '',
    dateFrom: initialFilters.date_from || '',
    dateTo: initialFilters.date_to || '',
    contractor: initialFilters.contractor || '',
  });

  const categories = [
    'Road Works',
    'Drainage',
    'Water Supply',
    'Street Lighting',
    'Parks & Gardens',
    'Building Construction',
    'Maintenance',
    'Others'
  ];

  const verificationStatuses = [
    'Verified',
    'Partially_Verified',
    'Unverified',
    'Disputed'
  ];

  const fetchWorkOrders = async (page = 1, reset = false) => {
    try {
      setIsLoading(true);
      setError(null);

      const queryParams = new URLSearchParams();
      queryParams.set('page', page.toString());
      queryParams.set('page_size', '20');
      queryParams.set('sort_by', sortBy);
      queryParams.set('sort_order', sortOrder);

      // Add filters
      if (filters.category) queryParams.set('category', filters.category);
      if (filters.minAmount) queryParams.set('min_amount', filters.minAmount);
      if (filters.maxAmount) queryParams.set('max_amount', filters.maxAmount);
      if (filters.verificationStatus) queryParams.set('status', filters.verificationStatus);
      if (filters.dateFrom) queryParams.set('date_from', filters.dateFrom);
      if (filters.dateTo) queryParams.set('date_to', filters.dateTo);
      if (filters.contractor) queryParams.set('contractor', filters.contractor);

      const API_BASE = process.env.NODE_ENV === 'production' 
        ? 'https://bbmp-tracker.vercel.app' 
        : 'http://localhost:3000';

      const response = await fetch(`${API_BASE}/api/wards/${wardId}/work-orders?${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch work orders: ${response.status}`);
      }

      const data = await response.json();
      
      if (reset) {
        setWorkOrders(data.items || []);
        setCurrentPage(1);
      } else {
        setWorkOrders(prev => [...prev, ...(data.items || [])]);
        setCurrentPage(page);
      }

      setTotalPages(data.pagination?.totalPages || 1);
      setHasMore(data.pagination?.hasMore || false);

    } catch (err) {
      console.error('Error fetching work orders:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch work orders');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkOrders(1, true);
  }, [wardId, sortBy, sortOrder, filters]);

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      fetchWorkOrders(currentPage + 1, false);
    }
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      minAmount: '',
      maxAmount: '',
      verificationStatus: '',
      dateFrom: '',
      dateTo: '',
      contractor: '',
    });
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '');

  const formatAmount = (amount: string) => {
    const numAmount = Number(amount);
    if (numAmount >= 10000000) {
      return `₹${(numAmount / 10000000).toFixed(2)} Cr`;
    } else if (numAmount >= 100000) {
      return `₹${(numAmount / 100000).toFixed(2)} L`;
    } else {
      return `₹${numAmount.toLocaleString()}`;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center text-red-600">
          <p className="text-lg font-medium mb-2">Error loading work orders</p>
          <p className="text-sm">{error}</p>
          <button
            onClick={() => fetchWorkOrders(1, true)}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header with Controls */}
      <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h2 className="text-xl font-semibold text-gray-900">Work Orders</h2>
          
          <div className="flex flex-col sm:flex-row gap-2">
            {/* Sort Controls */}
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'date' | 'amount' | 'status')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="date">Sort by Date</option>
                <option value="amount">Sort by Amount</option>
                <option value="status">Sort by Status</option>
              </select>
              
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm hover:bg-gray-50 transition"
                title={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                showFilters || hasActiveFilters
                  ? 'bg-blue-100 text-blue-700 border-2 border-blue-300'
                  : 'bg-gray-100 text-gray-700 border-2 border-gray-300'
              }`}
            >
              Filters
              {hasActiveFilters && (
                <span className="ml-1 bg-blue-600 text-white text-xs px-1.5 py-0.5 rounded-full">
                  {Object.values(filters).filter(v => v !== '').length}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Filters */}
        {showFilters && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Categories</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              {/* Amount Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Amount (₹ Lakhs)
                </label>
                <input
                  type="number"
                  value={filters.minAmount}
                  onChange={(e) => setFilters(prev => ({ ...prev, minAmount: e.target.value }))}
                  placeholder="0"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Amount (₹ Lakhs)
                </label>
                <input
                  type="number"
                  value={filters.maxAmount}
                  onChange={(e) => setFilters(prev => ({ ...prev, maxAmount: e.target.value }))}
                  placeholder="No limit"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Verification Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={filters.verificationStatus}
                  onChange={(e) => setFilters(prev => ({ ...prev, verificationStatus: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">All Statuses</option>
                  {verificationStatuses.map(status => (
                    <option key={status} value={status}>
                      {status.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  From Date
                </label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  To Date
                </label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters(prev => ({ ...prev, dateTo: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Filter Actions */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 font-medium"
              >
                Clear All
              </button>
              <button
                onClick={() => setShowFilters(false)}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 transition"
              >
                Apply Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Work Orders List */}
      {workOrders.length === 0 && !isLoading ? (
        <div className="p-8 text-center text-gray-500">
          <div className="text-4xl mb-4">📋</div>
          <p className="text-lg font-medium mb-2">No work orders found</p>
          <p className="text-sm">
            {hasActiveFilters 
              ? 'Try adjusting your filters to see more results.'
              : 'No work orders have been recorded for this ward yet.'
            }
          </p>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="mt-4 px-4 py-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {workOrders.map((order) => (
            <div key={order.workOrderId} className="p-4 sm:p-6 hover:bg-gray-50 transition">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex-1 min-w-0">
                  {/* Mobile-first layout */}
                  <div className="block sm:hidden">
                    <h3 className="text-sm font-medium text-gray-900 mb-2 line-clamp-2">
                      {order.description}
                    </h3>
                    
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {order.category}
                        </span>
                        <span className="text-sm font-medium text-gray-900">
                          {formatAmount(order.sanctionedAmount)}
                        </span>
                      </div>
                      
                      <div className="text-xs text-gray-500 space-y-1">
                        <div>Date: {formatDate(order.workOrderDate)}</div>
                        {order.contractor && (
                          <div>Contractor: {order.contractor.name}</div>
                        )}
                      </div>
                      
                      <div className="mt-2">
                        <VerificationBadge 
                          status={order.verificationStatus as "Unverified" | "Verified" | "Partially_Verified" | "Disputed"} 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Desktop layout */}
                  <div className="hidden sm:block">
                    <h3 className="text-sm font-medium text-gray-900 mb-2">
                      {order.description}
                    </h3>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {order.category}
                      </span>
                      <span className="font-medium text-gray-900">
                        {formatAmount(order.sanctionedAmount)}
                      </span>
                      <span>{formatDate(order.workOrderDate)}</span>
                      {order.contractor && (
                        <span>Contractor: {order.contractor.name}</span>
                      )}
                    </div>
                    
                    <div className="mt-2">
                      <VerificationBadge 
                        status={order.verificationStatus as "Unverified" | "Verified" | "Partially_Verified" | "Disputed"} 
                      />
                    </div>
                  </div>
                </div>
                
                <Link
                  href={`/work-order/${order.workOrderId}`}
                  className="flex-shrink-0 text-blue-600 hover:text-blue-800 text-sm font-medium px-3 py-2 rounded-lg hover:bg-blue-50 transition"
                >
                  <span className="hidden sm:inline">View Details →</span>
                  <span className="sm:hidden">View →</span>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Load More Button */}
      {hasMore && (
        <div className="px-4 sm:px-6 py-4 border-t border-gray-200 text-center">
          <button
            onClick={handleLoadMore}
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}

      {/* Loading State */}
      {isLoading && workOrders.length === 0 && (
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading work orders...</p>
        </div>
      )}
    </div>
  );
}
