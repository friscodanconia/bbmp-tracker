import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { workOrders, contractors, wards } from '@/drizzle/schema';
import { eq, and, gte, lte, desc, asc, like, sql } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: wardId } = await params;
    const searchParams = request.nextUrl.searchParams;
    
    // Check if wardId is a number (ward number) or UUID and get the actual ward UUID
    let actualWardId;
    if (/^\d+$/.test(wardId)) {
      // If it's a number, search by ward number to get the UUID
      const ward = await db
        .select({ wardUid: wards.wardUid })
        .from(wards)
        .where(eq(wards.wardNumberNew, parseInt(wardId)))
        .limit(1);
      
      if (!ward.length) {
        return NextResponse.json(
          { error: 'Ward not found' },
          { status: 404 }
        );
      }
      actualWardId = ward[0].wardUid;
    } else {
      // If it's a UUID, use it directly
      actualWardId = wardId;
    }
    
    // Filter parameters
    const category = searchParams.get('category');
    const minAmount = searchParams.get('min_amount');
    const maxAmount = searchParams.get('max_amount');
    const status = searchParams.get('status');
    const dateFrom = searchParams.get('date_from');
    const dateTo = searchParams.get('date_to');
    const contractor = searchParams.get('contractor');
    
    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('page_size') || '20');
    
    // Sorting parameters
    const sortBy = searchParams.get('sort_by') || 'date';
    const sortOrder = searchParams.get('sort_order') || 'desc';

    // Build conditions
    const conditions = [eq(workOrders.wardUid, actualWardId)];
    
    if (category) {
      conditions.push(eq(workOrders.category, category));
    }
    if (minAmount) {
      conditions.push(gte(workOrders.sanctionedAmount, minAmount));
    }
    if (maxAmount) {
      conditions.push(lte(workOrders.sanctionedAmount, maxAmount));
    }
    if (status) {
      conditions.push(eq(workOrders.verificationStatus, status));
    }
    if (dateFrom) {
      conditions.push(gte(workOrders.workOrderDate, dateFrom));
    }
    if (dateTo) {
      conditions.push(lte(workOrders.workOrderDate, dateTo));
    }
    if (contractor) {
      conditions.push(like(contractors.canonicalName, `%${contractor}%`));
    }

    // Build order by clause
    let orderByClause;
    switch (sortBy) {
      case 'amount':
        orderByClause = sortOrder === 'asc' 
          ? asc(workOrders.sanctionedAmount)
          : desc(workOrders.sanctionedAmount);
        break;
      case 'status':
        orderByClause = sortOrder === 'asc'
          ? asc(workOrders.verificationStatus)
          : desc(workOrders.verificationStatus);
        break;
      case 'date':
      default:
        orderByClause = sortOrder === 'asc'
          ? asc(workOrders.workOrderDate)
          : desc(workOrders.workOrderDate);
        break;
    }

    // Get total count for pagination
    const totalCountResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(workOrders)
      .leftJoin(contractors, eq(workOrders.contractorId, contractors.contractorId))
      .where(and(...conditions));

    const totalCount = totalCountResult[0]?.count || 0;
    const totalPages = Math.ceil(totalCount / pageSize);
    const hasMore = page < totalPages;

    // Fetch work orders with contractor info
    const results = await db
      .select({
        workOrder: workOrders,
        contractor: {
          id: contractors.contractorId,
          name: contractors.canonicalName,
        },
      })
      .from(workOrders)
      .leftJoin(contractors, eq(workOrders.contractorId, contractors.contractorId))
      .where(and(...conditions))
      .orderBy(orderByClause)
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    return NextResponse.json({
      items: results.map(r => ({
        ...r.workOrder,
        contractor: r.contractor,
        contractorName: r.contractor?.name || null,
      })),
      pagination: {
        page,
        pageSize,
        total: totalCount,
        totalPages,
        hasMore,
      },
    });
  } catch (error) {
    console.error('Error fetching work orders:', error);
    return NextResponse.json(
      { error: 'Failed to fetch work orders' },
      { status: 500 }
    );
  }
}
