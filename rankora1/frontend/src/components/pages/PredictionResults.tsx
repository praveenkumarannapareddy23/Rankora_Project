import { ArrowLeft, TrendingUp, Award } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface Result {
  college: string;
  branch: string;
  cutoffRank: number;
  probability: number;
  seats: number;
}

interface PredictionResultsProps {
  results: Result[];
  formData: {
    rank: string;
    category: string;
    gender: string;
  };
  onBack: () => void;
}

export default function PredictionResults({ results, formData, onBack }: PredictionResultsProps) {
  const getProbabilityColor = (probability: number) => {
    if (probability >= 80) return 'bg-green-100 text-green-700 border-green-300';
    if (probability >= 50) return 'bg-yellow-100 text-yellow-700 border-yellow-300';
    return 'bg-red-100 text-red-700 border-red-300';
  };

  const getProbabilityLabel = (probability: number) => {
    if (probability >= 80) return 'High Chance';
    if (probability >= 50) return 'Moderate Chance';
    return 'Low Chance';
  };

  const chartData = results.slice(0, 10).map(result => ({
    name: `${result.college.substring(0, 15)}...`,
    probability: result.probability,
    fullName: result.college
  }));

  const topResults = results.slice(0, 5);
  const branchWiseData: { [key: string]: number[] } = {};

  results.forEach(result => {
    if (!branchWiseData[result.branch]) {
      branchWiseData[result.branch] = [];
    }
    branchWiseData[result.branch].push(result.probability);
  });

  const branchAverages = Object.keys(branchWiseData).map(branch => ({
    branch: branch.length > 20 ? branch.substring(0, 20) + '...' : branch,
    avgProbability: Math.round(
      branchWiseData[branch].reduce((a, b) => a + b, 0) / branchWiseData[branch].length
    ),
    fullName: branch
  }));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <button
          onClick={onBack}
          className="flex items-center text-blue-600 hover:text-blue-700 mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Form
        </button>

        <div className="flex items-center mb-6">
          <TrendingUp className="w-8 h-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">Your Prediction Results</h1>
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg p-6 mb-8 border border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Your Rank</p>
              <p className="text-2xl font-bold text-blue-600">{formData.rank}</p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Category</p>
              <p className="text-2xl font-bold text-gray-800">{formData.category}</p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600 mb-1">Gender</p>
              <p className="text-2xl font-bold text-gray-800">{formData.gender}</p>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Award className="w-6 h-6 text-blue-600 mr-2" />
            <h2 className="text-2xl font-bold text-gray-800">Top Predictions</h2>
          </div>
          <div className="space-y-3">
            {topResults.map((result) => (
              <div
                key={`${result.college}-${result.branch}`}
                className={`border-2 rounded-lg p-5 transition hover:shadow-lg ${getProbabilityColor(result.probability)}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      <span className="bg-white bg-opacity-50 rounded-full w-8 h-8 flex items-center justify-center font-bold mr-3">
                        {topResults.indexOf(result) + 1}
                      </span>
                      <h3 className="text-lg font-bold text-gray-800">{result.college}</h3>
                    </div>
                    <p className="text-gray-700 font-medium mb-2">{result.branch}</p>
                    <div className="flex flex-wrap gap-3 text-sm">
                      <span className="bg-white bg-opacity-70 px-3 py-1 rounded-full">
                        Cutoff: {result.cutoffRank}
                      </span>
                      <span className="bg-white bg-opacity-70 px-3 py-1 rounded-full">
                        Available Seats: {result.seats}
                      </span>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <div className="text-3xl font-bold mb-1">{result.probability}%</div>
                    <div className="text-sm font-semibold">{getProbabilityLabel(result.probability)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">College-wise Probability</h2>
          <div className="bg-gray-50 rounded-lg p-6">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis label={{ value: 'Probability (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
                          <p className="font-semibold">{payload[0].payload.fullName}</p>
                          <p className="text-blue-600">Probability: {payload[0].value}%</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Bar dataKey="probability" fill="#3b82f6" name="Probability (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Branch-wise Average Probability</h2>
          <div className="bg-gray-50 rounded-lg p-6">
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={branchAverages}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="branch" angle={-45} textAnchor="end" height={150} />
                <YAxis label={{ value: 'Avg Probability (%)', angle: -90, position: 'insideLeft' }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-3 border border-gray-300 rounded shadow-lg">
                          <p className="font-semibold">{payload[0].payload.fullName}</p>
                          <p className="text-green-600">Avg Probability: {payload[0].value}%</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend />
                <Bar dataKey="avgProbability" fill="#10b981" name="Average Probability (%)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg p-6 border border-blue-200">
          <h3 className="font-semibold text-gray-800 mb-3">All Predictions</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-blue-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">#</th>
                  <th className="px-4 py-3 text-left">College</th>
                  <th className="px-4 py-3 text-left">Branch</th>
                  <th className="px-4 py-3 text-center">Cutoff Rank</th>
                  <th className="px-4 py-3 text-center">Seats</th>
                  <th className="px-4 py-3 text-center">Probability</th>
                </tr>
              </thead>
              <tbody>
                {results.map((result) => (
                  <tr key={`${result.college}-${result.branch}`} className="border-b border-blue-200 hover:bg-white transition">
                    <td className="px-4 py-3">{results.indexOf(result) + 1}</td>
                    <td className="px-4 py-3 font-medium">{result.college}</td>
                    <td className="px-4 py-3">{result.branch}</td>
                    <td className="px-4 py-3 text-center">{result.cutoffRank}</td>
                    <td className="px-4 py-3 text-center">{result.seats}</td>
                    <td className="px-4 py-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                        result.probability >= 80
                          ? 'bg-green-200 text-green-800'
                          : result.probability >= 50
                          ? 'bg-yellow-200 text-yellow-800'
                          : 'bg-red-200 text-red-800'
                      }`}>
                        {result.probability}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
