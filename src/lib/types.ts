import { z } from 'zod';

// Core data structures for marketplace negotiation
export const OfferSchema = z.object({
  id: z.string(),
  buyerId: z.string(),
  price: z.number(),
  pickupTime: z.string().optional(),
  message: z.string(),
  timestamp: z.string(),
  isActive: z.boolean().default(true)
});

export const ListingSchema = z.object({
  id: z.string(),
  title: z.string(),
  askingPrice: z.number(),
  floorPrice: z.number(),
  sellByDeadline: z.string(), // ISO date string
  createdAt: z.string(),
  description: z.string().optional()
});

export const SellerPreferencesSchema = z.object({
  maxResponseTime: z.number().default(24), // hours
  preferFastPickup: z.boolean().default(true),
  autoAcceptThreshold: z.number().optional(), // price threshold for auto-accept
  communicationStyle: z.enum(['formal', 'casual', 'friendly']).default('friendly')
});

export const NegotiationContextSchema = z.object({
  listing: ListingSchema,
  currentOffer: OfferSchema,
  recentOffers: z.array(OfferSchema),
  sellerPreferences: SellerPreferencesSchema,
  conversationHistory: z.array(z.object({
    role: z.enum(['seller', 'buyer']),
    message: z.string(),
    timestamp: z.string()
  }))
});

// Decision engine outputs
export const DecisionTypeSchema = z.enum(['ACCEPT', 'COUNTER', 'ASK_CLARIFY', 'DECLINE']);

export const NegotiationDecisionSchema = z.object({
  decision: DecisionTypeSchema,
  counterPrice: z.number().optional(),
  message: z.string(),
  rationale: z.string(),
  requiresSellerApproval: z.boolean(),
  urgencyLevel: z.enum(['low', 'medium', 'high']),
  concessionScore: z.number().min(0).max(1) // 0 = no concession, 1 = max concession
});

export const ContextAnalysisSchema = z.object({
  timePressureScore: z.number().min(0).max(1),
  competitiveOfferStrength: z.number().min(0).max(1),
  concessionWillingness: z.number().min(0).max(1),
  recommendedAction: DecisionTypeSchema,
  marketPosition: z.enum(['strong', 'neutral', 'weak'])
});

// Tool execution results
export const ToolResultSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional()
});

// Export types for use throughout the application
export type Offer = z.infer<typeof OfferSchema>;
export type Listing = z.infer<typeof ListingSchema>;
export type SellerPreferences = z.infer<typeof SellerPreferencesSchema>;
export type NegotiationContext = z.infer<typeof NegotiationContextSchema>;
export type DecisionType = z.infer<typeof DecisionTypeSchema>;
export type NegotiationDecision = z.infer<typeof NegotiationDecisionSchema>;
export type ContextAnalysis = z.infer<typeof ContextAnalysisSchema>;
export type ToolResult = z.infer<typeof ToolResultSchema>;

// Message templates for different communication styles
export const MessageTemplates = {
  friendly: {
    accept: "Thanks for the offer! $[PRICE] works for me. When works best for pickup?",
    counter: "Thanks for the interest! I can do $[PRICE]. Does that work for you?",
    askClarify: "Thanks for reaching out! Could you clarify [QUESTION]?",
    decline: "Thanks for the offer, but I can't go that low. Good luck with your search!"
  },
  casual: {
    accept: "Sounds good! $[PRICE] it is. When can you pick up?",
    counter: "How about $[PRICE]? Let me know!",
    askClarify: "Hey! Quick question - [QUESTION]",
    decline: "Sorry, that's too low for me. Thanks though!"
  },
  formal: {
    accept: "I accept your offer of $[PRICE]. Please let me know your preferred pickup time.",
    counter: "Thank you for your offer. I would be willing to accept $[PRICE].",
    askClarify: "Thank you for your interest. Could you please provide [QUESTION]?",
    decline: "Thank you for your offer. Unfortunately, I cannot accept that price."
  }
} as const;