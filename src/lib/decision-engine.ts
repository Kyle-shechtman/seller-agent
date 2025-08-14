import { 
  type NegotiationContext, 
  type NegotiationDecision, 
  type ContextAnalysis,
  type DecisionType,
  DecisionTypeSchema,
  MessageTemplates
} from './types';

export class DecisionEngine {
  /**
   * Analyzes the current negotiation context and calculates key metrics
   */
  analyzeContext(context: NegotiationContext): ContextAnalysis {
    const timePressure = this.calculateTimePressure(context);
    const competitiveStrength = this.calculateCompetitiveOfferStrength(context);
    const concessionWillingness = this.calculateConcessionWillingness(timePressure, competitiveStrength, context);
    
    return {
      timePressureScore: timePressure,
      competitiveOfferStrength: competitiveStrength,
      concessionWillingness,
      recommendedAction: this.getRecommendedAction(context, concessionWillingness),
      marketPosition: this.getMarketPosition(competitiveStrength, timePressure)
    };
  }

  /**
   * Makes a negotiation decision based on context analysis
   */
  makeDecision(context: NegotiationContext): NegotiationDecision {
    const analysis = this.analyzeContext(context);
    const currentOffer = context.currentOffer;
    
    // Extract price from offer message if not explicitly provided
    const offerPrice = currentOffer.price || this.extractPriceFromMessage(currentOffer.message);
    
    if (!offerPrice) {
      return this.createAskClarifyDecision('the specific price you\'re offering', analysis);
    }

    // Check for missing pickup details
    if (!currentOffer.pickupTime && !this.hasPickupDetailsInMessage(currentOffer.message)) {
      return this.createAskClarifyDecision('your preferred pickup time', analysis);
    }

    // Decision logic based on price and context
    if (offerPrice >= context.listing.askingPrice) {
      return this.createAcceptDecision(offerPrice, analysis, context);
    }

    if (offerPrice < context.listing.floorPrice) {
      return this.createDeclineDecision(offerPrice, analysis);
    }

    if (offerPrice >= this.calculateTargetPrice(context, analysis)) {
      return this.createAcceptDecision(offerPrice, analysis, context);
    }

    // Counter offer logic
    return this.createCounterDecision(context, analysis, offerPrice);
  }

  private calculateTimePressure(context: NegotiationContext): number {
    const now = new Date();
    const deadline = new Date(context.listing.sellByDeadline);
    const created = new Date(context.listing.createdAt);
    
    const totalTimeMs = deadline.getTime() - created.getTime();
    const timeRemainingMs = deadline.getTime() - now.getTime();
    
    if (timeRemainingMs <= 0) return 1.0; // Past deadline
    if (totalTimeMs <= 0) return 0.0; // Invalid dates
    
    const timeElapsed = 1 - (timeRemainingMs / totalTimeMs);
    
    // More nuanced curve based on timeframe
    if (timeElapsed < 0.5) {
      // Early stage: low pressure with gradual increase
      return Math.min(0.3, timeElapsed * 0.6);
    } else if (timeElapsed < 0.8) {
      // Middle stage: moderate increase
      return 0.3 + (timeElapsed - 0.5) * 1.0; // 0.3 to 0.6
    } else {
      // Final stage: rapid increase
      return 0.6 + Math.pow((timeElapsed - 0.8) / 0.2, 2) * 0.4; // 0.6 to 1.0
    }
  }

  private calculateCompetitiveOfferStrength(context: NegotiationContext): number {
    const recentOffers = context.recentOffers.filter(offer => {
      const offerTime = new Date(offer.timestamp);
      const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
      return offerTime > oneDayAgo && offer.isActive;
    });

    if (recentOffers.length === 0) return 0.0;
    
    // Calculate average offer strength relative to asking price
    const avgOfferRatio = recentOffers.reduce((sum, offer) => {
      const price = offer.price || this.extractPriceFromMessage(offer.message) || 0;
      return sum + (price / context.listing.askingPrice);
    }, 0) / recentOffers.length;
    
    // Factor in offer quantity (more offers = stronger position)
    const quantityBonus = Math.min(0.3, recentOffers.length * 0.05);
    
    return Math.min(1.0, avgOfferRatio + quantityBonus);
  }

