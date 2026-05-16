import React, { useState } from 'react';
import { useData } from '../../context/DataContext';

const EpisodeManager = () => {
  const { animeList, episodes, setEpisodes } = useData();
  const [selectedAnime, setSelectedAnime] = useState('');
  const [showForm, setShowForm] = useState(false);

  const initialFormState = {
    episodeNumber: 1,
    title: '',
    duration: '24 min',
    subUrl: '',
    dubUrl: '',
    backupUrl: '',
    isFiller: false
  };

  const [formData, setFormData] = useState(initialFormState);

  const currentEpisodes = episodes.filter(e => e.animeId === selectedAnime).sort((a, b) => a.episodeNumber - b.episodeNumber);

  const handleDelete = (id) => {
    if (window.confirm("Delete this episode?")) {
      setEpisodes(episodes.filter(e => e.id !== id));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedAnime) return alert("Select an anime first");
    
    const newEp = {
      id: `ep-${Date.now()}`,
      animeId: selectedAnime,
      ...formData
    };

    setEpisodes([...episodes, newEp]);
    setShowForm(false);
    setFormData({...initialFormState, episodeNumber: formData.episodeNumber + 1});
  };

  return (
    <div>
      <div className="admin-card" style={{marginBottom: '1rem'}}>
        <div className="form-group" style={{margin: 0}}>
          <label>Select Anime to Manage Episodes</label>
          <select value={selectedAnime} onChange={(e) => setSelectedAnime(e.target.value)}>
            <option value="">-- Select Anime --</option>
            {animeList.map(a => (
              <option key={a.id} value={a.id}>{a.title}</option>
            ))}
          </select>
        </div>
      </div>

      {selectedAnime && (
        <>
          <div className="admin-controls">
            <h2>Episodes for {animeList.find(a => a.id === selectedAnime)?.title}</h2>
            <button 
              className="btn-primary btn-small"
              onClick={() => setShowForm(!showForm)}
            >
              {showForm ? 'Cancel' : 'Add New Episode'}
            </button>
          </div>

          {showForm && (
            <div className="admin-card fade-in">
              <h3>Add New Episode</h3>
              
              <div style={{backgroundColor: '#1a1a24', padding: '1rem', borderRadius: '4px', marginBottom: '1.5rem', fontSize: '0.9rem'}}>
                <strong>Supported Video Formats (Free & Reliable):</strong><br />
                - <strong>Archive.org (MP4):</strong> Upload your video to Archive.org. Right-click the `.mp4` download button and select "Copy Link". It will play in our native, ad-free player.<br />
                - <strong>Google Drive:</strong> Paste your Google Drive sharing link. We will automatically format it to embed smoothly!<br />
                - <strong>HLS (.m3u8):</strong> Paste any direct `.m3u8` link for advanced streaming features.<br />
              </div>

              <form onSubmit={handleSubmit} className="admin-form-grid">
                <div className="form-group">
                  <label>Episode Number</label>
                  <input type="number" value={formData.episodeNumber} onChange={e => setFormData({...formData, episodeNumber: parseInt(e.target.value)})} required />
                </div>
                <div className="form-group">
                  <label>Episode Title (Optional)</label>
                  <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Duration</label>
                  <input type="text" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} />
                </div>
                <div className="form-group" style={{display: 'flex', alignItems: 'flex-end', paddingBottom: '0.75rem'}}>
                  <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                    <input type="checkbox" checked={formData.isFiller} onChange={e => setFormData({...formData, isFiller: e.target.checked})} style={{width: 'auto'}} />
                    Is Filler Episode
                  </label>
                </div>
                <div className="form-group" style={{gridColumn: '1 / -1'}}>
                  <label>Sub Video HLS URL (.m3u8)</label>
                  <input type="url" value={formData.subUrl} onChange={e => setFormData({...formData, subUrl: e.target.value})} required />
                </div>
                <div className="form-group" style={{gridColumn: '1 / -1'}}>
                  <label>Dub Video HLS URL (.m3u8)</label>
                  <input type="url" value={formData.dubUrl} onChange={e => setFormData({...formData, dubUrl: e.target.value})} />
                </div>
                <div className="form-group" style={{gridColumn: '1 / -1'}}>
                  <label>Backup Video HLS URL (.m3u8)</label>
                  <input type="url" value={formData.backupUrl} onChange={e => setFormData({...formData, backupUrl: e.target.value})} />
                </div>
                <div style={{gridColumn: '1 / -1'}}>
                  <button type="submit" className="btn-primary">Save Episode</button>
                </div>
              </form>
            </div>
          )}

          <div className="admin-card">
            <div style={{overflowX: 'auto'}}>
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ep #</th>
                    <th>Title</th>
                    <th>Duration</th>
                    <th>Filler</th>
                    <th>Links</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {currentEpisodes.map(ep => (
                    <tr key={ep.id}>
                      <td>{ep.episodeNumber}</td>
                      <td>{ep.title || `Episode ${ep.episodeNumber}`}</td>
                      <td>{ep.duration}</td>
                      <td>{ep.isFiller ? <span className="badge badge-premium">Yes</span> : 'No'}</td>
                      <td>
                        <div style={{display: 'flex', gap: '0.5rem'}}>
                          {ep.subUrl && <span className="badge badge-sub">Sub</span>}
                          {ep.dubUrl && <span className="badge badge-dub">Dub</span>}
                          {ep.backupUrl && <span className="badge" style={{backgroundColor: '#666'}}>Backup</span>}
                        </div>
                      </td>
                      <td>
                        <button className="btn-danger" onClick={() => handleDelete(ep.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                  {currentEpisodes.length === 0 && (
                    <tr>
                      <td colSpan="6" style={{textAlign: 'center', padding: '2rem'}}>No episodes added yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default EpisodeManager;
