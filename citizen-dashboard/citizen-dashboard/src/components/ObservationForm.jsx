import React, { useState } from "react";
import { addObservation } from "../services/api";
import "./ObservationForm.css";

export default function ObservationForm({ onObservationAdded }) {
  const [form, setForm] = useState({
    citizenId: "",
    postcode: "",
    temperature: "",
    ph: "",
    alkalinity: "",
    turbidity: "",
    observations: "",
    imagePaths: "",
  });
  const [msg, setMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    setMsg("");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMsg("");
    setError("");

    try {
      // Prepare payload - convert string values to appropriate types
      const payload = {
        citizenId: form.citizenId.trim(),
        postcode: form.postcode.trim(),
        temperature: form.temperature ? parseFloat(form.temperature) : null,
        ph: form.ph ? parseFloat(form.ph) : null,
        alkalinity: form.alkalinity ? parseFloat(form.alkalinity) : null,
        turbidity: form.turbidity ? parseFloat(form.turbidity) : null,
        observations: form.observations
          ? form.observations.split(",").map((obs) => obs.trim()).filter((obs) => obs)
          : [],
        imagePaths: form.imagePaths
          ? form.imagePaths.split(",").map((img) => img.trim()).filter((img) => img)
          : [],
      };

      const response = await addObservation(payload);
      setMsg(`Observation submitted successfully! ID: ${response.id}`);
      
      // Reset form
      setForm({
        citizenId: form.citizenId, // Keep citizenId for convenience
        postcode: "",
        temperature: "",
        ph: "",
        alkalinity: "",
        turbidity: "",
        observations: "",
        imagePaths: "",
      });

      // Notify parent component if callback provided
      if (onObservationAdded) {
        onObservationAdded(response);
      }
    } catch (err) {
      console.error("Error submitting observation:", err);
      
      // Detailed error handling with step-by-step guidance
      if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
        setError(
          "Cannot connect to backend service. " +
          "SOLUTION: Start Crowdsourced Data MS in Eclipse → Right-click 'CrowdsourcedDataMsApplication.java' → Run As → Spring Boot App. " +
          "Wait for 'Started' message, then verify at http://localhost:8081/api/observations in your browser. " +
          "Refresh this page and try again."
        );
      } else if (err.response) {
        // Server responded with error status
        const status = err.response.status;
        const data = err.response.data;
        
        if (status === 400) {
          // Validation errors - show specific field errors
          if (data.errors) {
            const errorMessages = Object.entries(data.errors)
              .map(([field, message]) => `${field}: ${message}`)
              .join(", ");
            setError(`Validation Error: ${errorMessages}`);
          } else {
            setError(`Validation Error: ${data.message || JSON.stringify(data)}`);
          }
        } else if (status === 404) {
          setError("Endpoint not found. The backend service may be running but the API endpoint is incorrect. Please check the backend URL configuration.");
        } else if (status === 500) {
          setError("Server error occurred. Please check the backend console logs for details. The service may be running but encountered an internal error.");
        } else {
          setError(`Error ${status}: ${data.message || data.error || "Unknown error"}`);
        }
      } else if (err.request) {
        // Request was made but no response received
        setError(
          "No response from server. " +
          "The backend service (Crowdsourced Data MS) is not running or not accessible on port 8081. " +
          "Please start the service in Eclipse: Right-click 'CrowdsourcedDataMsApplication.java' → Run As → Spring Boot App"
        );
      } else {
        setError(`Error: ${err.message || "Failed to submit observation. Please check your connection and ensure the backend service is running."}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="observation-form-container">
      <h2>Submit Water Quality Observation</h2>
      <div className="form-info">
        <p className="info-text">
          <strong>Note:</strong> Make sure Crowdsourced Data MS is running on port 8081 before submitting.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="observation-form">
        <div className="form-group">
          <label htmlFor="citizenId">
            Citizen ID <span className="required">*</span>
          </label>
          <input
            id="citizenId"
            name="citizenId"
            type="text"
            value={form.citizenId}
            onChange={handleChange}
            placeholder="e.g., C200"
            required
            className="form-input"
          />
        </div>

        <div className="form-group">
          <label htmlFor="postcode">
            Postcode <span className="required">*</span>
          </label>
          <input
            id="postcode"
            name="postcode"
            type="text"
            value={form.postcode}
            onChange={handleChange}
            placeholder="e.g., NE1 7ST"
            required
            className="form-input"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="temperature">Temperature (°C)</label>
            <input
              id="temperature"
              name="temperature"
              type="number"
              step="0.1"
              value={form.temperature}
              onChange={handleChange}
              placeholder="e.g., 26.3"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="ph">pH</label>
            <input
              id="ph"
              name="ph"
              type="number"
              step="0.1"
              value={form.ph}
              onChange={handleChange}
              placeholder="e.g., 7.2"
              className="form-input"
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="alkalinity">Alkalinity</label>
            <input
              id="alkalinity"
              name="alkalinity"
              type="number"
              step="0.1"
              value={form.alkalinity}
              onChange={handleChange}
              placeholder="e.g., 8.5"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="turbidity">Turbidity</label>
            <input
              id="turbidity"
              name="turbidity"
              type="number"
              step="0.1"
              value={form.turbidity}
              onChange={handleChange}
              placeholder="e.g., 2.1"
              className="form-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="observations">Observations (comma-separated)</label>
          <textarea
            id="observations"
            name="observations"
            value={form.observations}
            onChange={handleChange}
            placeholder="e.g., Clear water, Good quality"
            rows="3"
            className="form-textarea"
          />
        </div>

        <div className="form-group">
          <label htmlFor="imagePaths">Image Paths (comma-separated URLs)</label>
          <input
            id="imagePaths"
            name="imagePaths"
            type="text"
            value={form.imagePaths}
            onChange={handleChange}
            placeholder="e.g., image1.jpg, image2.jpg"
            className="form-input"
          />
        </div>

        <button type="submit" className="submit-button" disabled={isLoading}>
          {isLoading ? "Submitting..." : "Submit Observation"}
        </button>
      </form>

      {msg && <div className="success-message">{msg}</div>}
      {error && <div className="error-message">{error}</div>}
    </div>
  );
}

