import React, { useState } from 'react';

function App() {
  const [longUrl, setLongUrl] = useState('');
  const [shortUrl, setShortUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setShortUrl('');
    try {
  const res = await fetch('http://localhost:5001/api/shorten', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalUrl: longUrl })
      });
      const data = await res.json();
      if (res.ok) setShortUrl(data.shortUrl);
      else setError(data.error || 'Error shortening URL');
    } catch (err) {
      setError('Server error');
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: '50px auto', textAlign: 'center' }}>
      <h2>URL Shortener</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="url"
          value={longUrl}
          onChange={e => setLongUrl(e.target.value)}
          placeholder="Enter long URL"
          style={{ width: '70%', padding: 8 }}
          required
        />
        <button type="submit" style={{ padding: 8, marginLeft: 8 }}>Shorten</button>
      </form>
      {shortUrl && (
        <div style={{ marginTop: 20 }}>
          <b>Short URL:</b> <a href={shortUrl} target="_blank" rel="noopener noreferrer">{shortUrl}</a>
        </div>
      )}
      {error && <div style={{ color: 'red', marginTop: 20 }}>{error}</div>}
    </div>
  );
}

export default App;
