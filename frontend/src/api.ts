import axios from "axios";
import type { Overview, PredictionResult, SessionFeatures } from "./types";

const api = axios.create({ baseURL: "/api" });

export async function getOverview(): Promise<Overview> {
  const { data } = await api.get("/analytics/overview");
  return data;
}

export async function getRevenueDistribution(): Promise<{ name: string; value: number }[]> {
  const { data } = await api.get("/analytics/revenue-distribution");
  return data;
}

export async function getVisitorInsights(): Promise<{ visitor_type: string; sessions: number; purchase_rate: number }[]> {
  const { data } = await api.get("/analytics/visitor-insights");
  return data;
}

export async function predictSession(session: SessionFeatures): Promise<PredictionResult> {
  const { data } = await api.post("/predict", session);
  return data;
}

export async function getPerformance(): Promise<{
  model_name: string;
  threshold: number;
  test_samples: number;
  metrics: Record<string, number>;
}> {
  const { data } = await api.get("/model/performance");
  return data;
}
