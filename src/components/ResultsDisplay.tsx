interface TestResult {
  decision: {
    decision: string;
    message: string;
    counterPrice?: number;
    rationale: string;
    urgencyLevel: string;
    concessionScore: number;
  } | null;
  analysis: {
    timePressureScore: number;
    competitiveOfferStrength: number;
    concessionWillingness: number;
    marketPosition: string;
  } | null;
  executed: boolean;
  error?: string;
}

interface ResultsDisplayProps {
  result: TestResult | null;
  loading: boolean;
}

export function ResultsDisplay({ result, loading }: ResultsDisplayProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center text-gray-800">
          <div className="text-4xl mb-4">🤖</div>
          <p>Configure a scenario and click "Test Negotiation Scenario" to see the AI agent's response.</p>
        </div>
      </div>
    );
  }

  if (result.error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center">
          <div className="text-4xl mb-4">❌</div>
          <h3 className="text-lg font-semibold text-red-600 mb-2">Error</h3>
          <p className="text-red-700">{result.error}</p>
        </div>
      </div>
    );
  }

  const getDecisionColor = (decision: string) => {
    switch (decision) {
      case 'ACCEPT': return 'text-green-600 bg-green-100';
      case 'COUNTER': return 'text-blue-600 bg-blue-100';
      case 'DECLINE': return 'text-red-600 bg-red-100';
      case 'ASK_CLARIFY': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getDecisionEmoji = (decision: string) => {
    switch (decision) {
      case 'ACCEPT': return '✅';
      case 'COUNTER': return '🔄';
      case 'DECLINE': return '❌';
      case 'ASK_CLARIFY': return '❓';
      default: return '🤖';
    }
  };

  const getMarketPositionColor = (position: string) => {
    switch (position) {
      case 'strong': return 'text-green-600';
      case 'neutral': return 'text-yellow-600';
      case 'weak': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Analysis Results */}
      {result.analysis && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">📊 Context Analysis</h3>
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm font-medium text-gray-800">Time Pressure</div>
              <div className="text-2xl font-bold text-gray-900">
                {(result.analysis.timePressureScore * 100).toFixed(0)}%
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-red-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${result.analysis.timePressureScore * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm font-medium text-gray-800">Concession Willingness</div>
              <div className="text-2xl font-bold text-gray-900">
                {(result.analysis.concessionWillingness * 100).toFixed(0)}%
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${result.analysis.concessionWillingness * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm font-medium text-gray-800">Market Position</div>
              <div className={`text-lg font-semibold capitalize ${getMarketPositionColor(result.analysis.marketPosition)}`}>
                {result.analysis.marketPosition}
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="text-sm font-medium text-gray-800">Competitive Strength</div>
              <div className="text-lg font-semibold text-gray-900">
                {result.analysis.competitiveOfferStrength.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Decision Results */}
      {result.decision && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">🤖 Agent Decision</h3>
          
          <div className="mb-6">
            <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getDecisionColor(result.decision.decision)}`}>
              <span className="mr-2">{getDecisionEmoji(result.decision.decision)}</span>
              {result.decision.decision}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">💬 Response Message</h4>
              <div className="bg-gray-50 rounded-lg p-4 italic">
                "{result.decision.message}"
              </div>
            </div>

            {result.decision.counterPrice && (
              <div>
                <h4 className="font-semibold text-gray-900 mb-2">💰 Counter Price</h4>
                <div className="text-2xl font-bold text-green-600">
                  ${result.decision.counterPrice.toLocaleString()}
                </div>
              </div>
            )}

            <div>
              <h4 className="font-semibold text-gray-900 mb-2">📝 Rationale</h4>
              <p className="text-gray-800">{result.decision.rationale}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <div className="text-sm font-medium text-gray-800">Urgency Level</div>
                <div className="text-lg font-semibold text-gray-900 capitalize">
                  {result.decision.urgencyLevel}
                </div>
              </div>

              <div>
                <div className="text-sm font-medium text-gray-800">Execution Status</div>
                <div className={`text-lg font-semibold ${result.executed ? 'text-green-600' : 'text-red-600'}`}>
                  {result.executed ? '✅ Executed' : '❌ Failed'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}