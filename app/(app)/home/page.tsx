"use client";

import { theme } from "@/app/theme/theme";
import TabComponent from "@/components/comp-436";

export default function HomePage() {
  return (
    <div>
      <h2
        className="text-lg font-semibold"
        style={{ color: theme.text.primary }}
      >
        My Home
      </h2>
      <p style={{ color: theme.text.secondary }}>
        Tasks, assignments, and progress will appear here.
      </p>
      {/* <TabComponent /> */}
    </div>
  );
}
