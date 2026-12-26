import React from "react";
import { useCurrentFrame } from "remotion";
import { Map3D, PL, uAt } from "./Map3D";
export const MapTest: React.FC = () => {
  const f = useCurrentFrame();
  const [x, , z] = PL("MOAB, UT");
  const views: number[][] = [[0, 5.2, 3.2, 0, 0, -0.2], [x + 0.6, 1.1, z + 1.5, x, 0, z], [-1, 2.4, 2.6, -1.1, 0, -0.4]];
  const v = views[f % 3];
  return <Map3D t={10} cams={[[0, ...v] as never]} route={[[0, uAt("MOAB, UT")]]} van={[[0, uAt("MOAB, UT") - 0.02]]} hi={["Utah", "Wyoming"]} hiA={1}
    pins={[{ name: "BLUE POINT, NY", a: 0, sub: "JULY 2, 2021" }, { name: "MOAB, UT", a: 0, sub: "AUGUST 12" }, { name: "SPREAD CREEK, WY", a: 0 }]} />;
};
