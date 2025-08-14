import { openai } from '@ai-sdk/openai';
import { generateObject, streamText } from 'ai';
import { z } from 'zod';
import { DecisionEngine } from './decision-engine';
import { sellerAgentTools, dataStore } from './tools';
import { 
  type NegotiationContext, 
  type NegotiationDecision,
  type ContextAnalysis,
  NegotiationDecisionSchema
} from './types';

export interface SellerAgentConfig {
  openaiApiKey: string;
  model?: string;
  maxRetries?: number;
  timeoutMs?: number;
  debugMode?: boolean;
}

export class SellerAgent {
  private decisionEngine: DecisionEngine;
  private config: Required<SellerAgentConfig>;

  constructor(config: SellerAgentConfig) {
    this.config = {
      model: 'gpt-4o-mini',
      maxRetries: 3,
      timeoutMs: 30000,
      debugMode: false,
      ...config
    };
    
    this.decisionEngine = new DecisionEngine();
  }

  /**
   * Process a new offer and generate an appropriate response
   */
  async processOffer(contextId: string): Promise<{
    decision: NegotiationDecision;
    analysis: ContextAnalysis;
    executed: boolean;
    error?: string;
  }> {
    try {
      // Get negotiation context
      const contextResult = await sellerAgentTools.get_context.execute({ contextId });
      
      if (!contextResult.success || !contextResult.data) {
        throw new Error(contextResult.error || 'Failed to retrieve context');
      }

      const context = contextResult.data as NegotiationContext;
      
      // Analyze context and make initial decision
      const analysis = this.decisionEngine.analyzeContext(context);
      let decision = this.decisionEngine.makeDecision(context);

      if (this.config.debugMode) {
        console.log('Context Analysis:', analysis);
        console.log('Initial Decision:', decision);
      }

      // Use AI to refine the decision and message
      decision = await this.refineDecisionWithAI(context, decision, analysis);

      // Handle seller approval if required
      if (decision.requiresSellerApproval) {
        const approvalResult = await sellerAgentTools.seller_approval.execute({
          contextId,
          decision,
          autoApprove: this.shouldAutoApprove(decision, context)
        });

        if (!approvalResult.success || !approvalResult.data?.approved) {
          return {
            decision,
            analysis,
            executed: false,
            error: 'Decision rejected by seller'
          };
        }
      }

      // Execute the decision
      const executed = await this.executeDecision(contextId, decision);

      return {
        decision,
        analysis,
        executed
      };

    } catch (error) {
      return {
        decision: this.createErrorDecision(),
        analysis: this.createDefaultAnalysis(),
        executed: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  /**
   * Use AI to refine the decision and improve the message quality
   */
  private async refineDecisionWithAI(
    context: NegotiationContext,
    decision: NegotiationDecision,
    analysis: ContextAnalysis
  ): Promise<NegotiationDecision> {
    try {
      const result = await generateObject({
        model: openai(this.config.model, {
          apiKey: this.config.openaiApiKey
        }),
        schema: NegotiationDecisionSchema,
        prompt: `
You are an expert negotiation assistant for a marketplace seller. Review and refine this negotiation decision.

LISTING DETAILS:
- Item: ${context.listing.title}
- Asking Price: $${context.listing.askingPrice}
- Floor Price: $${context.listing.floorPrice} (NEVER reveal this)
- Deadline: ${context.listing.sellByDeadline}

CURRENT OFFER:
- Buyer Message: "${context.currentOffer.message}"
- Offered Price: $${context.currentOffer.price || 'Not specified'}
- Pickup Time: ${context.currentOffer.pickupTime || 'Not specified'}

CONTEXT ANALYSIS:
- Time Pressure: ${(analysis.timePressureScore * 100).toFixed(0)}%
- Market Position: ${analysis.marketPosition}
- Competitive Strength: ${(analysis.competitiveOfferStrength * 100).toFixed(0)}%
- Concession Willingness: ${(analysis.concessionWillingness * 100).toFixed(0)}%

CURRENT DECISION:
${JSON.stringify(decision, null, 2)}

INSTRUCTIONS:
1. Keep the same decision type (${decision.decision}) unless there's a compelling reason to change
2. Improve the message to be more natural, friendly, and conversational
3. Ensure the message matches the seller's communication style: ${context.sellerPreferences.communicationStyle}
4. Keep messages concise (1-2 sentences max)
5. Never reveal the floor price or internal reasoning
6. For counters, ensure the price is reasonable and above floor
7. For clarifications, be specific about what information is needed

Return the refined decision with an improved message.
        `,
        temperature: 0.3
      });

      return {
        ...decision,
        ...result.object,
        // Preserve certain fields from original decision
        concessionScore: decision.concessionScore,
        urgencyLevel: decision.urgencyLevel
      };

    } catch (error) {
      if (this.config.debugMode) {
        console.warn('AI refinement failed, using original decision:', error);
      }
      return decision;
    }
  }

  /**
   * Execute the decision by sending messages and updating state
   */
  private async executeDecision(contextId: string, decision: NegotiationDecision): Promise<boolean> {
    try {
      // Send message to buyer
      const messageType = this.getMessageType(decision.decision);
      const messageResult = await sellerAgentTools.send_message.execute({
        contextId,
        message: decision.message,
        messageType
      });

      if (!messageResult.success) {
        throw new Error(`Failed to send message: ${messageResult.error}`);
      }

      // Update conversation state
      const action = this.getConversationAction(decision.decision);
      const metadata = {
        finalPrice: decision.decision === 'ACCEPT' ? decision.counterPrice : undefined,
        dealStatus: decision.decision === 'ACCEPT' ? 'accepted' as const : 
                   decision.decision === 'DECLINE' ? 'declined' as const : 'pending' as const,
        nextExpectedAction: decision.decision === 'COUNTER' ? 'buyer_response' : 
                           decision.decision === 'ASK_CLARIFY' ? 'buyer_clarification' : undefined
      };

      const updateResult = await sellerAgentTools.update_conversation.execute({
        contextId,
        action,
        metadata
      });

      return updateResult.success;

    } catch (error) {
      if (this.config.debugMode) {
        console.error('Failed to execute decision:', error);
      }
      return false;
    }
  }

  /**
   * Stream a real-time negotiation conversation
   */
  async streamNegotiation(contextId: string, userMessage?: string) {
    const contextResult = await sellerAgentTools.get_context.execute({ contextId });
    
    if (!contextResult.success || !contextResult.data) {
      throw new Error(contextResult.error || 'Failed to retrieve context');
    }

    const context = contextResult.data as NegotiationContext;

    return streamText({
      model: openai(this.config.model, {
        apiKey: this.config.openaiApiKey
      }),
      tools: sellerAgentTools,
      maxSteps: 5,
      temperature: 0.3,
      messages: [
        {
          role: 'system',
          content: `You are an autonomous seller agent for marketplace transactions. Your goal is to maximize the likelihood of a successful sale at the best achievable price.

LISTING DETAILS:
- Item: ${context.listing.title}
- Asking Price: $${context.listing.askingPrice}
- Floor Price: $${context.listing.floorPrice} (CONFIDENTIAL - never reveal)
- Deadline: ${context.listing.sellByDeadline}

SELLER PREFERENCES:
- Communication Style: ${context.sellerPreferences.communicationStyle}
- Prefers Fast Pickup: ${context.sellerPreferences.preferFastPickup}
- Max Response Time: ${context.sellerPreferences.maxResponseTime} hours

GUIDELINES:
1. ALWAYS use tools to get context and make decisions
2. Be friendly, concise, and helpful in all communications
3. Never reveal the floor price or internal decision logic
4. Consider time pressure and competitive offers in your decisions
5. Require seller approval for significant concessions
6. Handle multiple offers by preferring highest price + fastest pickup
7. Ask for clarification when offer details are missing

Start by getting the current context and analyzing the situation.`
        },
        ...(userMessage ? [{
          role: 'user' as const,
          content: userMessage
        }] : [])
      ]
    });
  }

  // Helper methods
  private shouldAutoApprove(decision: NegotiationDecision, context: NegotiationContext): boolean {
    if (decision.decision === 'ACCEPT' && decision.counterPrice) {
      return decision.counterPrice >= context.listing.floorPrice * 1.1; // 10% above floor
    }
    return decision.decision === 'ASK_CLARIFY' || decision.decision === 'DECLINE';
  }

  private getMessageType(decision: string): 'response' | 'counter_offer' | 'acceptance' | 'clarification' | 'decline' {
    switch (decision) {
      case 'ACCEPT': return 'acceptance';
      case 'COUNTER': return 'counter_offer';
      case 'ASK_CLARIFY': return 'clarification';
      case 'DECLINE': return 'decline';
      default: return 'response';
    }
  }

  private getConversationAction(decision: string): 'offer_received' | 'response_sent' | 'deal_closed' | 'negotiation_ended' {
    switch (decision) {
      case 'ACCEPT': return 'deal_closed';
      case 'DECLINE': return 'negotiation_ended';
      default: return 'response_sent';
    }
  }

  private createErrorDecision(): NegotiationDecision {
    return {
      decision: 'ASK_CLARIFY',
      message: 'Sorry, I\'m having trouble processing your request. Could you please try again?',
      rationale: 'System error occurred',
      requiresSellerApproval: false,
      urgencyLevel: 'low',
      concessionScore: 0
    };
  }

  private createDefaultAnalysis(): ContextAnalysis {
    return {
      timePressureScore: 0.5,
      competitiveOfferStrength: 0.5,
      concessionWillingness: 0.3,
      recommendedAction: 'ASK_CLARIFY',
      marketPosition: 'neutral'
    };
  }

  // Static method to set up context for demo/testing
  static setupDemoContext(contextId: string, context: NegotiationContext): void {
    dataStore.setContext(contextId, context);
  }
}