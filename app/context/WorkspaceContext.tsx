"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { getTasks } from "@/app/api/workspace.api";

/** 🔹 Table-ready row shape */
export type WorkspaceRow = {
  id: string;
  name: string;
  mobile?: string;
  location?: string;
  status: "Active" | "Inactive" | "Pending";
  balance: number;
  assignees: {
    _id: string;
    first_name: string;
    last_name: string;
    email: string;
  }[];
};

type WorkspaceContextType = {
  rows: WorkspaceRow[];
  loading: boolean;
};

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

export function WorkspaceProvider({
    children,
    locationId,
    source,
    month,
  }: {
    children: ReactNode;
    locationId?: string;
    source?: string;
    month?: string;
  }) {
  const [rows, setRows] = useState<WorkspaceRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!locationId || !source || !month) return;

    setLoading(true);

    getTasks(locationId, source, month)
      .then((res) => {
        console.log("🟣 RAW API DATA:", res.data);
        /** 🔹 Map API → table format */
        const mapped: WorkspaceRow[] = res.data.map((t: any) => ({
          id: t._id,
          name: t.customer_name,
          mobile: t.mobile?.toString(),
          location: t.city,
          status: t.status === "UNPAID" ? "Pending" : "Active",
          balance: t.balance_amount ?? 0,
          assignees: t.assignees ?? [],
        }));

        setRows(mapped);
      })
      .finally(() => setLoading(false));
  }, [locationId, source, month]);

  return (
    <WorkspaceContext.Provider value={{ rows, loading }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

/** 🔹 Hook */
export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return ctx;
}
