import { useNavigate } from "react-router";

import Add from "../assets/images/add.svg?react";
import careerPlanning from "../assets/images/CareerPlanning.png";
import Medal from "../assets/images/medal.svg?react";
import Resume from "../assets/images/resume.svg?react";
import SuccessApp from "../assets/images/successApp.svg?react";
import Header from "../components/layout/Header";
import ErrorState from "../components/shared/ErrorState";
import LoadingState from "../components/shared/LoadingState";
import StatCard from "../components/shared/StatCard";
import Button from "../components/ui/Button";
import { useAuthContext } from "../context/AuthContext";
import RecentActivity from "../features/activity/components/RecentActivity";
import RecentApplications from "../features/applications/components/RecentApplications";
import DailyInsight from "../features/dashboard/components/DailyInsights";
import DashboardResourceLinks from "../features/dashboard/components/DashboardResourceLinks";
import {
  applicationCount,
  interviewRate,
  responseRate,
  offerRate
} from "../utils/getStats";
import { useApplications } from "../utils/useApplications";
import { useBreakpoint } from "../utils/useBreakpoint";

const stats = [
  {
    statFunction: applicationCount,
    statName: "Total Applications",
    icon: Resume,
    primaryCard: true,
    className: "bg-primary-container flex-1"
  },

  {
    statFunction: interviewRate,
    statName: "Interviews",
    icon: SuccessApp,
    suffix: "%"
  },

  {
    statFunction: offerRate,
    statName: "Offers",
    icon: Medal,
    suffix: "%"
  },
  {
    statFunction: responseRate,
    statName: "Response Rate",
    icon: SuccessApp,
    suffix: "%"
  }
];

const Dashboard = () => {
  const { user } = useAuthContext();
  const isTabletUp = useBreakpoint("md");
  const isMobile = !isTabletUp;
  const navigate = useNavigate();
  const { applications, isLoading, errorMessage } = useApplications(); // Pre-filter applications by status before passing to search

  if (isLoading) return <LoadingState message="Loading dashboard..." />;

  if (errorMessage) return <ErrorState message={errorMessage} />;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col bg-surface md:px-6 py-4 relative">
      {isMobile && <Header />}

      <main className="flex flex-col gap-6 pb-10 md:gap-8">
        <header className="mt-6 flex flex-col gap-3">
          <h1 className="text-page-title text-on-surface">
            Hello, <br /> {user?.name}
          </h1>

          <p className="text-body-lg text-on-surface-secondary">
            Manage your ongoing career opportunities and architectural
            transitions.
          </p>
        </header>

        <div className="w-full">
          <div className="flex flex-col gap-6 items-center md:grid md:grid-cols-[repeat(2,13.5rem)] lg:grid-cols-[repeat(2,17.5rem)] xl:grid-cols-[repeat(4,13.5rem)] md:justify-around">
            {stats.map((stat, index) => (
              <StatCard
                key={index}
                applications={applications}
                statFunction={stat.statFunction}
                statName={stat.statName}
                icon={stat.icon}
                primaryCard={stat.primaryCard}
                index={index}
                suffix={stat.suffix}
                className={`${stat.className} w-full lg:w-70 xl:w-54 h-48`}
              />
            ))}
          </div>
          <div
            className="mx-auto flex flex-col justify-center items-center aspect-square w-full max-w-95 relative rounded-full overflow-hidden bg-cover bg-center shrink-0 mt-6 gap-2 md:hidden"
            style={{
              backgroundImage: `radial-gradient(circle, rgba(37, 99, 235, 0.4) 0%, rgba(0, 0, 0, 0.5) 95%), url(${careerPlanning})`
            }}
          >
            <div className="absolute inset-0 bg-blue-500 opacity-50 mix-blend-multiply"></div>

            <h5 className="text-card-title text-white text-center z-10">
              Architect your future.
            </h5>
            <p className="text-white text-body-md xs:text-body-lg z-10 text-justify px-6 xs:px-10 mt-4">
              {" "}
              Every entry in your ledger is a step closer to the next milestone
              in your professional journey.
            </p>
            <Button
              variant="ghost"
              className="bg-white z-10 mt-4 text-primary"
              onClick={() => navigate("/applications/add")}
            >
              <Add />
              Quick Add
            </Button>
          </div>
          {isMobile && (
            <div className="mt-6">
              <DailyInsight />
            </div>
          )}
        </div>
        {isMobile && <RecentActivity />}
        {isMobile && <DashboardResourceLinks />}
        <div className="hidden md:flex md:flex-col md:gap-8 md:w-full xl:flex-row">
          <div className="w-full xl:w-1/3 xl:shrink-0">
            <RecentApplications />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-4 items-center">
            <DailyInsight />
            <RecentActivity />
            <DashboardResourceLinks />
          </div>
        </div>
      </main>
      <div className="hidden md:block">
        {isMobile && (
          <Button
            variant="primary"
            onClick={() => {
              navigate("/applications");
            }}
          >
            Add Application
          </Button>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