  private calculateConcessionWillingness(
    timePressure: number, 
    competitiveStrength: number, 
    context: NegotiationContext
  ): number {
    // Start with lower base - sellers should be less eager to concede initially
    let willingness = 0.15;
    
    // Time pressure influence - more aggressive as deadline approaches
    if (timePressure < 0.3) {
      willingness += timePressure * 0.2; // Low pressure: minimal increase
    } else if (timePressure < 0.7) {
      willingness += 0.06 + (timePressure - 0.3) * 0.4; // Medium pressure: moderate increase
    } else {
      willingness += 0.22 + (timePressure - 0.7) * 0.6; // High pressure: significant increase
    }
    
    // Competition factor - stronger competition reduces willingness to concede
    if (competitiveStrength > 0.7) {
      willingness -= 0.15; // Strong competition: hold firm
    } else if (competitiveStrength > 0.4) {
      willingness -= competitiveStrength * 0.1; // Moderate competition: slight reduction
    } else {
      willingness += (0.4 - competitiveStrength) * 0.1; // Weak competition: more willing to close
    }
    
    // Seller preference adjustments
    if (context.sellerPreferences.preferFastPickup) {
      const hasQuickPickup = this.hasQuickPickupOffer(context.currentOffer);
      if (hasQuickPickup) willingness += 0.08; // Premium for convenience
    }
    
    // Consider auto-accept threshold if set
    if (context.sellerPreferences.autoAcceptThreshold) {
      const currentOffer = context.currentOffer.price || this.extractPriceFromMessage(context.currentOffer.message) || 0;
      if (currentOffer >= context.sellerPreferences.autoAcceptThreshold) {
        willingness += 0.2; // More willing to accept if near auto-threshold
      }
    }
    
    return Math.max(0.0, Math.min(0.8, willingness)); // Cap at 0.8 to prevent over-concession
  }

  private calculateTargetPrice(context: NegotiationContext, analysis: ContextAnalysis): number {
    const askingPrice = context.listing.askingPrice;
    const floorPrice = context.listing.floorPrice;
    
    // Start with asking price and adjust downward based on concession willingness
    const maxConcession = askingPrice - floorPrice;
    const concessionAmount = maxConcession * analysis.concessionWillingness;
    
    return Math.max(floorPrice, askingPrice - concessionAmount);
  }

  private getRecommendedAction(context: NegotiationContext, concessionWillingness: number): DecisionType {
    const offerPrice = context.currentOffer.price || this.extractPriceFromMessage(context.currentOffer.message);
    
    if (!offerPrice) return 'ASK_CLARIFY';
    
    const targetPrice = this.calculateTargetPrice(context, { concessionWillingness } as ContextAnalysis);
    
    if (offerPrice >= targetPrice) return 'ACCEPT';
    if (offerPrice < context.listing.floorPrice) return 'DECLINE';
    return 'COUNTER';
  }

  private getMarketPosition(competitiveStrength: number, timePressure: number): 'strong' | 'neutral' | 'weak' {
    const positionScore = competitiveStrength - timePressure;
    
    if (positionScore > 0.2) return 'strong';
    if (positionScore < -0.2) return 'weak';
    return 'neutral';
  }

  private createAcceptDecision(price: number, analysis: ContextAnalysis, context?: NegotiationContext): NegotiationDecision {
    const style = context?.sellerPreferences.communicationStyle || 'friendly';
    const message = MessageTemplates[style].accept.replace('[PRICE]', price.toString());
    
    // Determine if seller approval is needed based on concession level
    const askingPrice = context?.listing.askingPrice || price;
    const concessionAmount = askingPrice - price;
    const maxExpectedConcession = context ? (askingPrice - context.listing.floorPrice) * 0.3 : 0;
    const requiresApproval = concessionAmount > maxExpectedConcession;
    
    return {
      decision: 'ACCEPT',
      message,
      rationale: `Accepting offer of $${price}. ${this.getMarketContextRationale(analysis)} Concession: ${((concessionAmount / askingPrice) * 100).toFixed(1)}% of asking price.`,
      requiresSellerApproval: requiresApproval,
      urgencyLevel: analysis.timePressureScore > 0.7 ? 'high' : analysis.timePressureScore > 0.4 ? 'medium' : 'low',
      concessionScore: analysis.concessionWillingness
    };
  }

