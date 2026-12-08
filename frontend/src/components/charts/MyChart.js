import React from "react";
import { BarChart } from "@tremor/react";

export default function MyChart({ data = {} }) {
  const rows = [
    { emotion: "Happy", Faces: data.happy || 0 },
    { emotion: "Neutral", Faces: data.neutral || 0 },
    { emotion: "Sad", Faces: data.sad || 0 },
    { emotion: "Cry", Faces: data.cry || 0 },
  ];

  return (
    <>
      <BarChart
        data={rows}
        index="emotion"
        categories={["Faces"]}
        colors={["blue"]}
        yAxisWidth={40}
        showLegend={false}
        className="hidden h-72 sm:block"
      />
      <BarChart
        data={rows}
        index="emotion"
        categories={["Faces"]}
        colors={["blue"]}
        showYAxis={false}
        showLegend={false}
        className="h-56 sm:hidden"
      />
    </>
  );
}
