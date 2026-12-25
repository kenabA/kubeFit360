import { useEffect, useMemo, useState } from "react";
import { TEquipmentsStats } from "./type";
import useEquipmentsStats from "./useEquipmentsStats";
import { getEquipmentChartData } from "./equipmentChartData";

export default function useEquipmentsAnalytics() {
  const [stats, setStats] = useState<TEquipmentsStats>({
    active: 0,
    inactive: 0,
    underMaintenance: 0,
    total: 0,
  });

  const {
    data: { data: equipmentsStats },
    error,
  } = useEquipmentsStats();
  useEffect(() => {
    if (equipmentsStats) {
      // The list is empty until the gym has its first equipment
      const stats = equipmentsStats[0];
      setStats({
        active: stats?.active ?? 0,
        inactive: stats?.inactive ?? 0,
        total: stats?.total ?? 0,
        underMaintenance: stats?.underMaintenance ?? 0,
      });
    }
  }, [equipmentsStats]);
  const chartData = useMemo(() => getEquipmentChartData(stats), [stats]);

  return { stats, chartData, error };
}
