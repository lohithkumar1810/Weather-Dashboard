const axios = require('axios');
const Weather = require('../models/weatherModel');

const BASE_URL = 'http://api.weatherapi.com/v1';

const formatCity = (city) => city.toLowerCase().trim();

const getCurrentWeather = async (req, res) => {
    try {
        const API_KEY = process.env.WEATHER_API_KEY; // Move inside function
        const city = req.params.city;

        if (!API_KEY || API_KEY === 'your_weather_api_key') {
            let hash = 0;
            for (let i = 0; i < city.length; i++) { hash = city.charCodeAt(i) + ((hash << 5) - hash); }
            const seed = Math.abs(hash);
            const temp = 5 + (seed % 30);
            const humidity = 40 + (seed % 40);
            const wind = 10 + (seed % 20);
            const conds = ['Sunny', 'Cloudy', 'Rain', 'Partly cloudy'];
            const cond = conds[seed % conds.length];

            const mockData = {
                location: { name: city.charAt(0).toUpperCase() + city.slice(1).toLowerCase(), country: 'Mock Country' },
                current: { temp_c: temp, humidity: humidity, wind_kph: wind, condition: { text: cond, icon: '//cdn.weatherapi.com/weather/64x64/day/116.png' } }
            };
            return res.json(mockData);
        }
        const response = await axios.get(`${BASE_URL}/current.json`, {
            params: { key: API_KEY, q: city }
        });
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching current weather:', error.response?.data || error.message);
        if (error.response?.status === 400) {
            return res.status(400).json({ message: 'Invalid city name. Please check the spelling and try again.' });
        }
        res.status(500).json({ message: 'Failed to fetch current weather', error: error.message });
    }
};

const getWeatherHistory = async (req, res) => {
    try {
        const API_KEY = process.env.WEATHER_API_KEY; // Move inside function
        const city = formatCity(req.params.city);
        // In strict mode, mongoose won't connect if URI is bad, but handle array anyway
        let history = [];
        try {
            history = await Weather.find({ city, type: 'history' }).sort({ date: -1 }).limit(10);
        } catch (e) {
            console.warn("DB not fully connected or query failed for history");
        }

        if (history.length === 0) {
            const dbHistoryData = [];
            const today = new Date();

            // If no API KEY, generate mock history data
            if (!API_KEY || API_KEY === 'your_weather_api_key') {
                for (let i = 1; i <= 10; i++) {
                    const d = new Date(today);
                    d.setDate(d.getDate() - i);
                    dbHistoryData.push({
                        city,
                        date: d,
                        temperature: 20 + Math.floor(Math.random() * 10),
                        humidity: 50 + Math.floor(Math.random() * 30),
                        windSpeed: 10 + Math.floor(Math.random() * 20),
                        condition: 'Sunny',
                        type: 'history'
                    });
                }
                try {
                    await Weather.insertMany(dbHistoryData);
                } catch (e) { }
                return res.json(dbHistoryData);
            }

            for (let i = 1; i <= 7; i++) {
                const d = new Date(today);
                d.setDate(d.getDate() - i);
                const dtStr = d.toISOString().split('T')[0];
                try {
                    const resp = await axios.get(`${BASE_URL}/history.json`, {
                        params: { key: API_KEY, q: city, dt: dtStr }
                    });
                    if (resp.data.forecast && resp.data.forecast.forecastday[0]) {
                        const dayData = resp.data.forecast.forecastday[0].day;
                        dbHistoryData.push({
                            city,
                            date: d,
                            temperature: dayData.avgtemp_c,
                            humidity: dayData.avghumidity,
                            windSpeed: dayData.maxwind_kph,
                            condition: dayData.condition.text,
                            type: 'history'
                        });
                    }
                } catch (err) { }
            }
            if (dbHistoryData.length > 0) {
                try {
                    await Weather.insertMany(dbHistoryData);
                    history = await Weather.find({ city, type: 'history' }).sort({ date: -1 }).limit(10);
                } catch (e) {
                    history = dbHistoryData;
                }
            }
        }
        res.json(history);
    } catch (error) {
        console.error('Error fetching weather history:', error.response?.data || error.message);
        if (error.response?.status === 400) {
            return res.status(400).json({ message: 'Invalid city name. Please check the spelling and try again.' });
        }
        res.status(500).json({ message: 'Failed to fetch weather history', error: error.message });
    }
};

const getWeatherForecast = async (req, res) => {
    try {
        const API_KEY = process.env.WEATHER_API_KEY; // Move inside function
        const city = formatCity(req.params.city);

        if (!API_KEY || API_KEY === 'your_weather_api_key') {
            const mockData = [];
            const today = new Date();
            for (let i = 1; i <= 10; i++) {
                const d = new Date(today);
                d.setDate(d.getDate() + i);
                mockData.push({
                    date: d.toISOString().split('T')[0],
                    temperature: 20 + Math.floor(Math.random() * 10),
                    humidity: 50 + Math.floor(Math.random() * 30),
                    windSpeed: 10 + Math.floor(Math.random() * 20),
                    condition: 'Partly cloudy',
                    type: 'forecast'
                });
            }
            return res.json(mockData);
        }

        const response = await axios.get(`${BASE_URL}/forecast.json`, {
            params: { key: API_KEY, q: city, days: 10 }
        });

        const forecastDays = response.data.forecast.forecastday;
        const formattedForecast = forecastDays.map(f => ({
            date: f.date,
            temperature: f.day.avgtemp_c,
            humidity: f.day.avghumidity,
            windSpeed: f.day.maxwind_kph,
            condition: f.day.condition.text,
            type: 'forecast'
        }));
        res.json(formattedForecast);
    } catch (error) {
        console.error('Error fetching forecast:', error.response?.data || error.message);
        if (error.response?.status === 400) {
            return res.status(400).json({ message: 'Invalid city name. Please check the spelling and try again.' });
        }
        res.status(500).json({ message: 'Failed to fetch forecast', error: error.message });
    }
};

const saveWeatherData = async (req, res) => {
    try {
        const { city, date, temperature, humidity, windSpeed, condition, type } = req.body;

        let clientIp = req.ip || req.connection.remoteAddress || 'Unknown';
        if (clientIp === '::1') clientIp = '127.0.0.1'; // clean up loopback IP

        const weather = await Weather.create({
            city: formatCity(city), date, temperature, humidity, windSpeed, condition, type, user_ip: clientIp
        });
        res.status(201).json(weather);
    } catch (error) {
        res.status(400).json({ message: 'Failed to save weather data', error: error.message });
    }
};

module.exports = {
    getCurrentWeather, getWeatherHistory, getWeatherForecast, saveWeatherData,
};
