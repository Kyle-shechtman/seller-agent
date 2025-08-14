import { NextRequest, NextResponse } from 'next/server';
import 'dotenv/config';
import { SellerAgent } from '@/lib/seller-agent';
import { 
  type NegotiationContext,
  type Offer,
  type Listing,
  type SellerPreferences 
} from '@/lib/types';

// Load environment variables
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { listing, offer, sellerPreferences } = body;

    // Validate required fields
    if (!listing || !offer || !sellerPreferences) {
      return NextResponse.json(
        { error: 'Missing required fields: listing, offer, sellerPreferences' },
        { status: 400 }
      );
    }

    // Check API key
    if (!OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    // Initialize the Seller Agent
    const agent = new SellerAgent({
      openaiApiKey: OPENAI_API_KEY,
      model: 'gpt-4o-mini',
      debugMode: true
    });

    // Create negotiation context
    const context: NegotiationContext = {
      listing: listing as Listing,
      currentOffer: offer as Offer,
      recentOffers: [offer as Offer],
      sellerPreferences: sellerPreferences as SellerPreferences,
      conversationHistory: []
    };

    // Generate unique context ID
    const contextId = `web_test_${Date.now()}`;
    
    // Set up context for the agent
    SellerAgent.setupDemoContext(contextId, context);

    // Process the offer
    const result = await agent.processOffer(contextId);

    return NextResponse.json({
      success: true,
      result: {
        decision: result.decision,
        analysis: result.analysis,
        executed: result.executed,
        error: result.error
      },
      context: {
        listing,
        offer,
        sellerPreferences
      }
    });

  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error occurred' 
      },
      { status: 500 }
    );
  }
}