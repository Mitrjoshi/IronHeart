import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useWeeklyStats } from "@/hooks/store/useWeeklyStats";
import { capitalize, formatVolume } from "@/utils";
import { EmptyState } from "@/components/Interface";

const axes = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "var(--color-muted)", fontSize: 11 },
};
const tooltip = {
  backgroundColor: "var(--color-inset)",
  border: "1px solid var(--color-line)",
  borderRadius: 8,
  color: "var(--color-ink)",
};

export type ChartPoint = { date: string; value: number; secondary?: number };

export function TrendChart({
  data,
  primary,
  secondary,
  target,
  unit = "",
  separateScale = false,
}: {
  data: ChartPoint[];
  primary: string;
  secondary?: string;
  target?: number;
  unit?: string;
  separateScale?: boolean;
}) {
  return (
    <>
      <ResponsiveContainer
        width="100%"
        height={235}
        minWidth={0}
        initialDimension={{ width: 320, height: 235 }}
      >
        <LineChart
          data={data}
          margin={{ top: 12, right: 8, bottom: 4, left: 0 }}
          aria-label={`${primary}${secondary ? ` and ${secondary}` : ""} trend`}
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--color-line)"
            strokeDasharray="4 4"
          />
          <XAxis dataKey="date" tickMargin={8} {...axes} />
          <YAxis
            yAxisId="main"
            width={42}
            domain={["auto", "auto"]}
            tickMargin={4}
            {...axes}
          />
          {separateScale && (
            <YAxis
              yAxisId="secondary"
              orientation="right"
              width={42}
              {...axes}
            />
          )}
          <Tooltip
            contentStyle={tooltip}
            labelStyle={{ color: "var(--color-ink)" }}
            cursor={false}
          />
          {(secondary || target != null) && (
            <Legend wrapperStyle={{ fontSize: 12 }} />
          )}
          {target != null && (
            <ReferenceLine
              yAxisId="main"
              y={target}
              ifOverflow="extendDomain"
              stroke="var(--color-muted)"
              strokeDasharray="5 4"
              label={{
                value: "Target",
                position: "insideTopRight",
                fill: "var(--color-muted)",
                fontSize: 11,
              }}
            />
          )}
          <Line
            yAxisId="main"
            type="monotone"
            dataKey="value"
            name={primary}
            unit={unit ? ` ${unit}` : undefined}
            stroke="var(--color-primary)"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            isAnimationActive={false}
          />
          {secondary && (
            <Line
              yAxisId={separateScale ? "secondary" : "main"}
              type="monotone"
              dataKey="secondary"
              name={secondary}
              stroke="var(--color-highlight)"
              strokeWidth={2}
              strokeDasharray="5 4"
              dot={false}
              isAnimationActive={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
      <details className="mt-1">
        <summary className="text-highlight inline-flex min-h-11 items-center text-sm font-semibold">
          View chart data
        </summary>
        <div className="max-h-64 overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th scope="col">Date</th>
                <th scope="col">{primary}</th>
                {secondary && <th scope="col">{secondary}</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((point, index) => (
                <tr key={index} className="border-line border-t">
                  <th scope="row" className="py-2 font-normal">
                    {point.date}
                  </th>
                  <td>
                    {point.value.toLocaleString()} {unit}
                  </td>
                  {secondary && <td>{point.secondary?.toLocaleString()}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </>
  );
}

export function WeeklyTrainingChart() {
  const data = useWeeklyStats().map((point) => ({
    ...point,
    label: capitalize(point.day).slice(0, 3),
  }));
  if (!data.some(({ totalReps, totalWeight }) => totalReps || totalWeight)) {
    return (
      <EmptyState title="No reps or volume logged this week">
        Finished sessions with reps will appear here.
      </EmptyState>
    );
  }
  return (
    <>
      <ResponsiveContainer
        width="100%"
        height={245}
        minWidth={0}
        initialDimension={{ width: 320, height: 245 }}
      >
        <BarChart
          data={data}
          aria-label="Reps and lifting volume by day this week"
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--color-line)"
            strokeDasharray="4 4"
          />
          <XAxis dataKey="label" tickMargin={8} {...axes} />
          <YAxis yAxisId="reps" width={34} {...axes} />
          <YAxis yAxisId="volume" orientation="right" width={42} {...axes} />
          <Tooltip
            contentStyle={tooltip}
            labelStyle={{ color: "var(--color-ink)" }}
            labelFormatter={(label, points) => {
              const name = points[0]?.payload?.scheduleName;
              return name ? `${label} · ${name}` : label;
            }}
            cursor={{ fill: "var(--color-elevated)" }}
          />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar
            yAxisId="reps"
            dataKey="totalReps"
            name="Reps"
            fill="var(--color-primary)"
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
          <Bar
            yAxisId="volume"
            dataKey="totalWeight"
            name="Volume (kg)"
            fill="var(--color-highlight)"
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
      <details className="mt-1">
        <summary className="text-highlight inline-flex min-h-11 items-center text-sm font-semibold">
          View weekly data
        </summary>
        <ul className="list-rows">
          {data.map(({ day, totalReps, totalWeight, scheduleName }) => (
            <li key={day} className="row px-0 text-sm">
              <span className="capitalize">
                {day}
                {scheduleName ? ` · ${scheduleName}` : ""}
              </span>
              <span className="text-muted text-right">
                {totalReps} reps · {formatVolume(totalWeight)}
              </span>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
