interface SellerPreferences {
  maxResponseTime: number;
  preferFastPickup: boolean;
  communicationStyle: 'friendly' | 'professional' | 'direct';
}

interface PreferencesFormProps {
  preferences: SellerPreferences;
  onChange: (preferences: SellerPreferences) => void;
}

export function PreferencesForm({ preferences, onChange }: PreferencesFormProps) {
  const handleInputChange = (field: keyof SellerPreferences, value: number | boolean | string) => {
    onChange({
      ...preferences,
      [field]: value
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">⚙️ Seller Preferences</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-900 mb-1">
            Max Response Time (hours)
          </label>
          <input
            type="number"
            value={preferences.maxResponseTime}
            onChange={(e) => handleInputChange('maxResponseTime', parseInt(e.target.value) || 12)}
            min="1"
            max="72"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-900 mb-1">
            Communication Style
          </label>
          <select
            value={preferences.communicationStyle}
            onChange={(e) => handleInputChange('communicationStyle', e.target.value as 'friendly' | 'professional' | 'direct')}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-black"
          >
            <option value="friendly">Friendly</option>
            <option value="professional">Professional</option>
            <option value="direct">Direct</option>
          </select>
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="preferFastPickup"
            checked={preferences.preferFastPickup}
            onChange={(e) => handleInputChange('preferFastPickup', e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="preferFastPickup" className="ml-2 block text-sm text-gray-900">
            Prefer fast pickup
          </label>
        </div>
      </div>
    </div>
  );
}