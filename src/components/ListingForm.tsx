interface Listing {
  id: string;
  title: string;
  askingPrice: number;
  floorPrice: number;
  sellByDeadline: string;
  createdAt: string;
  description: string;
}

interface ListingFormProps {
  listing: Listing;
  onChange: (listing: Listing) => void;
}

export function ListingForm({ listing, onChange }: ListingFormProps) {
  const handleInputChange = (field: keyof Listing, value: string | number) => {
    onChange({
      ...listing,
      [field]: value
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">📝 Listing Details</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-1">
            Item Title *
          </label>
          <input
            type="text"
            value={listing.title}
            onChange={(e) => handleInputChange('title', e.target.value)}
            placeholder="e.g., Vintage Gibson Guitar"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Asking Price ($) *
            </label>
            <input
              type="number"
              value={listing.askingPrice || ''}
              onChange={(e) => handleInputChange('askingPrice', parseInt(e.target.value) || 0)}
              placeholder="1200"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Floor Price ($) *
            </label>
            <input
              type="number"
              value={listing.floorPrice || ''}
              onChange={(e) => handleInputChange('floorPrice', parseInt(e.target.value) || 0)}
              placeholder="900"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-900 mb-1">
            Sell By Deadline
          </label>
          <input
            type="datetime-local"
            value={listing.sellByDeadline}
            onChange={(e) => handleInputChange('sellByDeadline', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-900 mb-1">
            Description
          </label>
          <textarea
            value={listing.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            placeholder="Brief description of the item..."
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
          />
        </div>
      </div>
    </div>
  );
}