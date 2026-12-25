import { useMemo } from "react";
import useMembersStats from "./useMembersStats";
import { getMemberChartData } from "./membersChartData";
import { getMembershipChartData } from "./membershipChartData";

export type TMembersStats = {
  active: number;
  inactive: number;
  total: number;
};

export type TMembershipStats = {
  basic: number;
  enterprise: number;
  total: number;
};

export type TStats = TMembersStats & TMembershipStats;

export default function useMembersAnalytics() {
  const {
    data: { data: memberStats },
    error,
  } = useMembersStats();

  // The list is empty until the gym has its first member
  const data = memberStats[0];

  const stats = useMemo<TMembersStats>(
    () => ({
      active: data?.active ?? 0,
      inactive: data?.inactive ?? 0,
      total: data?.total ?? 0,
    }),
    [data]
  );

  const membershipRatio = useMemo<TMembershipStats>(
    () => ({
      basic: data?.basic ?? 0,
      enterprise: data?.enterprise ?? 0,
      total: data?.total ?? 0,
    }),
    [data]
  );

  const chartData = useMemo(() => getMemberChartData(stats), [stats]);

  const membershipChartData = useMemo(
    () => getMembershipChartData(membershipRatio),
    [membershipRatio]
  );

  return { membershipRatio, membershipChartData, stats, chartData, error };
}
