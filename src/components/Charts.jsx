import { Doughnut, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
} from 'chart.js';
import { formatINR } from '../utils/currency';

// Register Chart.js components
ChartJS.register(
    ArcElement,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    Title
);

const Charts = ({ expenses }) => {
    // Calculate category totals
    const categoryTotals = expenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
        return acc;
    }, {});

    const categoryColors = {
        Food: '#f97316',
        Transport: '#3b82f6',
        Entertainment: '#8b5cf6',
        Shopping: '#ec4899',
        Utilities: '#10b981',
        Other: '#64748b'
    };

    const donutData = {
        labels: Object.keys(categoryTotals),
        datasets: [
            {
                data: Object.values(categoryTotals),
                backgroundColor: Object.keys(categoryTotals).map(cat => categoryColors[cat] || '#64748b'),
                borderColor: '#0a1628',
                borderWidth: 3,
                hoverBorderWidth: 0,
                hoverOffset: 8,
            },
        ],
    };

    const donutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    color: '#94a3b8',
                    font: {
                        family: 'Inter',
                        size: 12,
                    },
                    padding: 16,
                    usePointStyle: true,
                    pointStyle: 'circle',
                },
            },
            tooltip: {
                backgroundColor: '#1e293b',
                titleColor: '#f8fafc',
                bodyColor: '#94a3b8',
                borderColor: 'rgba(148, 163, 184, 0.2)',
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8,
                callbacks: {
                    label: function (context) {
                        return formatINR(context.parsed);
                    }
                }
            },
        },
    };

    // Monthly spending data (in INR)
    const monthlyData = {
        labels: ['Sep', 'Oct', 'Nov', 'Dec', 'Jan'],
        datasets: [
            {
                label: 'Monthly Spending',
                data: [194220, 156870, 178450, 239870, expenses.reduce((sum, e) => sum + e.amount, 0)],
                backgroundColor: 'rgba(59, 130, 246, 0.8)',
                hoverBackgroundColor: 'rgba(59, 130, 246, 1)',
                borderRadius: 8,
                borderSkipped: false,
            },
        ],
    };

    const barOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                backgroundColor: '#1e293b',
                titleColor: '#f8fafc',
                bodyColor: '#94a3b8',
                borderColor: 'rgba(148, 163, 184, 0.2)',
                borderWidth: 1,
                padding: 12,
                cornerRadius: 8,
                callbacks: {
                    label: function (context) {
                        return formatINR(context.parsed.y);
                    }
                }
            },
        },
        scales: {
            x: {
                grid: {
                    display: false,
                },
                ticks: {
                    color: '#64748b',
                    font: {
                        family: 'Inter',
                    }
                },
            },
            y: {
                grid: {
                    color: 'rgba(148, 163, 184, 0.1)',
                },
                ticks: {
                    color: '#64748b',
                    font: {
                        family: 'Inter',
                    },
                    callback: function (value) {
                        return formatINR(value, false);
                    }
                },
            },
        },
    };

    return (
        <>
            {/* Donut Chart Card */}
            <div className="card animate-fade-in" style={{ animationDelay: '200ms' }}>
                <h3 style={{
                    fontSize: 'var(--text-lg)',
                    fontWeight: 600,
                    marginBottom: 'var(--space-6)'
                }}>
                    Spending by Category
                </h3>
                <div style={{ height: '280px', position: 'relative' }}>
                    <Doughnut data={donutData} options={donutOptions} />
                    <div style={{
                        position: 'absolute',
                        top: '50%',
                        left: '35%',
                        transform: 'translate(-50%, -50%)',
                        textAlign: 'center'
                    }}>
                        <p style={{
                            fontSize: 'var(--text-xs)',
                            color: 'var(--color-text-muted)',
                            marginBottom: 'var(--space-1)'
                        }}>
                            Total
                        </p>
                        <p style={{
                            fontSize: 'var(--text-xl)',
                            fontWeight: 700,
                            color: 'var(--color-text-primary)'
                        }}>
                            {formatINR(expenses.reduce((sum, e) => sum + e.amount, 0))}
                        </p>
                    </div>
                </div>
            </div>

            {/* Bar Chart Card */}
            <div className="card animate-fade-in" style={{ animationDelay: '300ms' }}>
                <h3 style={{
                    fontSize: 'var(--text-lg)',
                    fontWeight: 600,
                    marginBottom: 'var(--space-6)'
                }}>
                    Monthly Trend
                </h3>
                <div style={{ height: '280px' }}>
                    <Bar data={monthlyData} options={barOptions} />
                </div>
            </div>
        </>
    );
};

export default Charts;
