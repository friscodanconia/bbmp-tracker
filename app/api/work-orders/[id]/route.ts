import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { workOrders, contractors, wards } from '@/drizzle/schema';
import { eq } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: workOrderId } = await params;

    // Fetch work order with contractor and ward info
    const results = await db
      .select({
        workOrder: workOrders,
        contractor: {
          id: contractors.contractorId,
          name: contractors.canonicalName,
        },
        ward: {
          id: wards.wardUid,
          number: wards.wardNumberNew,
          numberOld: wards.wardNumberOld,
          name: wards.wardNameOfficial,
        },
      })
      .from(workOrders)
      .leftJoin(contractors, eq(workOrders.contractorId, contractors.contractorId))
      .leftJoin(wards, eq(workOrders.wardUid, wards.wardUid))
      .where(eq(workOrders.workOrderId, workOrderId))
      .limit(1);

    if (!results.length) {
      return NextResponse.json(
        { error: 'Work order not found' },
        { status: 404 }
      );
    }

    const result = results[0];

    return NextResponse.json({
      ...result.workOrder,
      contractor: result.contractor,
      ward: result.ward,
    });
  } catch (error) {
    console.error('Error fetching work order:', error);
    return NextResponse.json(
      { error: 'Failed to fetch work order' },
      { status: 500 }
    );
  }
}
