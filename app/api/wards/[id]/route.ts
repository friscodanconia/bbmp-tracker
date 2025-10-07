import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { wards, workOrders } from '@/drizzle/schema';
import { eq, sql } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: wardId } = await params;

    // Check if wardId is a number (ward number) or UUID
    let ward;
    if (/^\d+$/.test(wardId)) {
      // If it's a number, search by ward number
      ward = await db
        .select()
        .from(wards)
        .where(eq(wards.wardNumberNew, parseInt(wardId)))
        .limit(1);
    } else {
      // If it's a UUID, search by ward UID
      ward = await db
        .select()
        .from(wards)
        .where(eq(wards.wardUid, wardId))
        .limit(1);
    }

    if (!ward.length) {
      return NextResponse.json(
        { error: 'Ward not found' },
        { status: 404 }
      );
    }

    // Use the ward UUID for work orders queries
    const actualWardId = ward[0].wardUid;

    // Fetch summary statistics
    const stats = await db
      .select({
        totalSpending: sql<number>`COALESCE(SUM(${workOrders.sanctionedAmount}), 0)`,
        totalWorkOrders: sql<number>`COUNT(*)`,
        verifiedCount: sql<number>`COUNT(*) FILTER (WHERE ${workOrders.verificationStatus} = 'Verified')`,
      })
      .from(workOrders)
      .where(eq(workOrders.wardUid, actualWardId));

    // Fetch top categories
    const topCategories = await db
      .select({
        category: workOrders.category,
        count: sql<number>`COUNT(*)`,
        totalAmount: sql<number>`SUM(${workOrders.sanctionedAmount})`,
      })
      .from(workOrders)
      .where(eq(workOrders.wardUid, actualWardId))
      .groupBy(workOrders.category)
      .orderBy(sql`SUM(${workOrders.sanctionedAmount}) DESC`)
      .limit(5);

    return NextResponse.json({
      ward: ward[0],
      stats: stats[0],
      topCategories,
    });
  } catch (error) {
    console.error('Error fetching ward details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch ward details' },
      { status: 500 }
    );
  }
}
