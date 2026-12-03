import type { ChartData, ChartOptions } from "chart.js";

import DonutChart from "../../../components/charts/DonutChart";
import HorizontalBarChart from "../../../components/charts/HorizontalBarChart";
import Card from "../../../components/ui/Card";
import type { PipelineDistributionItem } from "../../../utils/getAnalyticsData";
import { useBreakpoint } from "../../../utils/useBreakpoint";
import { useChartTextColor } from "../../../utils/useChartTextColor";

type PipelineDistributionProps = {
  data: PipelineDistributionItem[];
  className?: string;
};

const PipelineDistribution = ({
  data,
  className
}: PipelineDistributionProps) => {
  const textColor = useChartTextColor();  
  const isTabletUp = useBreakpoint("md");

  const chartData: ChartData<"doughnut" | "bar"> = {
    labels: data.map((item) => item.label),
    datasets: [
      {
        data: data.map((item) => item.value),
        borderWidth: 0,
        backgroundColor: data.map((item) => item.color)
      }
    ]
  };

  const donutOptions: ChartOptions<"doughnut"> = {
    cutout: "70%",
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    }
  };

  const barOptions: ChartOptions<"bar"> = {
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        display: false,
        ticks: {
          color: textColor
        }
      },
      y: {
        grid: {
          display: false
        },
        ticks: {
          color: textColor
        }
      }
    }
  };

  const totalApplications = data.reduce((total, item) => total + item.value, 0);
  const pipelineSummary = data
    .map((item) => `${item.label}: ${item.value}`)
    .join(". ");

  return (
    <Card className={`min-w-0 ${className ?? ""}`}>
      <h3 className="text-card-title text-on-surface mb-4 text-center xl:text-left">
        Pipeline Distribution
      </h3>
      {totalApplications === 0 ? (
        <p className="text-label-md text-on-surface-secondary">
          No pipeline data yet.
        </p>
      ) : isTabletUp ? (
        <HorizontalBarChart
          ariaLabel={`Pipeline distribution. Application counts: ${pipelineSummary}.`}
          data={chartData as ChartData<"bar">}
          options={barOptions}
        />
      ) : (
        <div className="mx-auto flex w-full flex-col items-center">
          <div className="relative h-56 w-full min-w-0 max-w-full">
            <DonutChart
              ariaLabel={`Pipeline distribution. Application counts: ${pipelineSummary}.`}
              data={chartData as ChartData<"doughnut">}
              options={donutOptions}
              className="w-full h-56"
            />
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-card-title text-on-surface">
                {totalApplications}
              </span>
              <span className="text-label-sm uppercase text-on-surface-secondary">
                Total Apps
              </span>
            </div>
          </div>
          <ul className="mt-8 flex w-full max-w-64 flex-col gap-4">
            {data.map((item) => (
              <li
                key={item.label}
                className="flex items-center justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor: item.color}} />
                  <span className="text-body-md text-on-surface-secondary">
                    {item.label}
                  </span>
                </div>
                <span className="text-body-md font-semibold text-on-surface">
                  {item.value}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
};

export default PipelineDistribution;
