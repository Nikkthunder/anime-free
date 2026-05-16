import React from 'react';
import { useData } from '../../context/DataContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const { users, animeList, episodes } = useData();

  const totalUsers = users.length;
  const premiumUsers = users.filter(u => u.plan === 'Premium').length;
  const newUsersToday = users.filter(u => {
    const today = new Date().toDateString();
    return new Date(u.joinDate).toDateString() === today;
  }).length;

  const totalAnime = animeList.length;
  const totalEpisodes = episodes.length;

  // Mock revenue
  const revenue = premiumUsers * 99;

  // Mock chart data
  const visitorData = [
    { name: 'Mon', visitors: 400 },
    { name: 'Tue', visitors: 300 },
    { name: 'Wed', visitors: 550 },
    { name: 'Thu', visitors: 450 },
    { name: 'Fri', visitors: 700 },
    { name: 'Sat', visitors: 1100 },
    { name: 'Sun', visitors: 1300 },
  ];

  const planData = [
    { name: 'Free', value: totalUsers - premiumUsers },
    { name: 'Premium', value: premiumUsers },
  ];
  const COLORS = ['#e63946', '#FFD700'];

  return (
    <div>
      <div className="admin-stats-grid">
        <div className="stat-card">
          <div className="stat-card-title">Total Users</div>
          <div className="stat-card-value">{totalUsers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Total Anime</div>
          <div className="stat-card-value">{totalAnime}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Total Episodes</div>
          <div className="stat-card-value">{totalEpisodes}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">New Users Today</div>
          <div className="stat-card-value" style={{color: '#10b981'}}>{newUsersToday}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-title">Est. Revenue (Monthly)</div>
          <div className="stat-card-value" style={{color: '#FFD700'}}>₹{revenue}</div>
        </div>
      </div>

      <div className="admin-form-grid" style={{marginBottom: '2rem'}}>
        <div className="admin-card">
          <h3 style={{marginBottom: '1rem'}}>Weekly Visitors</h3>
          <div style={{height: 300}}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={visitorData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                <XAxis dataKey="name" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip contentStyle={{backgroundColor: '#16161c', border: '1px solid #333'}} />
                <Line type="monotone" dataKey="visitors" stroke="#e63946" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="admin-card">
          <h3 style={{marginBottom: '1rem'}}>User Plans</h3>
          <div style={{height: 300}}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={planData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {planData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{backgroundColor: '#16161c', border: '1px solid #333'}} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
