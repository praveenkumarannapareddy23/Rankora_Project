(async () => {
  const payload = { rank: 1000, category: 'OC', gender: 'Male', branch: 'Computer Science and Engineering' };
  const res = await fetch('http://127.0.0.1:8000/api/predict', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  console.log('status', res.status);
  const text = await res.text();
  console.log('body', text);
})();
