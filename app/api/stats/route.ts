import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { workOrders, wards } from '@/drizzle/schema';
import { sql } from 'drizzle-orm';

export async function GET() {
  try {
    // Get total work orders count
    const totalWorkOrdersResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(workOrders);

    // Get total spending
    const totalSpendingResult = await db
      .select({ total: sql<number>`sum(${workOrders.sanctionedAmount})` })
      .from(workOrders);

    // Get verified work orders count
    const verifiedCountResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(workOrders)
      .where(sql`${workOrders.verificationStatus} = 'Verified'`);

    // Get total wards count
    const totalWardsResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(wards);

    const totalWorkOrders = totalWorkOrdersResult[0]?.count || 0;
    const totalSpending = totalSpendingResult[0]?.total || 0;
    const verifiedCount = verifiedCountResult[0]?.count || 0;
    const totalWards = totalWardsResult[0]?.count || 0;

    const verifiedPercentage = totalWorkOrders > 0 ? (verifiedCount / totalWorkOrders) * 100 : 0;

    return NextResponse.json({
      totalWorkOrders,
      totalSpending: totalSpending.toString(),
      verifiedCount,
      verifiedPercentage,
      totalWards,
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
