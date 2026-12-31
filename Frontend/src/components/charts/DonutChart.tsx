import type { ChartData, ChartOptions } from "chart.js";
import { Doughnut } from "react-chartjs-2";

type DoughnutChartProps = {
  data: ChartData<"doughnut">;
  options?: ChartOptions<"doughnut">;
  className?: string;
  ariaLabel?: string;
};
const DoughnutChart = ({ data, options, className, ariaLabel }: DoughnutChartProps) => {
  return (
    <div className={className}>
      <Doughnut aria-label={ariaLabel} data={data} options={
        {
          responsive: true,
          maintainAspectRatio: false,
          ...options        }} />
    </div>
  );
};
export default DoughnutChart;
