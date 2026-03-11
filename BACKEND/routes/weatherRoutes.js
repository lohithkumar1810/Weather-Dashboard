const express = require('express');
const router = express.Router();
const {
    getCurrentWeather,
    getWeatherHistory,
    getWeatherForecast,
    saveWeatherData,
} = require('../controllers/weatherController');

router.get('/current/:city', getCurrentWeather);
router.get('/history/:city', getWeatherHistory);
router.get('/forecast/:city', getWeatherForecast);
router.post('/save', saveWeatherData);

module.exports = router;
