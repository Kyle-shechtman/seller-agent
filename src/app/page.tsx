'use client';

import { useState } from 'react';
import { ListingForm } from '@/components/ListingForm';
import { OfferForm } from '@/components/OfferForm';
import { PreferencesForm } from '@/components/PreferencesForm';
import { ResultsDisplay } from '@/components/ResultsDisplay';
import { QuickScenarios } from '@/components/QuickScenarios';

interface TestResult {
  decision: any;
  analysis: any;
  executed: boolean;
  error?: string;
}

export default function Home() {
  const [listing, setListing] = useState({
    id: '',
    title: '',
    askingPrice: 0,
    floorPrice: 0,
    sellByDeadline: '',
    createdAt: '',
    description: ''
  });

  const [offer, setOffer] = useState({
    id: '',
    buyerId: '',
    price: 0,
    message: '',
    timestamp: '',
    isActive: true,
    pickupTime: ''
  });

  const [preferences, setPreferences] = useState({
    maxResponseTime: 12,
    preferFastPickup: true,
    communicationStyle: 'friendly' as const
  });

  const [result, setResult] = useState<TestResult | null>(null);
  const [loading, setLoading] = useState(false);

  const handleQuickScenario = (scenario: any) => {
    setListing(scenario.listing);
    setOffer(scenario.offer);
    setPreferences(scenario.preferences);
  };

  const handleTest = async () => {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/test-scenario', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          listing,
          offer,
          sellerPreferences: preferences
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data.result);
      } else {
        setResult({
          decision: null,
          analysis: null,
          executed: false,
          error: data.error
        });
      }
    } catch (error) {
      setResult({
        decision: null,
        analysis: null,
        executed: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🤖 Seller Agent Testing Interface
          </h1>
          <p className="text-gray-800">
            Test negotiation scenarios and see how the AI agent responds
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Input Forms */}
          <div className="space-y-6">
            <QuickScenarios onSelectScenario={handleQuickScenario} />
            
            <ListingForm 
              listing={listing} 
              onChange={setListing} 
            />
            
            <OfferForm 
              offer={offer} 
              onChange={setOffer} 
            />
            
            <PreferencesForm 
              preferences={preferences} 
              onChange={setPreferences} 
            />

            <button
              onClick={handleTest}
              disabled={loading || !listing.title || !offer.message}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Testing Scenario...' : 'Test Negotiation Scenario'}
            </button>
          </div>

          {/* Results */}
          <div>
            <ResultsDisplay result={result} loading={loading} />
          </div>
        </div>
      </div>
    </div>
  );
}
