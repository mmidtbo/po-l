import { Bar, BarChart, CartesianGrid, LabelList, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  jumlah: {
    label: "Jumlah",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig;

export type VisitTypeDatum = {
  name: string;
  jumlah: number;
};

export function VisitTypeChart({ data }: { data: VisitTypeDatum[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Metode Kunjungan</CardTitle>
        <CardDescription>
          Perbandingan datang langsung dan kunjungan rumah
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col pb-0">
        <ChartContainer
          config={chartConfig}
          className="max-h-[280px] min-h-[200px] w-full flex-1"
        >
          <BarChart
            accessibilityLayer
            data={data}
            margin={{ top: 24, right: 12, left: -12 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Bar dataKey="jumlah" fill="var(--color-jumlah)" radius={6}>
              <LabelList
                position="top"
                offset={8}
                className="fill-foreground"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-1 text-sm">
        <div className="leading-none font-medium">
          Cara pelayanan yang digunakan
        </div>
        <div className="leading-none text-muted-foreground">
          Membantu memantau jangkauan petugas ke rumah warga
        </div>
      </CardFooter>
    </Card>
  );
}
