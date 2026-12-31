import type { ChartData, ChartOptions } from "chart.js";
import { Bar } from "react-chartjs-2";

type VerticalBarChartProps = {
  data: ChartData<"bar">;
  options?: ChartOptions<"bar">;
  className?: string;
  ariaLabel?: string;
};

const VerticalBarChart = ({
  data,
  options,
  className,
  ariaLabel
}: VerticalBarChartProps) => {
  return (
    <div className={className}>
      <Bar aria-label={ariaLabel} data={data} options={{
        responsive: true,
        maintainAspectRatio: false,
        ...options      }} />
    </div>
  );
};

export default VerticalBarChart;
