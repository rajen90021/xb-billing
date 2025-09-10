import { Box, Typography } from '@mui/material';
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

// New sample data for Pie Chart
const pieData = [
  { name: 'Website', value: 400 },
  { name: 'Mobile App', value: 300 },
  { name: 'Social Media', value: 200 },
  { name: 'Email', value: 100 },
  { name: 'Ads', value: 500 },
];

// New sample data for Line Chart
const lineData = [
  { month: 'January', users: 4000, newUsers: 2400 },
  { month: 'February', users: 3000, newUsers: 1398 },
  { month: 'March', users: 2000, newUsers: 9800 },
  { month: 'April', users: 2780, newUsers: 3908 },
  { month: 'May', users: 1890, newUsers: 4800 },
  { month: 'June', users: 2390, newUsers: 3800 },
  { month: 'July', users: 3490, newUsers: 4300 },
];

function Dashboard() {
  return (
    <>
    <div style={{ padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
      <h2 style={{ textAlign: 'center', color: '#343a40' }}>Dashboard Analytics</h2>
      
      {/* Pie Chart */}
      <h3 style={{ textAlign: 'center', color: '#495057' }}>User Sources</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} fill="#8884d8" label>
            {pieData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={['#ff6384', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff'][index % 5]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
      
      {/* Line Chart */}
      <h3 style={{ textAlign: 'center', color: '#495057' }}>User Growth Over Time</h3>
      <ResponsiveContainer width="100%" height={170}>
        <LineChart data={lineData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="users" stroke="#8884d8" activeDot={{ r: 8 }} />
          <Line type="monotone" dataKey="newUsers" stroke="#82ca9d" />
        </LineChart>
      </ResponsiveContainer>
    </div>
 
      <Box sx={{ marginTop: 1, textAlign: 'center', width: '100%' }}>
      <Typography variant="body2" color="text.secondary">
        Copyright@ xetabots.com 2024
      </Typography>
    </Box>
    </>
  );
}

export default Dashboard;
