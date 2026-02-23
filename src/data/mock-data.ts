export interface PainPoint {
  id: string;
  severity: "Critical" | "Medium" | "Low";
  timestamp: string;
  title: string;
}

export const severityStyles = { //allows me to dynamically change the color of my severity tagging depending on its value. used in my main page
  Critical: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  Medium:
    "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  Low: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
};

export const PAIN_POINTS: PainPoint[] = [
  {
    id: "1",
    severity: "Critical",
    timestamp: "2 hrs ago",
    title: "Docker container crashes on rebuild",
  },
  {
    id: "2",
    severity: "Medium",
    timestamp: "Yesterday",
    title: "API documentation is outdated for v2 endpoints",
  },
];
