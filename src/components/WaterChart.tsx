import { useEffect, useRef } from "react";
import * as d3 from "d3";

interface WaterChartProps {
  currentWater: number;
  historicalAverage: number;
  lastYearAverage: number;
}

const COLORS = {
  currentWater: "#26d6ed",
  historicalAverage: "#422ad5",
  lastYearAverage: "#00d193",
};

const CHART_CONFIG = {
  width: 120,
  height: 280,
  margin: { top: 15, right: 15, bottom: 15, left: 15 },
  barWidth: 60,
};

export const WaterChart: React.FC<WaterChartProps> = ({
  currentWater,
  historicalAverage,
  lastYearAverage,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return;

    const { width, height, margin, barWidth } = CHART_CONFIG;
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const maxValue = Math.max(currentWater, historicalAverage, lastYearAverage);

    // Scale: 0 is at the bottom, max at the top
    const yScale = d3
      .scaleLinear()
      .domain([0, maxValue])
      .range([innerHeight, 0]);

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const g = svg
      .attr("viewBox", `0 0 ${width} ${height}`)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const barX = (innerWidth - barWidth) / 2;

    // Background bar (capacity)
    g.append("rect")
      .attr("x", barX)
      .attr("y", 0)
      .attr("width", barWidth)
      .attr("height", innerHeight)
      .attr("rx", 6)
      .attr("fill", "#e8e8e8");

    // Current water bar (fills from bottom)
    const waterHeight = innerHeight - yScale(currentWater);
    g.append("rect")
      .attr("x", barX)
      .attr("y", yScale(currentWater))
      .attr("width", barWidth)
      .attr("height", waterHeight)
      .attr("rx", 6)
      .attr("fill", COLORS.currentWater)
      .attr("opacity", 0.85);

    // Current water label on bar
    const label = `${currentWater} hm³`;
    const labelFitsInside = waterHeight > 30;

    g.append("text")
      .attr("x", innerWidth / 2)
      .attr("y", labelFitsInside ? yScale(currentWater) + 20 : yScale(currentWater) - 8)
      .attr("text-anchor", "middle")
      .attr("fill", labelFitsInside ? "#fff" : "#333")
      .attr("font-size", "12px")
      .attr("font-weight", "bold")
      .text(label);

    // Helper to draw a horizontal marker line
    const drawMarkerLine = (
      value: number,
      color: string,
      dashArray: string
    ) => {
      const y = yScale(value);
      const xStart = barX - 10;
      const xEnd = barX + barWidth + 10;

      g.append("line")
        .attr("x1", xStart)
        .attr("x2", xEnd)
        .attr("y1", y)
        .attr("y2", y)
        .attr("stroke", color)
        .attr("stroke-width", 2.5)
        .attr("stroke-dasharray", dashArray);
    };

    // Historical average line
    drawMarkerLine(historicalAverage, COLORS.historicalAverage, "6,3");

    // Last year average line
    drawMarkerLine(lastYearAverage, COLORS.lastYearAverage, "2,3");
  }, [currentWater, historicalAverage, lastYearAverage]);

  return (
    <div style={{ maxWidth: CHART_CONFIG.width + 40, margin: "0 auto" }}>
      <svg
        ref={svgRef}
        style={{ width: "100%", height: "auto" }}
      />
      {/* Legend below the chart */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "6px",
          fontSize: "13px",
          marginTop: "8px",
        }}
      >
        <LegendItem
          color={COLORS.currentWater}
          type="solid"
          label={`Agua embalsada: ${currentWater} hm³`}
        />
        <LegendItem
          color={COLORS.historicalAverage}
          type="dashed"
          label={`Media histórica: ${historicalAverage} hm³`}
        />
        <LegendItem
          color={COLORS.lastYearAverage}
          type="dotted"
          label={`Media año anterior: ${lastYearAverage} hm³`}
        />
      </div>
    </div>
  );
};

const LegendItem: React.FC<{
  color: string;
  type: "solid" | "dashed" | "dotted";
  label: string;
}> = ({ color, type, label }) => (
  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
    {type === "solid" ? (
      <span
        style={{
          width: 20,
          height: 12,
          borderRadius: 3,
          backgroundColor: color,
          display: "inline-block",
          flexShrink: 0,
        }}
      />
    ) : (
      <svg width="20" height="12" style={{ flexShrink: 0 }}>
        <line
          x1="0"
          y1="6"
          x2="20"
          y2="6"
          stroke={color}
          strokeWidth="2.5"
          strokeDasharray={type === "dashed" ? "6,3" : "2,3"}
        />
      </svg>
    )}
    <span style={{ color: "#333" }}>{label}</span>
  </div>
);
