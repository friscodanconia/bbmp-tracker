import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { wards, workOrders } from '@/drizzle/schema';
import { eq, sql, and, isNotNull } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: wardId } = await params;

    // Get the ward details first
    let ward;
    if (/^\d+$/.test(wardId)) {
      ward = await db
        .select()
        .from(wards)
        .where(eq(wards.wardNumberNew, parseInt(wardId)))
        .limit(1);
    } else {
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

    const currentWard = ward[0];
    const actualWardId = currentWard.wardUid;

    // Get current ward statistics
    const currentStats = await db
      .select({
        totalWorkOrders: sql<number>`COUNT(*)`,
        totalSpending: sql<number>`COALESCE(SUM(${workOrders.sanctionedAmount}), 0)`,
        avgWorkOrderAmount: sql<number>`COALESCE(AVG(${workOrders.sanctionedAmount}), 0)`,
        verifiedCount: sql<number>`COUNT(*) FILTER (WHERE ${workOrders.verificationStatus} = 'Verified')`,
        categoryCount: sql<number>`COUNT(DISTINCT ${workOrders.category})`,
      })
      .from(workOrders)
      .where(eq(workOrders.wardUid, actualWardId));

    // Get city-wide aggregate stats (much more efficient than joining all wards)
    const cityWideStats = await db
      .select({
        totalWards: sql<number>`COUNT(DISTINCT ${workOrders.wardUid})`,
        avgWorkOrders: sql<number>`COUNT(*) / COUNT(DISTINCT ${workOrders.wardUid})`,
        avgSpending: sql<number>`SUM(${workOrders.sanctionedAmount}) / COUNT(DISTINCT ${workOrders.wardUid})`,
      })
      .from(workOrders);

    // Get this ward's ranking by work orders
    const workOrderRanking = await db
      .select({
        rank: sql<number>`COUNT(*) + 1`,
      })
      .from(
        db
          .select({
            wardUid: workOrders.wardUid,
            count: sql<number>`COUNT(*)`.as('count'),
          })
          .from(workOrders)
          .groupBy(workOrders.wardUid)
          .as('ward_counts')
      )
      .where(sql`count > (SELECT COUNT(*) FROM ${workOrders} WHERE ${workOrders.wardUid} = ${actualWardId})`);

    // Get this ward's ranking by spending
    const spendingRanking = await db
      .select({
        rank: sql<number>`COUNT(*) + 1`,
      })
      .from(
        db
          .select({
            wardUid: workOrders.wardUid,
            total: sql<number>`SUM(${workOrders.sanctionedAmount})`.as('total'),
          })
          .from(workOrders)
          .groupBy(workOrders.wardUid)
          .as('ward_totals')
      )
      .where(sql`total > (SELECT SUM(${workOrders.sanctionedAmount}) FROM ${workOrders} WHERE ${workOrders.wardUid} = ${actualWardId})`);

    // Get best performing wards
    const bestWorkOrdersWard = await db
      .select({
        wardName: wards.wardNameOfficial,
        wardNumber: wards.wardNumberNew,
        value: sql<number>`COUNT(*)`,
      })
      .from(workOrders)
      .innerJoin(wards, eq(workOrders.wardUid, wards.wardUid))
      .groupBy(wards.wardUid, wards.wardNameOfficial, wards.wardNumberNew)
      .orderBy(sql`COUNT(*) DESC`)
      .limit(1);

    const bestSpendingWard = await db
      .select({
        wardName: wards.wardNameOfficial,
        wardNumber: wards.wardNumberNew,
        value: sql<number>`SUM(${workOrders.sanctionedAmount})`,
      })
      .from(workOrders)
      .innerJoin(wards, eq(workOrders.wardUid, wards.wardUid))
      .groupBy(wards.wardUid, wards.wardNameOfficial, wards.wardNumberNew)
      .orderBy(sql`SUM(${workOrders.sanctionedAmount}) DESC`)
      .limit(1);

    // Get total wards count
    const totalWardsCount = await db
      .select({ count: sql<number>`COUNT(*)` })
      .from(wards);

    const current = currentStats[0];
    const cityStats = cityWideStats[0];
    const totalWards = Number(totalWardsCount[0].count);
    const workOrdersRank = Number(workOrderRanking[0]?.rank || 1);
    const spendingRank = Number(spendingRanking[0]?.rank || 1);
    
    const workOrdersPercentile = ((totalWards - workOrdersRank + 1) / totalWards) * 100;
    const spendingPercentile = ((totalWards - spendingRank + 1) / totalWards) * 100;

    const similarAvg = {
      totalWorkOrders: Number(cityStats.avgWorkOrders),
      totalSpending: Number(cityStats.avgSpending),
      avgWorkOrderAmount: Number(cityStats.avgSpending) / Number(cityStats.avgWorkOrders) || 0,
      verifiedCount: 0,
    };

    const cityAvg = {
      totalWorkOrders: Number(cityStats.avgWorkOrders),
      totalSpending: Number(cityStats.avgSpending),
      avgWorkOrderAmount: Number(cityStats.avgSpending) / Number(cityStats.avgWorkOrders) || 0,
      verifiedCount: 0,
    };

    // Get most recent work order date
    const latestWorkOrder = await db
      .select({
        workOrderDate: workOrders.workOrderDate,
      })
      .from(workOrders)
      .where(eq(workOrders.wardUid, actualWardId))
      .orderBy(sql`${workOrders.workOrderDate} DESC`)
      .limit(1);

    return NextResponse.json({
      ward: {
        wardUid: currentWard.wardUid,
        wardNumber: currentWard.wardNumberNew,
        wardName: currentWard.wardNameOfficial,
        zone: currentWard.zone,
      },
      currentStats: {
        totalWorkOrders: Number(current.totalWorkOrders),
        totalSpending: Number(current.totalSpending),
        avgWorkOrderAmount: Number(current.avgWorkOrderAmount),
        verifiedCount: Number(current.verifiedCount),
        categoryCount: Number(current.categoryCount),
        latestWorkOrderDate: latestWorkOrder[0]?.workOrderDate || null,
      },
      comparison: {
        similarWards: {
          count: totalWards,
          zone: 'All Bangalore wards',
          averages: similarAvg,
        },
        cityWide: {
          totalWards: totalWards,
          averages: cityAvg,
        },
        percentiles: {
          workOrders: Math.round(workOrdersPercentile),
          spending: Math.round(spendingPercentile),
        },
        rankings: {
          workOrders: {
            rank: workOrdersRank,
            total: totalWards,
          },
          spending: {
            rank: spendingRank,
            total: totalWards,
          },
        },
        benchmarks: {
          best: {
            workOrders: {
              ward: bestWorkOrdersWard[0].wardName,
              wardNumber: bestWorkOrdersWard[0].wardNumber,
              value: Number(bestWorkOrdersWard[0].value),
            },
            spending: {
              ward: bestSpendingWard[0].wardName,
              wardNumber: bestSpendingWard[0].wardNumber,
              value: Number(bestSpendingWard[0].value),
            },
          },
          worst: {
            workOrders: {
              ward: 'N/A',
              wardNumber: 0,
              value: 0,
            },
          },
        },
      },
    });
  } catch (error) {
    console.error('Error fetching ward comparison:', error);
    return NextResponse.json(
      { error: 'Failed to fetch ward comparison' },
      { status: 500 }
    );
  }
}

