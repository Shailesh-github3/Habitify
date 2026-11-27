import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer,
} from 'recharts';
import './css/dashbord.css';
import Dashbox from './dashbox';
import { apiRequest } from './api/client';
import { getLocalToday } from './utils/date';

function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const today = getLocalToday();
    apiRequest(`/api/dashboard/summary?today=${today}`)
      .then((data) => setSummary(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="dashboard"><h1 className="title">Dashboard</h1><p>Loading summary...</p></div>;
  }

  if (error) {
    return <div className="dashboard"><h1 className="title">Dashboard</h1><p style={{ color: '#b10000' }}>{error}</p></div>;
  }

  return (
    <div className="dashboard">
      <h1 className="title">Dashboard</h1>
      <Dashbox summary={summary} />
      <div className="bar-chart">
        <h1>Last 7 Days Completions</h1>
        <ResponsiveContainer width="98%" height="89%">
          <BarChart data={summary?.weeklyProgress || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="completed" fill="#0F766E" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default Dashboard;
