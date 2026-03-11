const Forecast = ({ data }) => {
    if (!data || data.length === 0) return <p>No forecast data available.</p>;

    return (
        <div className="grid-cols-5">
            {data.map((day, idx) => (
                <div key={idx} className="glass-card text-center" style={{ padding: '1rem' }}>
                    <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>
                        {new Date(day.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                    </p>
                    <h3 className="mt-4">{day.temperature}°C</h3>
                    <p className="mt-4" style={{ fontSize: '0.8rem' }}>{day.condition}</p>
                </div>
            ))}
        </div>
    );
};

export default Forecast;
