import { Label, Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import NoData from "../no-data/NoData";

export default function Component({
  count,
  stats = "status",
  config,
  entity,
  nameKey,
}: {
  count: number | undefined;
  stats: any;
  config: any;
  nameKey: string;
  entity: string;
}) {
  if (!count) {
    return (
      <NoData
        className="py-12"
        title={`No ${entity} Data`}
        description={`No ${entity.toLowerCase()} data available at the moment.`}
      />
    );
  }

  return (
    <ChartContainer
      config={config}
      className="mx-auto aspect-square max-h-[250px]"
    >
      <PieChart>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent hideLabel />}
        />
        <Pie
          data={stats}
          dataKey="count"
          nameKey="status"
          innerRadius={55}
          strokeWidth={5}
        >
          <Label
            content={({ viewBox }) => {
              if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                return (
                  <text
                    x={viewBox.cx}
                    y={viewBox.cy}
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    <tspan
                      x={viewBox.cx}
                      y={viewBox.cy}
                      className="fill-foreground text-3xl font-bold"
                    >
                      {count?.toLocaleString()}
                    </tspan>
                    <tspan
                      x={viewBox.cx}
                      y={(viewBox.cy || 0) + 24}
                      className="fill-muted-foreground"
                    >
                      {entity}
                    </tspan>
                  </text>
                );
              }
            }}
          />
        </Pie>
        <ChartLegend
          content={<ChartLegendContent nameKey={nameKey} />}
          className="whitespace-nowrap"
        />
      </PieChart>
    </ChartContainer>
  );
}
