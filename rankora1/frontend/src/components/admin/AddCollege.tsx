import React, { useState } from 'react';
import { Building2, Check, AlertCircle } from 'lucide-react';
import { parseCSV } from '../../utils/csv';

type FormData = { name: string; location: string; imageUrl: string; description: string };
type Status = { success: boolean; error: string };

export default function AddCollege(): JSX.Element {
  const [formData, setFormData] = useState<FormData>({ name: '', location: '', imageUrl: '', description: '' });
  const [status, setStatus] = useState<Status>({ success: false, error: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const payload = { ...formData };

    try {
      // normalize imageUrl: require absolute http(s) URL or omit it
      const normalizedPayload = { ...payload } as any;
      if (normalizedPayload.imageUrl && typeof normalizedPayload.imageUrl === 'string') {
        const trimmed = normalizedPayload.imageUrl.trim();
        if (!/^https?:\/\//i.test(trimmed)) {
          // prepend https:// if missing scheme
          normalizedPayload.imageUrl = `https://${trimmed}`;
        } else {
          normalizedPayload.imageUrl = trimmed;
        }
      } else {
        delete normalizedPayload.imageUrl;
      }

      const res = await fetch('/api/colleges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(normalizedPayload),
      });

      if (!res.ok) {
        // backend failed - save locally and notify UI
        const saved = { ...payload, id: Date.now().toString(), created_at: new Date().toISOString() } as any;
        const stored = localStorage.getItem('colleges');
        const list = stored ? JSON.parse(stored) : [];
        list.unshift(saved);
        localStorage.setItem('colleges', JSON.stringify(list));

        const note = { id: Date.now().toString(), title: 'New college added', message: `${payload.name} added.`, type: 'college', created_at: new Date().toISOString() };
        const storedNotes = localStorage.getItem('notifications');
        const notesList = storedNotes ? JSON.parse(storedNotes) : [];
        notesList.unshift(note);
        localStorage.setItem('notifications', JSON.stringify(notesList));

        window.dispatchEvent(new CustomEvent('notificationsUpdated'));
        window.dispatchEvent(new CustomEvent('collegesUpdated'));
        setStatus({ success: true, error: '' });
        setFormData({ name: '', location: '', imageUrl: '', description: '' });
        setLoading(false);
        return;
      }

      const data = await res.json().catch(() => null);
      const addedCollege = (data && (data.college || data)) || payload;

      // create a notification (backend-first, fallback to local)
      const note = { id: Date.now().toString(), title: 'New college added', message: `${payload.name} added.`, type: 'college', created_at: new Date().toISOString() };
      try {
  const notifRes = await fetch('/api/notifications', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(note) });
        if (!notifRes.ok) throw new Error('Notification create failed');
      } catch (err) {
        const storedNotes = localStorage.getItem('notifications');
        const notesList = storedNotes ? JSON.parse(storedNotes) : [];
        notesList.unshift(note);
        localStorage.setItem('notifications', JSON.stringify(notesList));
      }

      // update local colleges cache so UI picks it up quickly
      try {
        const stored = localStorage.getItem('colleges');
        const list = stored ? JSON.parse(stored) : [];
        list.unshift(addedCollege);
        localStorage.setItem('colleges', JSON.stringify(list));
      } catch (e) {
        // ignore
      }

      window.dispatchEvent(new CustomEvent('notificationsUpdated'));
      window.dispatchEvent(new CustomEvent('collegesUpdated'));
      setStatus({ success: true, error: '' });
      setFormData({ name: '', location: '', imageUrl: '', description: '' });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setStatus({ success: false, error: message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex items-center mb-6">
          <Building2 className="w-8 h-8 text-blue-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-800">Add New College</h1>
        </div>

        {status.success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center">
            <Check className="w-5 h-5 mr-2" />
            College added successfully!
          </div>
        )}

        {status.error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center">
            <AlertCircle className="w-5 h-5 mr-2" />
            {status.error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Import colleges from CSV</label>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => {
                const f = e.target.files && e.target.files[0];
                if (!f) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const text = String(reader.result || '');
                  const rows = parseCSV(text);
                  // expect columns like name,location,imageUrl,description
                  const mapped = rows.map((r: any) => ({
                    name: r.name || r.college || r.college_name || '',
                    location: r.location || '',
                    imageUrl: r.imageUrl || r.image || '',
                    description: r.description || r.info || ''
                  })).filter((c: any) => c.name);
                  if (mapped.length) {
                    localStorage.setItem('imported_colleges', JSON.stringify(mapped));
                    // also seed 'colleges' storage for UI
                    const existing = localStorage.getItem('colleges');
                    const list = existing ? JSON.parse(existing) : [];
                    const merged = [...mapped, ...list];
                    localStorage.setItem('colleges', JSON.stringify(merged));
                    window.dispatchEvent(new CustomEvent('collegesUpdated'));
                    alert(`Imported ${mapped.length} colleges from CSV`);
                  } else {
                    alert('No valid colleges found in CSV');
                  }
                };
                reader.readAsText(f);
              }}
            />
            <p className="text-sm text-gray-500 mt-1">CSV columns: name,location,imageUrl,description (header row required)</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">College Name</label>
            <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Enter college name" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
            <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="Enter location" required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
            <input type="url" value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" placeholder="https://example.com/image.jpg" />
            <p className="text-sm text-gray-500 mt-1">Optional: Add a URL to a college image</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 resize-none" rows={4} placeholder="Enter college description" required />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-blue-600 to-teal-500 text-white font-semibold py-3 rounded-lg hover:from-blue-700 hover:to-teal-600 transition disabled:opacity-50">{loading ? 'Adding College...' : 'Add College'}</button>
        </form>
      </div>
    </div>
  );
}
