import axios from "axios";

const CROWD_BASE = "http://localhost:8081/api";
const REWARD_BASE = "http://localhost:8082/api";

export const crowdApi = axios.create({ baseURL: CROWD_BASE });
export const rewardApi = axios.create({ baseURL: REWARD_BASE });

// POST observation
export async function addObservation(data) {
  try {
    const response = await crowdApi.post("/observations", data);
    return response.data;
  } catch (error) {
    console.error("Error adding observation:", error);
    throw error;
  }
}

// GET all observations
export async function getAllObservations() {
  try {
    const response = await crowdApi.get("/observations");
    return response.data;
  } catch (error) {
    console.error("Error fetching observations:", error);
    throw error;
  }
}

// GET observations by citizen ID
export async function getObservationsByCitizen(citizenId) {
  try {
    const response = await crowdApi.get(`/observations/citizen/${citizenId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching observations by citizen:", error);
    throw error;
  }
}

// GET rewards for a citizen
export async function getRewards(citizenId) {
  try {
    const response = await rewardApi.get(`/rewards/${citizenId}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching rewards:", error);
    throw error;
  }
}

