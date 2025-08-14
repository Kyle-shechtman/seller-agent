interface Offer {
  id: string;
  buyerId: string;
  price: number;
  message: string;
  timestamp: string;
  isActive: boolean;
  pickupTime?: string;
}

interface OfferFormProps {
  offer: Offer;
  onChange: (offer: Offer) => void;
}

export function OfferForm({ offer, onChange }: OfferFormProps) {
  const handleInputChange = (field: keyof Offer, value: string | number | boolean) => {
    onChange({
      ...offer,
      [field]: value
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">💰 Buyer Offer</h2>
      
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Offer Price ($) *
            </label>
            <input
              type="number"
              value={offer.price || ''}
              onChange={(e) => handleInputChange('price', parseInt(e.target.value) || 0)}
              placeholder="800"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Buyer ID
            </label>
            <input
              type="text"
              value={offer.buyerId}
              onChange={(e) => handleInputChange('buyerId', e.target.value)}
              placeholder="buyer_alice"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-900 mb-1">
            Buyer Message *
          </label>
          <textarea
            value={offer.message}
            onChange={(e) => handleInputChange('message', e.target.value)}
            placeholder="Hi! I'm interested in your guitar. Would you take $800 cash? I can pick up this weekend."
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-900 mb-1">
            Pickup Time (Optional)
          </label>
          <input
            type="datetime-local"
            value={offer.pickupTime || ''}
            onChange={(e) => handleInputChange('pickupTime', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
          />
        </div>
      </div>
    </div>
  );
}