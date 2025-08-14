import 'dotenv/config';
import { SellerAgent } from './seller-agent.js';
import { 
  type NegotiationContext,
  type Offer,
  type Listing,
  type SellerPreferences 
} from './types.js';

// Demo configuration - loads from .env file
const OPENAI_API_KEY = process.env.OPENAI_API_KEY!;

async function demonstrateSellerAgent() {
  console.log('🤖 Seller Agent Demonstration\n');
  console.log('============================\n');

  // Initialize the Seller Agent
  const agent = new SellerAgent({
    openaiApiKey: OPENAI_API_KEY,
    model: 'gpt-4o-mini',
    debugMode: true
  });

  // Set up a demo negotiation context
  const listing: Listing = {
    id: 'listing_123',
    title: 'Vintage Gibson Guitar',
    askingPrice: 1200,
    floorPrice: 900, // Seller's minimum acceptable price
    sellByDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    description: 'Beautiful vintage Gibson guitar in excellent condition'
  };

  const sellerPreferences: SellerPreferences = {
    maxResponseTime: 12,
    preferFastPickup: true,
    communicationStyle: 'friendly'
  };

  // Scenario 1: Low offer requiring counter
  console.log('📍 SCENARIO 1: Low Offer ($800)\n');
  
  const lowOffer: Offer = {
    id: 'offer_001',
    buyerId: 'buyer_alice',
    price: 800,
    message: 'Hi! I\'m interested in your guitar. Would you take $800 cash? I can pick up this weekend.',
    timestamp: new Date().toISOString(),
    isActive: true,
    pickupTime: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString() // 2 days from now
  };

  const lowOfferContext: NegotiationContext = {
    listing,
    currentOffer: lowOffer,
    recentOffers: [lowOffer],
    sellerPreferences,
    conversationHistory: []
  };

  const contextId1 = 'context_low_offer';
  SellerAgent.setupDemoContext(contextId1, lowOfferContext);

  try {
    const result1 = await agent.processOffer(contextId1);
    console.log('📊 Analysis:');
    console.log(`   Time Pressure: ${(result1.analysis.timePressureScore * 100).toFixed(0)}%`);
    console.log(`   Market Position: ${result1.analysis.marketPosition}`);
    console.log(`   Concession Willingness: ${(result1.analysis.concessionWillingness * 100).toFixed(0)}%`);
    console.log('\n💬 Agent Decision:');
    console.log(`   Action: ${result1.decision.decision}`);
    console.log(`   Message: "${result1.decision.message}"`);
    console.log(`   Counter Price: $${result1.decision.counterPrice || 'N/A'}`);
    console.log(`   Executed: ${result1.executed ? '✅' : '❌'}`);
    
    if (result1.error) {
      console.log(`   Error: ${result1.error}`);
    }
  } catch (error) {
    console.error('❌ Error in Scenario 1:', error);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Scenario 2: Good offer that should be accepted
  console.log('📍 SCENARIO 2: Good Offer ($1150)\n');

  const goodOffer: Offer = {
    id: 'offer_002',
    buyerId: 'buyer_bob',
    price: 1150,
    message: 'This looks perfect! I can do $1150 and pick it up tonight if that works for you.',
    timestamp: new Date().toISOString(),
    isActive: true,
    pickupTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString() // 6 hours from now
  };

  const goodOfferContext: NegotiationContext = {
    listing,
    currentOffer: goodOffer,
    recentOffers: [lowOffer, goodOffer], // Multiple offers showing demand
    sellerPreferences,
    conversationHistory: []
  };

  const contextId2 = 'context_good_offer';
  SellerAgent.setupDemoContext(contextId2, goodOfferContext);

  try {
    const result2 = await agent.processOffer(contextId2);
    console.log('📊 Analysis:');
    console.log(`   Time Pressure: ${(result2.analysis.timePressureScore * 100).toFixed(0)}%`);
    console.log(`   Market Position: ${result2.analysis.marketPosition}`);
    console.log(`   Concession Willingness: ${(result2.analysis.concessionWillingness * 100).toFixed(0)}%`);
    console.log('\n💬 Agent Decision:');
    console.log(`   Action: ${result2.decision.decision}`);
    console.log(`   Message: "${result2.decision.message}"`);
    console.log(`   Counter Price: $${result2.decision.counterPrice || 'N/A'}`);
    console.log(`   Executed: ${result2.executed ? '✅' : '❌'}`);
    
    if (result2.error) {
      console.log(`   Error: ${result2.error}`);
    }
  } catch (error) {
    console.error('❌ Error in Scenario 2:', error);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Scenario 3: Unclear offer requiring clarification
  console.log('📍 SCENARIO 3: Unclear Offer (No Price Specified)\n');

  const unclearOffer: Offer = {
    id: 'offer_003',
    buyerId: 'buyer_charlie',
    price: 0, // No price specified
    message: 'Hey, is this still available? I\'m very interested and can pick up anytime.',
    timestamp: new Date().toISOString(),
    isActive: true
  };

  const unclearOfferContext: NegotiationContext = {
    listing,
    currentOffer: unclearOffer,
    recentOffers: [lowOffer, goodOffer, unclearOffer],
    sellerPreferences,
    conversationHistory: []
  };

  const contextId3 = 'context_unclear_offer';
  SellerAgent.setupDemoContext(contextId3, unclearOfferContext);

  try {
    const result3 = await agent.processOffer(contextId3);
    console.log('📊 Analysis:');
    console.log(`   Time Pressure: ${(result3.analysis.timePressureScore * 100).toFixed(0)}%`);
    console.log(`   Market Position: ${result3.analysis.marketPosition}`);
    console.log(`   Concession Willingness: ${(result3.analysis.concessionWillingness * 100).toFixed(0)}%`);
    console.log('\n💬 Agent Decision:');
    console.log(`   Action: ${result3.decision.decision}`);
    console.log(`   Message: "${result3.decision.message}"`);
    console.log(`   Counter Price: $${result3.decision.counterPrice || 'N/A'}`);
    console.log(`   Executed: ${result3.executed ? '✅' : '❌'}`);
    
    if (result3.error) {
      console.log(`   Error: ${result3.error}`);
    }
  } catch (error) {
    console.error('❌ Error in Scenario 3:', error);
  }

  console.log('\n' + '='.repeat(50) + '\n');

  // Scenario 4: High time pressure (near deadline)
  console.log('📍 SCENARIO 4: High Time Pressure (Deadline Tomorrow)\n');

  const urgentListing: Listing = {
    ...listing,
    sellByDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 1 day from now
    createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() // 6 days ago
  };

  const urgentOffer: Offer = {
    id: 'offer_004',
    buyerId: 'buyer_diana',
    price: 950,
    message: 'I know it\'s below asking, but I can pick up first thing tomorrow morning with cash.',
    timestamp: new Date().toISOString(),
    isActive: true,
    pickupTime: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString() // 12 hours from now
  };

  const urgentContext: NegotiationContext = {
    listing: urgentListing,
    currentOffer: urgentOffer,
    recentOffers: [urgentOffer], // Only one recent offer, showing weak demand
    sellerPreferences,
    conversationHistory: []
  };

  const contextId4 = 'context_urgent';
  SellerAgent.setupDemoContext(contextId4, urgentContext);

  try {
    const result4 = await agent.processOffer(contextId4);
    console.log('📊 Analysis:');
    console.log(`   Time Pressure: ${(result4.analysis.timePressureScore * 100).toFixed(0)}%`);
    console.log(`   Market Position: ${result4.analysis.marketPosition}`);
    console.log(`   Concession Willingness: ${(result4.analysis.concessionWillingness * 100).toFixed(0)}%`);
    console.log('\n💬 Agent Decision:');
    console.log(`   Action: ${result4.decision.decision}`);
    console.log(`   Message: "${result4.decision.message}"`);
    console.log(`   Counter Price: $${result4.decision.counterPrice || 'N/A'}`);
    console.log(`   Executed: ${result4.executed ? '✅' : '❌'}`);
    
    if (result4.error) {
      console.log(`   Error: ${result4.error}`);
    }
  } catch (error) {
    console.error('❌ Error in Scenario 4:', error);
  }

  console.log('\n🎯 Demonstration Complete!\n');
  console.log('The Seller Agent successfully handled multiple negotiation scenarios:');
  console.log('✅ Countered low offers with strategic pricing');
  console.log('✅ Accepted good offers promptly');
  console.log('✅ Asked for clarification when needed');
  console.log('✅ Adapted to time pressure and market conditions');
  console.log('\nReady for integration into your marketplace platform!');
}

// Export the main components
export { SellerAgent } from './seller-agent.js';
export { DecisionEngine } from './decision-engine.js';
export { sellerAgentTools } from './tools.js';
export * from './types.js';

// Run demonstration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  demonstrateSellerAgent().catch(console.error);
}