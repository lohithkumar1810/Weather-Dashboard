const WeatherCard = ({ data }) => {
    const { location, current } = data;
    if (!location || !current) return null;

    return (
        <div className="glass-card flex-center" style={{ flexDirection: 'column' }}>
            <h2>{location.name}, {location.country}</h2>
            <p style={{ opacity: 0.8 }}>Current Weather</p>

            <div className="flex-center mt-4" style={{ gap: '1rem' }}>
                {current.condition.icon && <img src={current.condition.icon} alt={current.condition.text} className="weather-icon" />}
                <h1 className="temp-large">{current.temp_c}°C</h1>
            </div>

            <h3 className="mt-4">{current.condition.text}</h3>

            <div className="grid-cols-2 mt-4" style={{ width: '100%', gap: '1rem', textAlign: 'center' }}>
                <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '8px' }}>
                    <p>Humidity</p>
                    <h4>{current.humidity}%</h4>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.1)', padding: '1rem', borderRadius: '8px' }}>
                    <p>Wind Speed</p>
                    <h4>{current.wind_kph} km/h</h4>
                </div>
            </div>
        </div>
    );
};

export default WeatherCard;
