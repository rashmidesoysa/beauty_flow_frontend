import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export const PINK = "#b54a67";
export const PURPLE = "#7b4f76";

ChartJS.defaults.font.family = "Jost, ui-sans-serif, system-ui, sans-serif";
ChartJS.defaults.color = "#7e736e";

export const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: { y: { beginAtZero: true, grid: { color: "#f1ebe8" } }, x: { grid: { display: false } } },
};
