import { useMemo } from "react";
import { TEquipmentsStats } from "./type";
import useEquipmentsStats from "./useEquipmentsStats";
import { getEquipmentChartData } from "./equipmentChartData";

export default function useEquipmentsAnalytics() {
  const {
    data: { data: equipmentsStats },
    error,
  } = useEquipmentsStats();

  // The list is empty until the gym has its first equipment
  const data = equipmentsStats[0];

  const stats = useMemo<TEquipmentsStats>(
    () => ({
      active: data?.active ?? 0,
      inactive: data?.inactive ?? 0,
      underMaintenance: data?.underMaintenance ?? 0,
      total: data?.total ?? 0,
    }),
    [data]
  );

  const chartData = useMemo(() => getEquipmentChartData(stats), [stats]);

  return { stats, chartData, error };
}
