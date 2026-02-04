import { useState, useEffect } from 'react';
import { MessageSquare, Send } from 'lucide-react';

interface Query {
  id: string;
  user_id: string;
  user_email: string;
  message: string;
  reply: string | null;
  status: string;
  created_at: string;
}

export default function ViewQueries() {
  const [queries, setQueries] = useState<Query[]>([]);
  const [replyText, setReplyText] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAllQueries();
  }, []);

  const loadAllQueries = () => {
    const allQueries: Query[] = [];

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('queries_')) {
        const queries = JSON.parse(localStorage.getItem(key) || '[]');
        allQueries.push(...queries);
      }
    }

    allQueries.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    setQueries(allQueries);
  };

  const handleReply = async (query: Query) => {
    if (!replyText[query.id]?.trim()) return;

    setLoading(true);

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('queries_')) {
        const userQueries: Query[] = JSON.parse(localStorage.getItem(key) || '[]');
        const updatedQueries = userQueries.map(q => {
          if (q.id === query.id) {
            return {
              ...q,
              reply: replyText[query.id],
              status: 'replied'
            };
          }
          return q;
        });
        localStorage.setItem(key, JSON.stringify(updatedQueries));
      }
    }

    setReplyText({ ...replyText, [query.id]: '' });
    loadAllQueries();
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center mb-6">
          <MessageSquare className="w-8 h-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">Student Queries</h1>
        </div>

        {queries.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600 text-lg">No queries yet</p>
            <p className="text-gray-500 mt-2">Student queries will appear here</p>
          </div>
        ) : (
          <div className="space-y-4">
            {queries.map((query) => (
              <div
                key={query.id}
                className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg p-6 border border-blue-200"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                      query.status === 'pending'
                        ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {query.status === 'pending' ? 'Pending' : 'Replied'}
                    </span>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(query.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>

                <div className="bg-white rounded-lg p-4 mb-3">
                  <p className="text-sm text-gray-600 mb-1">Student Question:</p>
                  <p className="text-gray-800">{query.message}</p>
                </div>

                {query.reply && (
                  <div className="bg-blue-100 rounded-lg p-4 mb-3">
                    <p className="text-sm text-blue-800 mb-1 font-semibold">Your Reply:</p>
                    <p className="text-gray-800">{query.reply}</p>
                  </div>
                )}

                {query.status === 'pending' && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Reply to Student
                    </label>
                    <div className="flex gap-2">
                      <textarea
                        value={replyText[query.id] || ''}
                        onChange={(e) => setReplyText({ ...replyText, [query.id]: e.target.value })}
                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                        rows={3}
                        placeholder="Type your reply here..."
                      />
                      <button
                        onClick={() => handleReply(query)}
                        disabled={loading || !replyText[query.id]?.trim()}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        <Send className="w-5 h-5" />
                        Send
                      </button>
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
