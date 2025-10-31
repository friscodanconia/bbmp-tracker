import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { workOrders, wards } from '@/drizzle/schema';
import { and, desc, isNotNull, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '6');

    // Fetch featured projects:
    // - Has GPS coordinates (for Street View)
    // - High value (top spending)
    // - Recent work orders
    // - Order by sanctioned amount descending
    const featuredProjects = await db
      .select({
        workOrderId: workOrders.workOrderId,
        workOrderNumber: workOrders.workOrderNumber,
        description: workOrders.description,
        category: workOrders.category,
        sanctionedAmount: workOrders.sanctionedAmount,
        workOrderDate: workOrders.workOrderDate,
        locationLat: workOrders.locationLat,
        locationLng: workOrders.locationLng,
        wardNumberNew: wards.wardNumberNew,
        wardNameOfficial: wards.wardNameOfficial,
      })
      .from(workOrders)
      .leftJoin(wards, sql`${workOrders.wardUid} = ${wards.wardUid}`)
      .where(
        and(
          isNotNull(workOrders.locationLat),
          isNotNull(workOrders.locationLng)
        )
      )
      .orderBy(desc(workOrders.sanctionedAmount))
      .limit(limit);

    return NextResponse.json({
      projects: featuredProjects.map(p => ({
        workOrderId: p.workOrderId,
        workOrderNumber: p.workOrderNumber,
        description: p.description,
        category: p.category,
        sanctionedAmount: Number(p.sanctionedAmount) || 0,
        locationLat: p.locationLat,
        locationLng: p.locationLng,
        wardNumberNew: p.wardNumberNew,
      })),
    });
  } catch (error) {
    console.error('Error fetching featured projects:', error);
    return NextResponse.json(
      { error: 'Failed to fetch featured projects', projects: [] },
      { status: 500 }
    );
  }
}

