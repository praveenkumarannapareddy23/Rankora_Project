import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MessageSquare, Send, Clock, CheckCircle } from 'lucide-react';

interface Query {
  id: string;
  message: string;
  reply: string | null;
  status: string;
  created_at: string;
}

export default function AskQuery() {
  const [message, setMessage] = useState('');
  const [queries, setQueries] = useState<Query[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentUser } = useAuth();

  useEffect(() => {
    const loadQueries = () => {
      const storedQueries = localStorage.getItem(`queries_${currentUser?.uid}`);
      if (storedQueries) {
        setQueries(JSON.parse(storedQueries));
      }
    };

    loadQueries();
  }, [currentUser]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!message.trim()) return;

    setLoading(true);

    const newQuery: Query = {
      id: Date.now().toString(),
      message: message.trim(),
      reply: null,
      status: 'pending',
      created_at: new Date().toISOString()
    };

    const updatedQueries = [newQuery, ...queries];
    setQueries(updatedQueries);
    localStorage.setItem(`queries_${currentUser?.uid}`, JSON.stringify(updatedQueries));

    setMessage('');
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center mb-6">
          <MessageSquare className="w-8 h-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">Ask Query</h1>
        </div>

        <form onSubmit={handleSubmit} className="mb-8">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Question
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
              rows={4}
              placeholder="Ask any question about admissions, predictions, or colleges..."
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-semibold px-6 py-3 rounded-lg transition duration-200 transform hover:scale-105 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            <Send className="w-5 h-5" />
            {loading ? 'Sending...' : 'Send Query'}
          </button>
        </form>

        <div className="border-t pt-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Queries</h2>

          {queries.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 text-lg">No queries yet</p>
              <p className="text-gray-500 mt-2">Ask your first question to get started</p>
            </div>
          ) : (
            <div className="space-y-4">
              {queries.map((query) => (
                <div
                  key={query.id}
                  className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg p-6 border border-blue-200"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center">
                      {query.status === 'pending' ? (
                        <Clock className="w-5 h-5 text-yellow-600 mr-2" />
                      ) : (
                        <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                      )}
                      <span className={`text-sm font-semibold ${
                        query.status === 'pending' ? 'text-yellow-700' : 'text-green-700'
                      }`}>
                        {query.status === 'pending' ? 'Pending' : 'Replied'}
                      </span>
                    </div>
                    <span className="text-sm text-gray-500">
                      {new Date(query.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>

                  <div className="bg-white rounded-lg p-4 mb-3">
                    <p className="text-sm text-gray-600 mb-1">Your Question:</p>
                    <p className="text-gray-800">{query.message}</p>
                  </div>

                  {query.reply && (
                    <div className="bg-blue-100 rounded-lg p-4">
                      <p className="text-sm text-blue-800 mb-1 font-semibold">Admin Reply:</p>
                      <p className="text-gray-800">{query.reply}</p>
                    </div>
                  )}

                  {query.status === 'pending' && (
                    <p className="text-sm text-gray-600 mt-3 italic">
                      Your query is being reviewed. You'll receive a response soon.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
