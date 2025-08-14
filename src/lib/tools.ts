import { z } from 'zod';
import { tool } from 'ai';
import { 
  NegotiationContextSchema, 
  NegotiationDecisionSchema, 
  ToolResultSchema,
  type NegotiationContext,
  type NegotiationDecision,
  type ToolResult 
} from './types';

// Mock data store - in production this would connect to your database/API
class MockDataStore {
  private contexts = new Map<string, NegotiationContext>();
  private conversations = new Map<string, Array<{ role: 'seller' | 'buyer', message: string, timestamp: string }>>();

  setContext(contextId: string, context: NegotiationContext) {
    this.contexts.set(contextId, context);
  }

  getContext(contextId: string): NegotiationContext | null {
    return this.contexts.get(contextId) || null;
  }

  addMessage(contextId: string, role: 'seller' | 'buyer', message: string) {
    if (!this.conversations.has(contextId)) {
      this.conversations.set(contextId, []);
    }
    this.conversations.get(contextId)!.push({
      role,
      message,
      timestamp: new Date().toISOString()
    });
  }

  getConversation(contextId: string) {
    return this.conversations.get(contextId) || [];
  }
}

const dataStore = new MockDataStore();

// Tool definitions for the Seller Agent
export const getContextTool = tool({
  description: 'Retrieve current negotiation context including offers, timeline, and seller preferences',
  parameters: z.object({
    contextId: z.string().describe('Unique identifier for the negotiation context')
  }),
  execute: async ({ contextId }): Promise<ToolResult> => {
    try {
      const context = dataStore.getContext(contextId);
      if (!context) {
        return {
          success: false,
          error: `No context found for ID: ${contextId}`
        };
      }

      return {
        success: true,
        data: context
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to retrieve context: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
});

export const sellerApprovalTool = tool({
  description: 'Present a negotiation decision to the seller for approval with rationale',
  parameters: z.object({
    contextId: z.string().describe('Unique identifier for the negotiation context'),
    decision: NegotiationDecisionSchema.describe('The proposed negotiation decision with rationale'),
    autoApprove: z.boolean().default(false).describe('Whether to auto-approve based on seller preferences')
  }),
  execute: async ({ contextId, decision, autoApprove }): Promise<ToolResult> => {
    try {
      // In production, this would trigger a notification to the seller
      // For now, we'll simulate based on auto-approval settings
      
      const context = dataStore.getContext(contextId);
      if (!context) {
        return {
          success: false,
          error: `No context found for ID: ${contextId}`
        };
      }

      // Check if auto-approval conditions are met
      const shouldAutoApprove = autoApprove && (
        decision.decision === 'ACCEPT' ||
        (decision.decision === 'COUNTER' && 
         decision.counterPrice !== undefined &&
         decision.counterPrice >= context.listing.floorPrice * 1.1) // 10% above floor
      );

      if (shouldAutoApprove) {
        return {
          success: true,
          data: {
            approved: true,
            autoApproved: true,
            message: 'Decision auto-approved based on seller preferences'
          }
        };
      }

      // Simulate seller approval process
      console.log(`\n--- SELLER APPROVAL REQUEST ---`);
      console.log(`Context ID: ${contextId}`);
      console.log(`Decision: ${decision.decision}`);
      console.log(`Message: ${decision.message}`);
      console.log(`Rationale: ${decision.rationale}`);
      console.log(`Urgency: ${decision.urgencyLevel}`);
      if (decision.counterPrice) {
        console.log(`Counter Price: $${decision.counterPrice}`);
      }
      console.log(`--- END APPROVAL REQUEST ---\n`);

      // For demo purposes, auto-approve reasonable decisions
      const approved = decision.decision === 'ACCEPT' || 
                      decision.decision === 'ASK_CLARIFY' ||
                      (decision.decision === 'COUNTER' && 
                       decision.counterPrice !== undefined &&
                       decision.counterPrice >= context.listing.floorPrice);

      return {
        success: true,
        data: {
          approved,
          autoApproved: false,
          message: approved ? 'Decision approved by seller' : 'Decision rejected by seller'
        }
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to get seller approval: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
});

export const sendMessageTool = tool({
  description: 'Send a message to the buyer in the marketplace chat',
  parameters: z.object({
    contextId: z.string().describe('Unique identifier for the negotiation context'),
    message: z.string().describe('The message to send to the buyer'),
    messageType: z.enum(['response', 'counter_offer', 'acceptance', 'clarification', 'decline'])
      .describe('Type of message being sent')
  }),
  execute: async ({ contextId, message, messageType }): Promise<ToolResult> => {
    try {
      // In production, this would send the message through your marketplace API
      dataStore.addMessage(contextId, 'seller', message);
      
      console.log(`\n--- MESSAGE SENT ---`);
      console.log(`To Buyer (Context: ${contextId})`);
      console.log(`Type: ${messageType}`);
      console.log(`Message: ${message}`);
      console.log(`--- END MESSAGE ---\n`);

      return {
        success: true,
        data: {
          messageId: `msg_${Date.now()}`,
          timestamp: new Date().toISOString(),
          delivered: true
        }
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
});

export const updateConversationTool = tool({
  description: 'Update the conversation state and track negotiation progress',
  parameters: z.object({
    contextId: z.string().describe('Unique identifier for the negotiation context'),
    action: z.enum(['offer_received', 'response_sent', 'deal_closed', 'negotiation_ended'])
      .describe('The action that occurred in the conversation'),
    metadata: z.object({
      offerId: z.string().optional(),
      finalPrice: z.number().optional(),
      nextExpectedAction: z.string().optional(),
      dealStatus: z.enum(['pending', 'accepted', 'declined', 'expired']).optional()
    }).optional().describe('Additional metadata about the conversation update')
  }),
  execute: async ({ contextId, action, metadata }): Promise<ToolResult> => {
    try {
      // In production, this would update your database with conversation state
      console.log(`\n--- CONVERSATION UPDATE ---`);
      console.log(`Context: ${contextId}`);
      console.log(`Action: ${action}`);
      if (metadata) {
        console.log(`Metadata:`, metadata);
      }
      console.log(`--- END UPDATE ---\n`);

      return {
        success: true,
        data: {
          updated: true,
          timestamp: new Date().toISOString(),
          action,
          metadata
        }
      };
    } catch (error) {
      return {
        success: false,
        error: `Failed to update conversation: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
});

// Export all tools for use with Vercel AI SDK
export const sellerAgentTools = {
  get_context: getContextTool,
  seller_approval: sellerApprovalTool,
  send_message: sendMessageTool,
  update_conversation: updateConversationTool
};

// Export data store for testing/demo purposes
export { dataStore };