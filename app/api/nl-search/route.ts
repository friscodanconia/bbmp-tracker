import { NextRequest, NextResponse } from 'next/server';
import { getClientKey, rateLimit } from '@/lib/rate-limit';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { db } from '@/lib/db';
import { wards, workOrders } from '@/drizzle/schema';
import { eq, sql, and, gte, lte, like, desc } from 'drizzle-orm';

// Initialize Gemini AI
const genAI = process.env.GEMINI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
  : null;

interface QueryIntent {
  type: 'filter' | 'compare' | 'explain' | 'status' | 'general';
  ward?: string;
  wardNumber?: number;
  compareWard?: string;
  compareWardNumber?: number;
  category?: string;
  timeRange?: string;
  keywords?: string[];
}

export async function POST(request: NextRequest) {
  try {
    // Rate limit: 10 req/min per IP for AI search
    const key = getClientKey(request, 'nl-search');
    const rl = rateLimit(key, { windowMs: 60_000, max: 10, keyPrefix: 'nl-search' });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: 'Too many AI queries. Please wait a moment.' },
        { status: 429, headers: { 'Retry-After': Math.ceil(rl.resetMs / 1000).toString() } }
      );
    }

    if (!genAI) {
      return NextResponse.json(
        { error: 'Gemini API is not configured. Please add GEMINI_API_KEY to your environment.' },
        { status: 500 }
      );
    }

    const { query, context } = await request.json();

    if (!query || query.trim().length === 0) {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      );
    }

    // Step 1: Use Gemini to understand the query intent
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

    const intentPrompt = `You are a civic data assistant for Bangalore's BBMP (municipal corporation).
Analyze this user query and extract structured intent.

Available data:
- 243 wards in Bangalore
- Work orders (roads, drainage, street lighting, garbage collection, etc.)
- Time period: 2022-2024
- Spending data for each ward

User query: "${query}"
${context?.currentWard ? `User's current ward: ${context.currentWard}` : ''}

Extract:
1. Query type: filter, compare, explain, status, or general
2. Ward name(s) mentioned (if any)
3. Category mentioned (roads, drainage, potholes, garbage, street lights, etc.)
4. Time range (if mentioned: last month, last 6 months, this year, etc.)
5. Keywords

Respond ONLY with valid JSON:
{
  "type": "filter|compare|explain|status|general",
  "ward": "ward name or null",
  "compareWard": "second ward name or null",
  "category": "category or null",
  "timeRange": "6 months|1 year|2 years or null",
  "keywords": ["keyword1", "keyword2"]
}`;

    const intentResult = await model.generateContent(intentPrompt);
    const intentText = intentResult.response.text();
    
    // Parse JSON from Gemini response (it might have markdown formatting)
    let intent: QueryIntent;
    try {
      const jsonMatch = intentText.match(/\{[\s\S]*\}/);
      intent = jsonMatch ? JSON.parse(jsonMatch[0]) : { type: 'general', keywords: [] };
    } catch (e) {
      intent = { type: 'general', keywords: [] };
    }

    // Step 2: Fetch relevant data based on intent
    let data: any = {};

    if (intent.type === 'compare' && intent.ward && intent.compareWard) {
      // Compare two wards
      data = await compareTwoWards(intent.ward, intent.compareWard);
    } else if (intent.type === 'filter' && intent.ward) {
      // Filter work orders for a ward
      data = await filterWorkOrders(intent.ward, intent.category, intent.timeRange);
    } else if (intent.type === 'explain' && intent.ward) {
      // Explain ward performance
      data = await explainWardPerformance(intent.ward);
    } else if (intent.type === 'status' && intent.keywords) {
      // Check status of specific issues
      data = await checkIssueStatus(intent.keywords, intent.ward);
    } else {
      // General query - provide overview
      data = await getGeneralOverview(context?.currentWard);
    }

    // Step 3: Use Gemini to format response naturally
    const responsePrompt = `You are a helpful civic assistant for Bangalore residents.

