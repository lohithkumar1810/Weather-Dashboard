import { useState, useEffect } from 'react';
import axios from 'axios';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import Forecast from './components/Forecast';
import History from './components/History';
import WeatherChart from './components/Chart';

function App() {
  const [theme, setTheme] = useState('dark-gradient');
  const [city, setCity] = useState('London');
  const [currentWeather, setCurrentWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_BASE = 'http://localhost:5000/weather';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    fetchWeatherData(city);
  }, [city]);

  const fetchWeatherData = async (searchCity) => {
    setLoading(true);
    setError(null);
    try {
      const [currentRes, forecastRes, historyRes] = await Promise.all([
        axios.get(`${API_BASE}/current/${searchCity}`),
        axios.get(`${API_BASE}/forecast/${searchCity}`),
        axios.get(`${API_BASE}/history/${searchCity}`)
      ]);
      setCurrentWeather(currentRes.data);
      setForecast(forecastRes.data);
      setHistory(historyRes.data);

      if (currentRes.data && currentRes.data.current) {
        try {
          axios.post(`${API_BASE}/save`, {
            city: searchCity,
            date: new Date().toISOString(),
            temperature: currentRes.data.current.temp_c,
            humidity: currentRes.data.current.humidity,
            windSpeed: currentRes.data.current.wind_kph,
            condition: currentRes.data.current.condition.text,
            type: 'current'
          });
        } catch (e) { }
      }

    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch weather data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <h2>🌤️ Weather Dashboard</h2>
        <div className="theme-selector">
          <button className="theme-btn" onClick={() => setTheme('light')}>Light</button>
          <button className="theme-btn" onClick={() => setTheme('dark-solid')}>Dark Solid</button>
          <button className="theme-btn" onClick={() => setTheme('dark-gradient')}>Dark Gradient</button>
        </div>
      </header>

      <SearchBar onSearch={setCity} />

      {loading && <p className="text-center mt-4">Loading weather data...</p>}
      {error && <p className="text-center mt-4" style={{ color: '#ff4b4b' }}>{error}</p>}

      {!loading && !error && currentWeather && (
        <>
          <div className="grid-cols-2 mt-4">
            <WeatherCard data={currentWeather} />
            <WeatherChart forecast={forecast} history={history} />
          </div>

          <div className="mt-4">
            <h3 className="mb-4">10-Day Forecast</h3>
            <Forecast data={forecast} />
          </div>

          <div className="mt-4">
            <h3 className="mb-4">Last 10 Days History</h3>
            <History data={history} />
          </div>
        </>
      )}
    </div>
  );
}

export default App;
