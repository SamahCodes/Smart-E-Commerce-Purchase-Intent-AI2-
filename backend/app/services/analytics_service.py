from pathlib import Path

import pandas as pd


class AnalyticsService:
    def __init__(self, dataset_path: Path):
        self.dataset_path = dataset_path
        self.df = pd.read_csv(dataset_path)

    def overview(self):
        revenue = self.df["Revenue"].fillna(False).astype(bool)
        return {
            "total_sessions": int(len(self.df)),
            "purchase_sessions": int(revenue.sum()),
            "no_purchase_sessions": int((~revenue).sum()),
            "purchase_rate": float(revenue.mean()),
            "average_page_values": float(self.df["PageValues"].mean()),
            "average_product_related": float(self.df["ProductRelated"].mean()),
            "visitor_types": self._counts("VisitorType"),
        }

    def revenue_distribution(self):
        counts = self.df["Revenue"].fillna(False).astype(bool).value_counts()
        return [
            {"name": "No Purchase", "value": int(counts.get(False, 0))},
            {"name": "Purchase", "value": int(counts.get(True, 0))},
        ]

    def visitor_insights(self):
        grouped = self.df.groupby("VisitorType")["Revenue"].agg(["count", "mean"])
        return [
            {
                "visitor_type": str(index),
                "sessions": int(row["count"]),
                "purchase_rate": float(row["mean"]),
            }
            for index, row in grouped.iterrows()
        ]

    def month_insights(self):
        grouped = self.df.groupby("Month")["Revenue"].agg(["count", "mean"])
        return [
            {"month": str(index), "sessions": int(row["count"]), "purchase_rate": float(row["mean"])}
            for index, row in grouped.iterrows()
        ]

    def _counts(self, column):
        return [{"name": str(key), "value": int(value)} for key, value in self.df[column].value_counts().items()]