User asked: "${query}"

Data retrieved:
${JSON.stringify(data, null, 2)}

Provide a helpful, conversational response:
1. Answer their question directly
2. Use specific numbers from the data
3. Be empathetic and helpful
4. Suggest 2-3 actionable next steps
5. Keep it concise (max 200 words)

Format your response as a friendly conversation. Use rupee symbol ₹ for amounts.`;

    const responseResult = await model.generateContent(responsePrompt);
    const responseText = responseResult.response.text();

    // Step 4: Generate quick action buttons
    const actions = generateQuickActions(intent, data);

    return NextResponse.json({
      response: responseText,
      intent,
      data,
      actions,
      context: {
        ward: intent.ward || context?.currentWard,
        category: intent.category,
      }
    });

  } catch (error) {
    console.error('NL Search error:', error);
    return NextResponse.json(
      { error: 'Failed to process your query. Please try rephrasing.' },
      { status: 500 }
    );
  }
}

// Helper functions to query database

async function compareTwoWards(ward1: string, ward2: string) {
  // Find wards by name
  const wardsData = await db
    .select()
    .from(wards)
    .where(
      sql`LOWER(${wards.wardNameOfficial}) LIKE LOWER(${`%${ward1}%`}) 
      OR LOWER(${wards.wardNameOfficial}) LIKE LOWER(${`%${ward2}%`})`
    )
    .limit(2);

  if (wardsData.length < 2) {
    return { error: 'Could not find both wards' };
  }

  // Get stats for both wards
  const stats = await Promise.all(wardsData.map(async (ward) => {
    const wardStats = await db
      .select({
        totalWorkOrders: sql<number>`COUNT(*)`,
        totalSpending: sql<number>`COALESCE(SUM(${workOrders.sanctionedAmount}), 0)`,
        categories: sql<number>`COUNT(DISTINCT ${workOrders.category})`,
      })
      .from(workOrders)
      .where(eq(workOrders.wardUid, ward.wardUid));

    return {
      ward: ward.wardNameOfficial,
      wardNumber: ward.wardNumberNew,
      ...wardStats[0]
    };
  }));

  return { wards: stats };
}

async function filterWorkOrders(ward: string, category?: string | null, timeRange?: string | null) {
  // Find ward
  const wardData = await db
    .select()
    .from(wards)
    .where(sql`LOWER(${wards.wardNameOfficial}) LIKE LOWER(${`%${ward}%`})`)
    .limit(1);

  if (!wardData.length) {
    return { error: 'Ward not found' };
  }

  // Calculate date filter
  let dateFilter;
  if (timeRange) {
    const months = timeRange.includes('6 months') ? 6 : timeRange.includes('1 year') ? 12 : 24;
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - months);
    dateFilter = gte(workOrders.workOrderDate, cutoffDate.toISOString().split('T')[0]);
  }

  // Build query
  const conditions = [eq(workOrders.wardUid, wardData[0].wardUid)];
  if (category) {
    conditions.push(sql`LOWER(${workOrders.category}) LIKE LOWER(${`%${category}%`})`);
  }
  if (dateFilter) {
    conditions.push(dateFilter);
  }

  const orders = await db
    .select({
      workOrderNumber: workOrders.workOrderNumber,
      description: workOrders.description,
      category: workOrders.category,
      sanctionedAmount: workOrders.sanctionedAmount,
      workOrderDate: workOrders.workOrderDate,
    })
    .from(workOrders)
    .where(and(...conditions))
    .orderBy(desc(workOrders.workOrderDate))
    .limit(10);

  const total = await db
    .select({ count: sql<number>`COUNT(*)` })
    .from(workOrders)
    .where(and(...conditions));

  return {
    ward: wardData[0].wardNameOfficial,
    wardNumber: wardData[0].wardNumberNew,
    workOrders: orders,
    totalFound: Number(total[0].count),
    filters: { category, timeRange }
  };
}

async function explainWardPerformance(ward: string) {
  // Find ward
  const wardData = await db
    .select()
    .from(wards)
    .where(sql`LOWER(${wards.wardNameOfficial}) LIKE LOWER(${`%${ward}%`})`)
    .limit(1);

  if (!wardData.length) {
    return { error: 'Ward not found' };
  }

  // Get comprehensive stats
  const stats = await db
    .select({
      totalWorkOrders: sql<number>`COUNT(*)`,
      totalSpending: sql<number>`COALESCE(SUM(${workOrders.sanctionedAmount}), 0)`,
      avgAmount: sql<number>`COALESCE(AVG(${workOrders.sanctionedAmount}), 0)`,
      categories: sql<number>`COUNT(DISTINCT ${workOrders.category})`,
    })
    .from(workOrders)
    .where(eq(workOrders.wardUid, wardData[0].wardUid));

  // Get top categories
  const topCategories = await db
    .select({
      category: workOrders.category,
      count: sql<number>`COUNT(*)`,
      totalSpent: sql<number>`SUM(${workOrders.sanctionedAmount})`,
    })
    .from(workOrders)
    .where(eq(workOrders.wardUid, wardData[0].wardUid))
    .groupBy(workOrders.category)
    .orderBy(sql`COUNT(*) DESC`)
    .limit(3);

  // Get city average for comparison
  const cityAvg = await db
    .select({
      avgWorkOrders: sql<number>`COUNT(*) / COUNT(DISTINCT ${workOrders.wardUid})`,
      avgSpending: sql<number>`SUM(${workOrders.sanctionedAmount}) / COUNT(DISTINCT ${workOrders.wardUid})`,
    })
    .from(workOrders);

  return {
    ward: wardData[0].wardNameOfficial,
    wardNumber: wardData[0].wardNumberNew,
    stats: stats[0],
    topCategories,
    cityAverage: cityAvg[0]
  };
}

async function checkIssueStatus(keywords: string[], ward?: string | null) {
  const searchTerm = keywords.join(' ');
  
  let query = db
    .select({
      workOrderNumber: workOrders.workOrderNumber,
      description: workOrders.description,
      category: workOrders.category,
      sanctionedAmount: workOrders.sanctionedAmount,
      workOrderDate: workOrders.workOrderDate,
      wardName: wards.wardNameOfficial,
    })
    .from(workOrders)
    .innerJoin(wards, eq(workOrders.wardUid, wards.wardUid))
    .where(sql`LOWER(${workOrders.description}) LIKE LOWER(${`%${searchTerm}%`})`)
    .orderBy(desc(workOrders.workOrderDate))
    .limit(5);

  const results = await query;

  return {
    searchTerm,
    results,
    count: results.length
  };
}

async function getGeneralOverview(currentWard?: string) {
  const totalStats = await db
    .select({
      totalWorkOrders: sql<number>`COUNT(*)`,
      totalSpending: sql<number>`SUM(${workOrders.sanctionedAmount})`,
      totalWards: sql<number>`COUNT(DISTINCT ${workOrders.wardUid})`,
    })
    .from(workOrders);

  return {
    overview: totalStats[0],
    currentWard
  };
}

function generateQuickActions(intent: QueryIntent, data: any) {
  const actions = [];

  if (intent.ward && data.wardNumber) {
    actions.push({
      label: 'View Full Ward Details',
      action: 'navigate',
      url: `/ward/${data.wardNumber}`
    });
  }

  if (intent.type === 'compare' && data.wards) {
    data.wards.forEach((ward: any) => {
      actions.push({
        label: `View ${ward.ward}`,
        action: 'navigate',
        url: `/ward/${ward.wardNumber}`
      });
    });
  }

  if (intent.category) {
    actions.push({
      label: `See All ${intent.category} Work`,
      action: 'filter',
      category: intent.category
    });
  }

  actions.push({
    label: 'Browse All Wards',
    action: 'navigate',
    url: '/wards'
  });

  return actions.slice(0, 3); // Max 3 actions
}

