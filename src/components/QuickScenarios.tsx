interface QuickScenariosProps {
  onSelectScenario: (scenario: any) => void;
}

export function QuickScenarios({ onSelectScenario }: QuickScenariosProps) {
  const scenarios = [
    {
      name: "Low Offer",
      description: "Buyer offers significantly below asking price",
      emoji: "📉",
      listing: {
        id: "listing_001",
        title: "Vintage Gibson Guitar",
        askingPrice: 1200,
        floorPrice: 900,
        sellByDeadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Beautiful vintage Gibson guitar in excellent condition"
      },
      offer: {
        id: "offer_001",
        buyerId: "buyer_alice",
        price: 800,
        message: "Hi! I'm interested in your guitar. Would you take $800 cash? I can pick up this weekend.",
        timestamp: new Date().toISOString(),
        isActive: true,
        pickupTime: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString().slice(0, 16)
      },
      preferences: {
        maxResponseTime: 12,
        preferFastPickup: true,
        communicationStyle: "friendly" as const
      }
    },
    {
      name: "Good Offer",
      description: "Buyer offers close to asking price with fast pickup",
      emoji: "✅",
      listing: {
        id: "listing_002",
        title: "MacBook Pro 16-inch",
        askingPrice: 2500,
        floorPrice: 2000,
        sellByDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        description: "2021 MacBook Pro, excellent condition, barely used"
      },
      offer: {
        id: "offer_002",
        buyerId: "buyer_bob",
        price: 2350,
        message: "This looks perfect! I can do $2350 and pick it up tonight if that works for you.",
        timestamp: new Date().toISOString(),
        isActive: true,
        pickupTime: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString().slice(0, 16)
      },
      preferences: {
        maxResponseTime: 8,
        preferFastPickup: true,
        communicationStyle: "professional" as const
      }
    },
    {
      name: "Unclear Offer",
      description: "Buyer shows interest but doesn't specify price",
      emoji: "❓",
      listing: {
        id: "listing_003",
        title: "Mountain Bike",
        askingPrice: 800,
        floorPrice: 600,
        sellByDeadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Trek mountain bike, great for trails"
      },
      offer: {
        id: "offer_003",
        buyerId: "buyer_charlie",
        price: 0,
        message: "Hey, is this still available? I'm very interested and can pick up anytime.",
        timestamp: new Date().toISOString(),
        isActive: true,
        pickupTime: ""
      },
      preferences: {
        maxResponseTime: 24,
        preferFastPickup: false,
        communicationStyle: "friendly" as const
      }
    },
    {
      name: "Time Pressure",
      description: "Deadline approaching, moderate offer",
      emoji: "⏰",
      listing: {
        id: "listing_004",
        title: "Gaming Setup",
        askingPrice: 1500,
        floorPrice: 1100,
        sellByDeadline: new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString().slice(0, 16), // 12 hours
        createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
        description: "Complete gaming setup with monitor, keyboard, mouse"
      },
      offer: {
        id: "offer_004",
        buyerId: "buyer_diana",
        price: 1250,
        message: "I know it's below asking, but I can pick up first thing tomorrow morning with cash.",
        timestamp: new Date().toISOString(),
        isActive: true,
        pickupTime: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString().slice(0, 16)
      },
      preferences: {
        maxResponseTime: 6,
        preferFastPickup: true,
        communicationStyle: "direct" as const
      }
    }
  ];

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">⚡ Quick Test Scenarios</h2>
      <p className="text-gray-800 mb-4">Click a scenario to instantly populate the forms with test data:</p>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {scenarios.map((scenario, index) => (
          <button
            key={index}
            onClick={() => onSelectScenario(scenario)}
            className="text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-colors"
          >
            <div className="flex items-center mb-2">
              <span className="text-2xl mr-3">{scenario.emoji}</span>
              <span className="font-medium text-gray-900">{scenario.name}</span>
            </div>
            <p className="text-sm text-gray-800">{scenario.description}</p>
            <div className="mt-2 text-xs text-gray-700">
              ${scenario.offer.price || 'No price'} for ${scenario.listing.askingPrice} item
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}