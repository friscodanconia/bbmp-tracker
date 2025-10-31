import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { wards, workOrders } from '@/drizzle/schema';
import { desc, asc, sql } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sortBy = searchParams.get('sort_by') || 'ward_number_new';
    const sortOrder = searchParams.get('sort_order') || 'asc';
    const order = searchParams.get('order') || sortOrder; // Support both sort_order and order params
    const limit = parseInt(searchParams.get('limit') || '100');
    const offset = parseInt(searchParams.get('offset') || '0');

    let results;
    
    // If sorting by total spending, we need to join with work orders
    if (sortBy === 'total_spending') {
      const orderFn = order === 'desc' ? desc : asc;
      
      results = await db
        .select({
          wardUid: wards.wardUid,
          wardNumberNew: wards.wardNumberNew,
          wardNumberOld: wards.wardNumberOld,
          wardNameOfficial: wards.wardNameOfficial,
          corporation: wards.corporation,
          zone: wards.zone,
          areaSqKm: wards.areaSqKm,
          population: wards.population,
          totalSpending: sql<number>`COALESCE(SUM(${workOrders.sanctionedAmount}), 0)`,
        })
        .from(wards)
        .leftJoin(workOrders, sql`${wards.wardUid} = ${workOrders.wardUid}`)
        .groupBy(wards.wardUid)
        .orderBy(orderFn(sql`COALESCE(SUM(${workOrders.sanctionedAmount}), 0)`))
        .limit(limit)
        .offset(offset);
    } else {
      // Build query with ordering and pagination for other fields
      const orderFn = order === 'desc' ? desc : asc;
      
      // Determine sort column with proper type checking
      let orderByColumn;
      if (sortBy === 'ward_number_new') orderByColumn = wards.wardNumberNew;
      else if (sortBy === 'ward_number_old') orderByColumn = wards.wardNumberOld;
      else if (sortBy === 'ward_name_official') orderByColumn = wards.wardNameOfficial;
      else if (sortBy === 'zone') orderByColumn = wards.zone;
      else if (sortBy === 'population') orderByColumn = wards.population;
      else orderByColumn = wards.wardNumberNew; // default
      
      results = await db.select({
        wardUid: wards.wardUid,
        wardNumberNew: wards.wardNumberNew,
        wardNumberOld: wards.wardNumberOld,
        wardNameOfficial: wards.wardNameOfficial,
        corporation: wards.corporation,
        zone: wards.zone,
        areaSqKm: wards.areaSqKm,
        population: wards.population,
        totalSpending: sql<number>`0`, // Placeholder, can be calculated separately if needed
      })
      .from(wards)
      .orderBy(orderFn(orderByColumn))
      .limit(limit)
      .offset(offset);
    }

    return NextResponse.json({
      wards: results,
      pagination: {
        limit,
        offset,
        total: results.length,
      },
    });
  } catch (error) {
    console.error('Error fetching wards:', error);
    return NextResponse.json(
      { error: 'Failed to fetch wards' },
      { status: 500 }
    );
  }
}
