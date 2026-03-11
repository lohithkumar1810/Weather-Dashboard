import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
);

const WeatherChart = ({ forecast, history }) => {
    const historyData = [...history].sort((a, b) => new Date(a.date) - new Date(b.date));
    const forecastData = [...forecast].sort((a, b) => new Date(a.date) - new Date(b.date));

    const allData = [...historyData, ...forecastData];

    if (allData.length === 0) return <div className="glass-card flex-center"><p>No chart data available</p></div>;

    const labels = allData.map(d => {
        const date = new Date(d.date);
        return `${date.getDate()}/${date.getMonth() + 1}`;
    });

    const data = {
        labels,
        datasets: [
            {
                label: 'Temperature (°C)',
                data: allData.map(d => d.temperature),
                borderColor: '#00d2ff',
                backgroundColor: '#00d2ff',
                tension: 0.4,
                fill: false,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: { labels: { color: 'var(--text-color)' } }
        },
        scales: {
            x: { ticks: { color: 'var(--text-color)' }, grid: { color: 'rgba(255,255,255,0.1)' } },
            y: { ticks: { color: 'var(--text-color)' }, grid: { color: 'rgba(255,255,255,0.1)' } }
        }
    };

    return (
        <div className="glass-card" style={{ height: '350px' }}>
            <Line data={data} options={options} />
        </div>
    );
};

export default WeatherChart;
