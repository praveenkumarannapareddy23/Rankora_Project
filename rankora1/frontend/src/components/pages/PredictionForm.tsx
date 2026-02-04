import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeft, TrendingUp } from 'lucide-react';
import axios from 'axios';
import PredictionResults from './PredictionResults';

interface PredictionFormProps {
  onBack: () => void;
}

export default function PredictionForm({ onBack }: PredictionFormProps) {
  const [formData, setFormData] = useState({
    rank: '',
    category: 'OC',
    gender: 'Male',
    branch: 'Computer Science and Engineering',
    college: '',
    location: ''
  });
  const [results, setResults] = useState<any[]>([]);
  const { currentUser } = useAuth();

  const branches = [
    'Computer Science and Engineering',
    'Information Technology',
    'Electronics and Communication Engineering',
    'Electrical and Electronics Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Chemical Engineering',
    'Biotechnology',
    'Aerospace Engineering',
    'Automobile Engineering',
    'Industrial Engineering',
    'Metallurgical Engineering',
    'Environmental Engineering',
    'Instrumentation and Control Engineering',
    'Petroleum Engineering',
    'Mining Engineering',
    'Architecture',
    'Textile Technology',
    'Food Technology',
    'Biomedical Engineering',
    'Information Science',
    'Software Engineering',
    'AI and Machine Learning',
    'Data Science',
    'Cyber Security',
    'Robotics',
    'Electronics and Instrumentation',
    'Electronics and Telecommunication',
    'Computer Science and Information Technology',
    'Nanotechnology',
    'Systems Engineering',
    'Network Engineering',
    'Cloud Computing',
    'Blockchain Technology',
  ];

  const [selectedBranches, setSelectedBranches] = useState<string[]>([]);
  const toggleBranch = (b: string) => setSelectedBranches((prev) => (prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]));
  const selectAllBranches = () => setSelectedBranches(branches.slice());
  const clearAllBranches = () => setSelectedBranches([]);

  // using formData.college directly (simple text input)

  // backend fetch removed (not needed for simple text input path)


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.rank || (selectedBranches.length === 0 && !formData.branch)) {
      alert('Please enter your rank and select at least one branch.');
      return;
    }

    // allow submission even if imported_colleges isn't present; backend can fallback to Excel data

    const branchesToQuery = selectedBranches.length ? selectedBranches : [formData.branch];
  const collegeToQuery = formData.college || undefined;

    try {
      const requests = branchesToQuery.map((br) => {
        const payload = { rank: parseInt(formData.rank), category: formData.category, gender: formData.gender, branch: br, college: collegeToQuery, location: formData.location || undefined };
        return axios.post('/api/predict', payload).then((res) => res.data).catch((e) => ({ error: e }));
      });

      const responses = await Promise.all(requests);

      let allResults: any[] = [];
      responses.forEach((r: any) => {
        if (r && r.eligible_colleges) allResults = allResults.concat(r.eligible_colleges);
      });

      if (allResults.length === 0) {
        setResults([]);
        alert('No eligible colleges found.');
        return;
      }

      const map: Record<string, any> = {};
      allResults.forEach((it: any) => {
        const key = `${it.college_name || it.college || it.name}||${it.branch}`;
        const prob = Number(it.probability || 0);
        if (!map[key] || prob > Number(map[key].probability || 0)) map[key] = it;
      });

      const merged = Object.values(map);
      const sortedResults = merged.sort((a: any, b: any) => (Number(b.probability || 0) - Number(a.probability || 0)));

      const mapped = sortedResults.map((r: any) => ({
        college: r.college_name || r.college || r.name || 'Unknown College',
        branch: r.branch || 'Unknown Branch',
        cutoffRank: r.last_rank ?? r.cutoffRank ?? 0,
        probability: typeof r.probability === 'number' ? r.probability : (r.probability ? Number(r.probability) : 0),
        seats: r.seats ?? r.available_seats ?? 0,
      }));

      setResults(mapped);

      // persist prediction history
      try {
        const predEntry = {
          id: Date.now().toString(),
          emcet_rank: parseInt(formData.rank),
          category: formData.category,
          gender: formData.gender,
          created_at: new Date().toISOString(),
          results: mapped,
        };

        const storageKey = `predictions_${currentUser?.uid || 'guest'}`;
        const existing = localStorage.getItem(storageKey);
        const arr = existing ? JSON.parse(existing) : [];
        arr.unshift(predEntry);
        localStorage.setItem(storageKey, JSON.stringify(arr));
        window.dispatchEvent(new CustomEvent('predictionsUpdated', { detail: predEntry }));
      } catch (e) {
        console.error('Failed to save prediction to history:', e);
      }

    } catch (err: any) {
      console.error('Error fetching colleges:', err);
      const serverMessage = err?.response?.data || err?.message || String(err);
      alert(`Error fetching colleges from backend:\n${JSON.stringify(serverMessage, null, 2)}`);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <button onClick={onBack} className="flex items-center text-blue-600 hover:text-blue-700 mb-6 transition">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Dashboard
        </button>

        <div className="flex items-center mb-6">
          <TrendingUp className="w-8 h-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">Find Eligible Colleges</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">EMCET Rank</label>
              <input
                type="number"
                value={formData.rank}
                onChange={(e) => setFormData({ ...formData, rank: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter your rank"
                required
                min="1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="OC">OC</option>
                <option value="OC-EWS">OC-EWS</option>
                <option value="BC-A">BC-A</option>
                <option value="BC-B">BC-B</option>
                <option value="BC-C">BC-C</option>
                <option value="BC-D">BC-D</option>
                <option value="BC-E">BC-E</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">Branches (select one or more)</label>
              <div className="flex gap-2 mb-2">
                <button type="button" onClick={selectAllBranches} className="px-3 py-1 bg-blue-50 rounded">Select all</button>
                <button type="button" onClick={clearAllBranches} className="px-3 py-1 bg-gray-50 rounded">Clear</button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-auto border p-2 rounded">
                {branches.map((b) => (
                  <label key={b} className={`flex items-center gap-2 p-1 rounded hover:bg-gray-50 ${selectedBranches.includes(b) ? 'bg-blue-50' : ''}`}>
                    <input type="checkbox" checked={selectedBranches.includes(b)} onChange={() => toggleBranch(b)} />
                    <span className="text-sm">{b}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">College (optional) — choose from imported list</label>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">College (optional)</label>
              <input
                type="text"
                value={formData.college}
                onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter college (optional)"
              />
            </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location (optional)</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter location (optional)"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              className={`w-full bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-semibold py-4 rounded-lg transition duration-200`}
            >
              Get Eligible Colleges
            </button>
          </div>
        </form>

        {results.length > 0 && (
          <div className="mt-8">
            <PredictionResults
              results={results}
              formData={{ rank: formData.rank, category: formData.category, gender: formData.gender }}
              onBack={() => setResults([])}
            />
          </div>
        )}
      </div>
    </div>
  );
}
