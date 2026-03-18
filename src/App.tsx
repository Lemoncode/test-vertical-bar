import { WaterChart } from "./components/WaterChart";

function App() {
  return (
    <div
      style={{
        padding: "20px",
        fontFamily: "system-ui, sans-serif",
        maxWidth: 360,
        margin: "0 auto",
      }}
    >
      <h2 style={{ textAlign: "center", fontSize: "16px", color: "#333" }}>
        Embalse Guadalhorce-Guadalteba
      </h2>
      <WaterChart
        currentWater={220}
        historicalAverage={140}
        lastYearAverage={80}
      />
    </div>
  );
}

export default App;
