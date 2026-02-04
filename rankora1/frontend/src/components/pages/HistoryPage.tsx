import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { History, Calendar, TrendingUp } from 'lucide-react';

interface Prediction {
  id: string;
  emcet_rank: number;
  category: string;
  gender: string;
  created_at: string;
  results: any[];
}

export default function HistoryPage() {
  const [predictions, setPredictions] = useState<Prediction[]>([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    const loadHistory = () => {
      const storedPredictions = localStorage.getItem(`predictions_${currentUser?.uid}`);
      if (storedPredictions) {
        setPredictions(JSON.parse(storedPredictions));
      }
      setLoading(false);
    };

    loadHistory();

    // listen for updates from PredictionForm
    const handler = () => {
      const storedPredictions = localStorage.getItem(`predictions_${currentUser?.uid}`);
      if (storedPredictions) setPredictions(JSON.parse(storedPredictions));
    };
    window.addEventListener('predictionsUpdated', handler as EventListener);

    return () => {
      window.removeEventListener('predictionsUpdated', handler as EventListener);
    };
  }, [currentUser]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center mb-6">
          <History className="w-8 h-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">Prediction History</h1>
        </div>

        {predictions.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No predictions yet</p>
            <p className="text-gray-500 mt-2">Get your first prediction to see it here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {predictions.map((prediction, index) => (
              <div
                key={prediction.id || index}
                className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg p-6 border border-blue-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-semibold text-gray-800">
                      Prediction #{predictions.length - index}
                    </h3>
                    <div className="flex items-center text-gray-600 mt-2">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-sm">
                        {new Date(prediction.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold">
                      Rank: {prediction.emcet_rank}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-sm text-gray-600">Category</p>
                    <p className="font-semibold text-gray-800">{prediction.category}</p>
                  </div>
                  <div className="bg-white rounded-lg p-3">
                    <p className="text-sm text-gray-600">Gender</p>
                    <p className="font-semibold text-gray-800">{prediction.gender}</p>
                  </div>
                </div>

                {prediction.results && prediction.results.length > 0 && (
                  <div className="mt-4">
                    <h4 className="font-semibold text-gray-800 mb-2">Top Predictions:</h4>
                    <div className="space-y-2">
                      {prediction.results.slice(0, 3).map((result: any, idx: number) => (
                        <div key={idx} className="bg-white rounded-lg p-3 flex justify-between items-center">
                          <div>
                            <p className="font-semibold text-gray-800">{result.college}</p>
                            <p className="text-sm text-gray-600">{result.branch}</p>
                          </div>
                          <div className="text-right">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              result.probability >= 80
                                ? 'bg-green-100 text-green-700'
                                : result.probability >= 50
                                ? 'bg-yellow-100 text-yellow-700'
                                : 'bg-red-100 text-red-700'
                            }`}>
                              {result.probability}% chance
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
