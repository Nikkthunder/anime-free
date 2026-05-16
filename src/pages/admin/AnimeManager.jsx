import React, { useState } from 'react';
import { useData } from '../../context/DataContext';

const AnimeManager = () => {
  const { animeList, setAnimeList } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialFormState = {
    title: '',
    coverImage: '',
    bannerImage: '',
    genres: [],
    description: '',
    studio: '',
    year: new Date().getFullYear(),
    totalEpisodes: 12,
    status: 'Ongoing',
    type: 'TV',
    rating: 8.0,
    availability: 'Sub',
    featured: false,
    active: true
  };

  const [formData, setFormData] = useState(initialFormState);

  const allGenres = ['Action', 'Romance', 'Isekai', 'Shonen', 'Seinen', 'Horror', 'Comedy', 'Fantasy', 'Sci-Fi', 'Sports', 'Adventure', 'Mystery'];

  const handleEdit = (anime) => {
    setFormData(anime);
    setEditingId(anime.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this anime?")) {
      setAnimeList(animeList.filter(a => a.id !== id));
    }
  };

  const handleToggleActive = (id) => {
    setAnimeList(animeList.map(a => a.id === id ? { ...a, active: !a.active } : a));
  };

  const handleGenreChange = (genre) => {
    if (formData.genres.includes(genre)) {
      setFormData({ ...formData, genres: formData.genres.filter(g => g !== genre) });
    } else {
      setFormData({ ...formData, genres: [...formData.genres, genre] });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingId) {
      setAnimeList(animeList.map(a => a.id === editingId ? { ...formData, id: editingId } : a));
    } else {
      const newAnime = { ...formData, id: `anime-${Date.now()}` };
      setAnimeList([...animeList, newAnime]);
    }
    setShowForm(false);
    setFormData(initialFormState);
    setEditingId(null);
  };

  return (
    <div>
      <div className="admin-controls">
        <h2>Manage Anime</h2>
        <button 
          className="btn-primary btn-small"
          onClick={() => {
            setFormData(initialFormState);
            setEditingId(null);
            setShowForm(!showForm);
          }}
        >
          {showForm ? 'Cancel' : 'Add New Anime'}
        </button>
      </div>

      {showForm && (
        <div className="admin-card fade-in">
          <h3>{editingId ? 'Edit Anime' : 'Add New Anime'}</h3>
          <form onSubmit={handleSubmit} className="admin-form-grid" style={{marginTop: '1rem'}}>
            <div className="form-group">
              <label>Title</label>
              <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Cover Image URL (2:3)</label>
              <input type="url" value={formData.coverImage} onChange={e => setFormData({...formData, coverImage: e.target.value})} required />
            </div>
            <div className="form-group">
              <label>Banner Image URL (16:9)</label>
              <input type="url" value={formData.bannerImage} onChange={e => setFormData({...formData, bannerImage: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Studio</label>
              <input type="text" value={formData.studio} onChange={e => setFormData({...formData, studio: e.target.value})} />
            </div>
            <div className="form-group">
              <label>Release Year</label>
              <input type="number" value={formData.year} onChange={e => setFormData({...formData, year: parseInt(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Total Episodes</label>
              <input type="number" value={formData.totalEpisodes} onChange={e => setFormData({...formData, totalEpisodes: parseInt(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Rating (0-10)</label>
              <input type="number" step="0.1" value={formData.rating} onChange={e => setFormData({...formData, rating: parseFloat(e.target.value)})} />
            </div>
            <div className="form-group">
              <label>Status</label>
              <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value})}>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Upcoming">Upcoming</option>
              </select>
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                <option value="TV">TV</option>
                <option value="Movie">Movie</option>
                <option value="OVA">OVA</option>
                <option value="Special">Special</option>
              </select>
            </div>
            <div className="form-group">
              <label>Availability</label>
              <select value={formData.availability} onChange={e => setFormData({...formData, availability: e.target.value})}>
                <option value="Sub">Sub</option>
                <option value="Dub">Dub</option>
                <option value="Both">Both</option>
              </select>
            </div>
            <div className="form-group" style={{gridColumn: '1 / -1'}}>
              <label>Genres</label>
              <div style={{display: 'flex', gap: '0.5rem', flexWrap: 'wrap'}}>
                {allGenres.map(g => (
                  <label key={g} style={{display: 'flex', alignItems: 'center', gap: '0.25rem', backgroundColor: '#222', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer'}}>
                    <input type="checkbox" checked={formData.genres.includes(g)} onChange={() => handleGenreChange(g)} />
                    {g}
                  </label>
                ))}
              </div>
            </div>
            <div className="form-group" style={{gridColumn: '1 / -1'}}>
              <label>Description</label>
              <textarea rows="4" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})}></textarea>
            </div>
            <div className="form-group" style={{gridColumn: '1 / -1', display: 'flex', gap: '2rem'}}>
              <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                <input type="checkbox" checked={formData.featured} onChange={e => setFormData({...formData, featured: e.target.checked})} style={{width: 'auto'}} />
                Feature on Homepage
              </label>
              <label style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                <input type="checkbox" checked={formData.active} onChange={e => setFormData({...formData, active: e.target.checked})} style={{width: 'auto'}} />
                Active (Visible to users)
              </label>
            </div>
            <div style={{gridColumn: '1 / -1'}}>
              <button type="submit" className="btn-primary">Save Anime</button>
            </div>
          </form>
        </div>
      )}

      <div className="admin-card">
        <div style={{overflowX: 'auto'}}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Anime</th>
                <th>Episodes</th>
                <th>Rating</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {animeList.map(anime => (
                <tr key={anime.id}>
                  <td style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                    <img src={anime.coverImage} alt="cover" style={{width: '40px', height: '60px', objectFit: 'cover', borderRadius: '4px'}} />
                    <div>
                      <strong>{anime.title}</strong>
                      <div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>{anime.genres.join(', ')}</div>
                    </div>
                  </td>
                  <td>{anime.totalEpisodes}</td>
                  <td>⭐ {anime.rating}</td>
                  <td>
                    <span className={`badge ${anime.active ? 'badge-dub' : 'badge-sub'}`} style={{backgroundColor: anime.active ? '#10b981' : '#ef4444'}}>
                      {anime.active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button className="btn-edit" onClick={() => handleEdit(anime)}>Edit</button>
                      <button className="btn-edit" onClick={() => handleToggleActive(anime.id)}>
                        {anime.active ? 'Hide' : 'Show'}
                      </button>
                      <button className="btn-danger" onClick={() => handleDelete(anime.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AnimeManager;
