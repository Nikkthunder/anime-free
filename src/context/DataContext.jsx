import React, { createContext, useContext, useState, useEffect } from 'react';
import { defaultAnimeList, defaultSettings, defaultAds } from '../data/initialData';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
  // State initialization from localStorage or defaults
  const [animeList, setAnimeList] = useState(() => {
    const saved = localStorage.getItem('animex_anime');
    return saved ? JSON.parse(saved) : defaultAnimeList;
  });

  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('animex_users');
    return saved ? JSON.parse(saved) : [];
  });

  const [episodes, setEpisodes] = useState(() => {
    const saved = localStorage.getItem('animex_episodes');
    return saved ? JSON.parse(saved) : [];
  });

  const [comments, setComments] = useState(() => {
    const saved = localStorage.getItem('animex_comments');
    return saved ? JSON.parse(saved) : [];
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('animex_settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });

  const [ads, setAds] = useState(() => {
    const saved = localStorage.getItem('animex_ads');
    return saved ? JSON.parse(saved) : defaultAds;
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('animex_currentUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [adminUser, setAdminUser] = useState(() => {
    const saved = localStorage.getItem('animex_admin');
    return saved ? JSON.parse(saved) : { username: 'admin', password: 'animex@2025', isLoggedIn: false };
  });

  // Sync to localStorage
  useEffect(() => { localStorage.setItem('animex_anime', JSON.stringify(animeList)); }, [animeList]);
  useEffect(() => { localStorage.setItem('animex_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('animex_episodes', JSON.stringify(episodes)); }, [episodes]);
  useEffect(() => { localStorage.setItem('animex_comments', JSON.stringify(comments)); }, [comments]);
  useEffect(() => { localStorage.setItem('animex_settings', JSON.stringify(settings)); }, [settings]);
  useEffect(() => { localStorage.setItem('animex_ads', JSON.stringify(ads)); }, [ads]);
  useEffect(() => { localStorage.setItem('animex_currentUser', JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem('animex_admin', JSON.stringify(adminUser)); }, [adminUser]);

  // Sync currentUser with users array (e.g. when admin upgrades or bans a user)
  useEffect(() => {
    if (currentUser) {
      const liveUser = users.find(u => u.id === currentUser.id);
      if (liveUser) {
        if (liveUser.status === 'Banned') {
          setCurrentUser(null);
        } else if (liveUser.plan !== currentUser.plan || liveUser.status !== currentUser.status) {
          setCurrentUser(liveUser);
        }
      } else {
        setCurrentUser(null);
      }
    }
  }, [users]);

  const value = {
    animeList, setAnimeList,
    users, setUsers,
    episodes, setEpisodes,
    comments, setComments,
    settings, setSettings,
    ads, setAds,
    currentUser, setCurrentUser,
    adminUser, setAdminUser
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
