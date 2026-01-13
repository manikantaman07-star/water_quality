import React, { useState, useEffect } from "react";
import { getRewards, getObservationsByCitizen } from "../services/api";
import "./RewardsView.css";

export default function RewardsView() {
  const [citizenId, setCitizenId] = useState("");
  const [reward, setReward] = useState(null);
  const [observations, setObservations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [observationsError, setObservationsError] = useState("");

  const fetchReward = async () => {
    if (!citizenId.trim()) {
      setError("Please enter a Citizen ID");
      return;
    }

    setIsLoading(true);
    setError("");
    setObservationsError("");
    setReward(null);
    setObservations([]);

    try {
      // Fetch rewards (primary request)
      const rewardData = await getRewards(citizenId.trim());
      setReward(rewardData);

      // Fetch observations for this citizen (secondary request - non-blocking)
      // If this fails, we still show rewards but don't show observations
      try {
        const observationsData = await getObservationsByCitizen(citizenId.trim());
        setObservations(observationsData || []);
        setObservationsError(""); // Clear any previous error
      } catch (obsErr) {
        console.warn("Could not fetch observations (rewards still displayed):", obsErr);
        // Set observations to empty array and store error separately
        setObservations([]);
        
        // Only show warning if Crowdsourced Data MS is not running
        if (obsErr.code === 'ERR_NETWORK' || obsErr.message === 'Network Error') {
          setObservationsError("Note: Observation history unavailable. Crowdsourced Data MS may not be running on port 8081.");
        } else if (obsErr.response && obsErr.response.status === 404) {
          // No observations found - this is not an error, just empty data
          setObservationsError("");
        } else {
          // Other errors - show as warning, not blocking error
          setObservationsError("Note: Could not load observation history, but rewards are displayed correctly.");
        }
      }
    } catch (err) {
      console.error("Error fetching reward data:", err);
      
      // Only set main error if rewards fetch fails
      if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        setError("Cannot connect to backend. Please ensure Rewards MS is running on port 8082.");
      } else if (err.response) {
        // Server responded with error status
        const status = err.response.status;
        const data = err.response.data;
        
        if (status === 404) {
          setError("Citizen ID not found. Please submit an observation first.");
        } else if (status === 500) {
          setError("Server error. Please check backend logs. Make sure Rewards MS is running on port 8082.");
        } else {
          setError(`Error ${status}: ${data.error || data.message || "Unknown error"}`);
        }
      } else if (err.request) {
        // Request was made but no response received
        setError("No response from server. Please check if Rewards MS is running on port 8082.");
      } else {
        setError(`Error: ${err.message || "Failed to fetch reward data. Please check your connection."}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      fetchReward();
    }
  };

  const getBadgeColor = (badge) => {
    switch (badge) {
      case "Gold":
        return "#ffd700";
      case "Silver":
        return "#c0c0c0";
      case "Bronze":
        return "#cd7f32";
      default:
        return "#95a5a6";
    }
  };

  return (
    <div className="rewards-view-container">
      <h2>View Rewards & Status</h2>
      
      <div className="search-section">
        <div className="search-input-group">
          <input
            type="text"
            value={citizenId}
            onChange={(e) => setCitizenId(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter Citizen ID (e.g., C200)"
            className="search-input"
          />
          <button onClick={fetchReward} className="search-button" disabled={isLoading}>
            {isLoading ? "Loading..." : "Get Rewards"}
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      
      {observationsError && !error && (
        <div className="warning-message">{observationsError}</div>
      )}

      {reward && (
        <div className="rewards-display">
          <div className="reward-card">
            <div className="reward-header">
              <h3>Citizen ID: {reward.citizenId}</h3>
              <div
                className="badge-display"
                style={{ backgroundColor: getBadgeColor(reward.badge) }}
              >
                <span className="badge-text">{reward.badge}</span>
              </div>
            </div>
            
            <div className="points-display">
              <div className="points-label">Total Points</div>
              <div className="points-value">{reward.points}</div>
            </div>

            <div className="points-breakdown">
              <div className="breakdown-item">
                <span>Valid Observations:</span>
                <span className="breakdown-value">{observations.filter(obs => obs.valid).length}</span>
              </div>
              <div className="breakdown-item">
                <span>Complete Submissions:</span>
                <span className="breakdown-value">
                  {observations.filter(obs => {
                    return obs.valid && 
                           obs.postcode && 
                           obs.temperature != null && 
                           obs.ph != null && 
                           obs.alkalinity != null && 
                           obs.turbidity != null && 
                           obs.observations && 
                           obs.observations.length > 0;
                  }).length}
                </span>
              </div>
              <div className="breakdown-item">
                <span>Total Observations:</span>
                <span className="breakdown-value">{observations.length}</span>
              </div>
            </div>
          </div>

          {observations.length > 0 && (
            <div className="observations-list">
              <h4>Recent Observations</h4>
              <div className="observations-grid">
                {observations.slice(0, 5).map((obs) => (
                  <div key={obs.id} className="observation-item">
                    <div className="observation-header">
                      <span className="observation-id">#{obs.id}</span>
                      <span className={`observation-status ${obs.valid ? "valid" : "invalid"}`}>
                        {obs.valid ? "Valid" : "Invalid"}
                      </span>
                    </div>
                    <div className="observation-details">
                      <div><strong>Postcode:</strong> {obs.postcode}</div>
                      <div><strong>Submitted:</strong> {new Date(obs.submittedAt).toLocaleDateString()}</div>
                      {obs.temperature != null && <div>Temp: {obs.temperature}°C</div>}
                      {obs.ph != null && <div>pH: {obs.ph}</div>}
                      {obs.observations && obs.observations.length > 0 && (
                        <div className="observation-notes">
                          {obs.observations.slice(0, 2).join(", ")}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!reward && !error && !isLoading && (
        <div className="empty-state">
          <p>Enter a Citizen ID to view rewards and observation history</p>
        </div>
      )}
    </div>
  );
}

