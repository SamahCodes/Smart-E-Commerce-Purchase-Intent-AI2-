export interface SessionFeatures {
  Administrative: number;
  Administrative_Duration: number;
  Informational: number;
  Informational_Duration: number;
  ProductRelated: number;
  ProductRelated_Duration: number;
  BounceRates: number;
  ExitRates: number;
  PageValues: number;
  SpecialDay: number;
  Month: string;
  OperatingSystems: number;
  Browser: number;
  Region: number;
  TrafficType: number;
  VisitorType: string;
  Weekend: boolean;
}

export interface PredictionResult {
  prediction: number;
  prediction_label: string;
  purchase_probability: number | null;
  model_name: string;
  threshold: number;
}

export interface Overview {
  total_sessions: number;
  purchase_sessions: number;
  no_purchase_sessions: number;
  purchase_rate: number;
  average_page_values: number;
  average_product_related: number;
  visitor_types: { name: string; value: number }[];
}