  private createCounterDecision(context: NegotiationContext, analysis: ContextAnalysis, offerPrice: number): NegotiationDecision {
    const askingPrice = context.listing.askingPrice;
    const floorPrice = context.listing.floorPrice;
    
    // More sophisticated counter pricing based on market position
    let counterPrice: number;
    
    if (analysis.marketPosition === 'strong') {
      // Strong position: minimal concession, closer to asking price
      const concessionRange = (askingPrice - floorPrice) * Math.min(0.3, analysis.concessionWillingness);
      counterPrice = Math.round(askingPrice - concessionRange);
    } else if (analysis.marketPosition === 'weak') {
      // Weak position: more aggressive counter, but still profitable
      const targetPrice = floorPrice + (askingPrice - floorPrice) * (1 - analysis.concessionWillingness);
      const midpoint = (offerPrice + targetPrice) / 2;
      counterPrice = Math.round(Math.max(floorPrice * 1.1, midpoint));
    } else {
      // Neutral position: balanced approach
      const midpoint = (offerPrice + askingPrice) / 2;
      const adjustment = (askingPrice - midpoint) * (0.3 - analysis.concessionWillingness * 0.2);
      counterPrice = Math.round(Math.max(floorPrice * 1.05, midpoint + adjustment));
    }
    
    // Ensure counter is reasonable and above minimum thresholds
    counterPrice = Math.max(floorPrice, Math.min(counterPrice, askingPrice));
    
    const style = context.sellerPreferences.communicationStyle;
    const message = MessageTemplates[style].counter.replace('[PRICE]', counterPrice.toString());
    
    return {
      decision: 'COUNTER',
      counterPrice,
      message,
      rationale: `Counter at $${counterPrice} based on ${analysis.marketPosition} market position (${(analysis.timePressureScore * 100).toFixed(0)}% time pressure, ${(analysis.competitiveOfferStrength * 100).toFixed(0)}% competition). ${this.getMarketContextRationale(analysis)}`,
      requiresSellerApproval: counterPrice < floorPrice * 1.15, // Require approval if within 15% of floor
      urgencyLevel: analysis.timePressureScore > 0.6 ? 'high' : analysis.timePressureScore > 0.3 ? 'medium' : 'low',
      concessionScore: analysis.concessionWillingness
    };
  }

  private createAskClarifyDecision(question: string, analysis: ContextAnalysis): NegotiationDecision {
    const style = 'friendly';
    const message = MessageTemplates[style].askClarify.replace('[QUESTION]', question);
    
    return {
      decision: 'ASK_CLARIFY',
      message,
      rationale: `Need clarification on ${question} to proceed with negotiation.`,
      requiresSellerApproval: false,
      urgencyLevel: 'low',
      concessionScore: analysis.concessionWillingness
    };
  }

  private createDeclineDecision(price: number, analysis: ContextAnalysis): NegotiationDecision {
    const style = 'friendly';
    const message = MessageTemplates[style].decline;
    
    return {
      decision: 'DECLINE',
      message,
      rationale: `Offer of $${price} is below acceptable range. ${this.getMarketContextRationale(analysis)}`,
      requiresSellerApproval: false,
      urgencyLevel: analysis.timePressureScore > 0.8 ? 'medium' : 'low',
      concessionScore: analysis.concessionWillingness
    };
  }

  private getMarketContextRationale(analysis: ContextAnalysis): string {
    if (analysis.marketPosition === 'strong') {
      return 'Strong market position with good demand.';
    } else if (analysis.marketPosition === 'weak') {
      return 'Time pressure suggests flexibility may be needed.';
    }
    return 'Balanced market conditions.';
  }

  private extractPriceFromMessage(message: string): number | null {
    // Simple regex to find dollar amounts in messages
    const priceMatch = message.match(/\$?(\d+(?:,\d{3})*(?:\.\d{2})?)/);
    if (priceMatch) {
      return parseFloat(priceMatch[1].replace(/,/g, ''));
    }
    return null;
  }

  private hasPickupDetailsInMessage(message: string): boolean {
    const pickupKeywords = ['pickup', 'pick up', 'when', 'time', 'today', 'tomorrow', 'weekend', 'evening', 'morning'];
    const lowerMessage = message.toLowerCase();
    return pickupKeywords.some(keyword => lowerMessage.includes(keyword));
  }

  private hasQuickPickupOffer(offer: any): boolean {
    if (offer.pickupTime) {
      const pickupTime = new Date(offer.pickupTime);
      const now = new Date();
      const hoursUntilPickup = (pickupTime.getTime() - now.getTime()) / (1000 * 60 * 60);
      return hoursUntilPickup <= 24; // Within 24 hours
    }
    
    // Check message for quick pickup indicators
    const message = offer.message.toLowerCase();
    const quickKeywords = ['today', 'tonight', 'asap', 'right now', 'immediately', 'quick'];
    return quickKeywords.some(keyword => message.includes(keyword));
  }
}