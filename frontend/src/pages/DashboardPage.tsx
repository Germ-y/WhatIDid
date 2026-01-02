import React, { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Paper, CircularProgress } from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { apiClient } from '../services/api';

// Matches the DiaryResponse schema from the backend
interface DiaryEntry {
  id: number;
  date: string; // YYYY-MM-DD
  title: string | null;
  content: string;
  tags: string | null;
  mood_emoji: string | null;
  sentiment: string | null;
  positivity_score: number | null;
}

const DashboardPage: React.FC = () => {
  const [diaries, setDiaries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDiaries = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get<DiaryEntry[]>('/diaries/');
        setDiaries(response.data);
      } catch (error) {
        console.error("Failed to fetch diaries:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDiaries();
  }, []);

  const chartData = useMemo(() => {
    return diaries
      .filter(d => d.positivity_score !== null)
      .map(d => ({
        date: d.date,
        score: d.positivity_score,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }, [diaries]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Sentiment Dashboard
      </Typography>
      <Paper elevation={3} sx={{ p: 2, height: 400 }}>
        <Typography variant="h6" gutterBottom>
          Positivity Score Over Time
        </Typography>
        <ResponsiveContainer width="100%" height="90%">
          <LineChart
            data={chartData}
            margin={{
              top: 5,
              right: 30,
              left: 20,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis domain={[0, 1]} />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="score"
              name="Positivity Score"
              stroke="#8884d8"
              activeDot={{ r: 8 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Paper>
    </Box>
  );
};

export default DashboardPage;
