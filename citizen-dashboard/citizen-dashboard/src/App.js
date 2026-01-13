import React, { useState } from "react";
import ObservationForm from "./components/ObservationForm";
import RewardsView from "./components/RewardsView";
import "./App.css";

function App() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleObservationAdded = () => {
    // Trigger refresh of rewards view if needed
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <h1 className="app-title">
            Citizen Water Quality Dashboard
          </h1>
          <p className="app-subtitle">
            Monitor and report water quality observations in your community
          </p>
        </div>
      </header>

      <main className="app-main">
        <div className="dashboard-container">
          <div className="dashboard-grid">
            <div className="dashboard-section">
              <ObservationForm onObservationAdded={handleObservationAdded} />
            </div>
            <div className="dashboard-section">
              <RewardsView key={refreshKey} />
            </div>
          </div>
        </div>
      </main>

      <footer className="app-footer">
        <p>
          Citizen Science Water Quality Monitoring System &copy; {new Date().getFullYear()}
        </p>
        <p className="footer-links">
          <span>Backend Services:</span>
          <a href="http://localhost:8081/api/observations" target="_blank" rel="noopener noreferrer">
            Crowdsourced Data MS (8081)
          </a>
          <span>|</span>
          <a href="http://localhost:8082/api/rewards" target="_blank" rel="noopener noreferrer">
            Rewards MS (8082)
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;
