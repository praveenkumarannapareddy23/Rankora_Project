import React, { useState } from 'react';
import { Settings, Check } from 'lucide-react';

type CutoffForm = {
  college: string;
  branch: string;
  cutoffRank: string;
  category: string;
};

export default function ManageCutoffs(): JSX.Element {
  const [formData, setFormData] = useState<CutoffForm>({
    college: '',
    branch: '',
    cutoffRank: '',
    category: 'OC'
  });
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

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

  const toggleBranch = (b: string) => {
    setSelectedBranches((prev) => (prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]));
  };

  const selectAllBranches = () => setSelectedBranches(branches.slice());
  const clearAllBranches = () => setSelectedBranches([]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const branchesText = selectedBranches.length ? selectedBranches.join(', ') : formData.branch;

    const notification = {
      id: Date.now().toString(),
      title: 'Cutoff Update',
      message: `Cutoff rank updated for ${branchesText} at ${formData.college}: ${formData.cutoffRank} (${formData.category} category)`,
      type: 'general',
      is_active: true,
      created_at: new Date().toISOString()
    };

    const notifications = localStorage.getItem('notifications');
    const allNotifications = notifications ? JSON.parse(notifications) : [];
    allNotifications.unshift(notification);
    localStorage.setItem('notifications', JSON.stringify(allNotifications));

    setSuccess(true);
  setFormData({ college: '', branch: '', cutoffRank: '', category: 'OC' });
  setSelectedBranches([]);
    setLoading(false);

    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center mb-6">
          <Settings className="w-8 h-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">Manage Cutoffs</h1>
        </div>

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center">
            <Check className="w-5 h-5 mr-2" />
            Cutoff updated successfully and notification sent!
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">College Name</label>
            {/* Prefer imported colleges list if available */}
            {(() => {
              const imported = localStorage.getItem('imported_colleges');
              if (imported) {
                const list = JSON.parse(imported);
                return (
                  <select
                    value={formData.college}
                    onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                    required
                  >
                    <option value="">Select college</option>
                    {list.map((c: any) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                );
              }
              return (
                <input
                  type="text"
                  value={formData.college}
                  onChange={(e) => setFormData({ ...formData, college: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Enter college name"
                  required
                />
              );
            })()}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Branches (select one or more)</label>
            <div className="flex gap-2 mb-2">
              <button type="button" onClick={selectAllBranches} className="px-3 py-1 bg-blue-50 rounded">Select all</button>
              <button type="button" onClick={clearAllBranches} className="px-3 py-1 bg-gray-50 rounded">Clear</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-60 overflow-auto border p-2 rounded">
              {branches.map((b) => (
                <label key={b} className={`flex items-center gap-2 p-1 rounded hover:bg-gray-50 ${selectedBranches.includes(b) ? 'bg-blue-50' : ''}`}>
                  <input type="checkbox" checked={selectedBranches.includes(b)} onChange={() => toggleBranch(b)} />
                  <span className="text-sm">{b}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cutoff Rank
            </label>
            <input
              type="number"
              value={formData.cutoffRank}
              onChange={(e) => setFormData({ ...formData, cutoffRank: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              placeholder="Enter cutoff rank"
              required
              min="1"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
            >
              <option value="OC">Open Category (OC)</option>
              <option value="BC">Backward Class (BC)</option>
              <option value="SC">Scheduled Caste (SC)</option>
              <option value="ST">Scheduled Tribe (ST)</option>
              <option value="EWS">Economically Weaker Section (EWS)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-teal-500 hover:from-blue-700 hover:to-teal-600 text-white font-semibold py-3 rounded-lg transition duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {loading ? 'Updating Cutoff...' : 'Update Cutoff & Notify'}
          </button>
        </form>
      </div>
    </div>
  );
}
