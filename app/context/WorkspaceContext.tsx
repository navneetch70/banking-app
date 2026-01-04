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
  /** 🆔 Identification */
  id: string;
  customer_name: string;
  customer_id: string;
  account_number: string;

  /** 📞 Contact & Location */
  mobile?: string;
  city?: string;
  pincode?: string;
  landmark?: string;
  location_name?: string; // branch / area

  /** 💰 Financial Snapshot */
  current_balance: number;
  balance_amount: number;
  loan_bucket?: number;
  bucket_label?: string;
  days_missed?: string;
  pdd_date?: string | null;

  /** 📊 Collection Context */
  status: string;
  payment_type?: string;
  age?: string;
  rb_overdue_90?: number;

  /** 👥 Assignees (already done) */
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
        
          // 🆔 Identification
          customer_name: t.customer_name,
          customer_id: t.customer_id,
          account_number: t.account_number,
        
          // 📞 Contact & Location
          mobile: String(t.mobile ?? ""),
          city: t.city,
          pincode: t.pincode,
          landmark: t.landmark,
          location_name: t.location?.name,
        
          // 💰 Financial Snapshot
          current_balance: t.current_balance ?? 0,
          balance_amount: t.balance_amount ?? 0,
          loan_bucket: t.loan_bucket,
          bucket_label: t.bucket_label,
          days_missed: t.days_missed,
          pdd_date: t.pdd_date,
        
          // 📊 Collection Context
          status: t.status,
          payment_type: t.payment_type,
          age: t.age,
          rb_overdue_90: t.rb_overdue_90,
        
          // 👥 Assignees
          assignees: Array.isArray(t.assignees) ? t.assignees : [],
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
