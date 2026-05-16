import React, { useState } from 'react';
import { useData } from '../../context/DataContext';

export const Comments = () => {
  const { comments, setComments, animeList } = useData();
  const [filter, setFilter] = useState('All');

  let filteredComments = comments;
  if (filter !== 'All') {
    filteredComments = comments.filter(c => c.status === filter);
  }

  const handleStatus = (id, newStatus) => {
    setComments(comments.map(c => c.id === id ? { ...c, status: newStatus } : c));
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete comment?')) {
      setComments(comments.filter(c => c.id !== id));
    }
  };

  const getAnimeTitle = (animeId) => {
    return animeList.find(a => a.id === animeId)?.title || 'Unknown Anime';
  };

  return (
    <div>
      <div className="admin-controls">
        <h2>Manage Comments</h2>
        <div className="form-group" style={{margin: 0, width: '200px'}}>
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="All">All Comments</option>
            <option value="Visible">Visible</option>
            <option value="Hidden">Hidden</option>
          </select>
        </div>
      </div>

      <div className="admin-card">
        <div style={{overflowX: 'auto'}}>
          <table className="admin-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Anime</th>
                <th>Comment</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredComments.map(comment => (
                <tr key={comment.id}>
                  <td><strong>{comment.username}</strong></td>
                  <td>{getAnimeTitle(comment.animeId)}</td>
                  <td style={{maxWidth: '300px'}}>{comment.text}</td>
                  <td>{new Date(comment.date).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge`} style={{backgroundColor: comment.status === 'Visible' ? '#10b981' : '#f59e0b'}}>
                      {comment.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      {comment.status === 'Visible' ? (
                        <button className="btn-edit" style={{color: '#f59e0b', borderColor: '#f59e0b'}} onClick={() => handleStatus(comment.id, 'Hidden')}>Hide</button>
                      ) : (
                        <button className="btn-edit" style={{color: '#10b981', borderColor: '#10b981'}} onClick={() => handleStatus(comment.id, 'Visible')}>Approve</button>
                      )}
                      <button className="btn-danger" onClick={() => handleDelete(comment.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredComments.length === 0 && (
                <tr><td colSpan="6" style={{textAlign: 'center', padding: '2rem'}}>No comments found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const Reports = () => {
  return (
    <div>
      <h2>Reports & Analytics</h2>
      <p style={{color: 'var(--text-muted)', marginBottom: '2rem'}}>See the Dashboard for visual analytics. Detailed tabular reports will appear here.</p>

      <div className="admin-card">
        <h3>Most Watched Episodes (Mock Data)</h3>
        <table className="admin-table" style={{marginTop: '1rem'}}>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Anime</th>
              <th>Episode</th>
              <th>Views (This Week)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>1</td><td>Attack on Titan</td><td>Episode 80</td><td>15,240</td></tr>
            <tr><td>2</td><td>Demon Slayer</td><td>Episode 45</td><td>12,400</td></tr>
            <tr><td>3</td><td>One Piece</td><td>Episode 1071</td><td>11,950</td></tr>
            <tr><td>4</td><td>Jujutsu Kaisen</td><td>Episode 40</td><td>9,800</td></tr>
            <tr><td>5</td><td>Naruto</td><td>Episode 133</td><td>8,200</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
