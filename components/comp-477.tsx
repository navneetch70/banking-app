"use client";

import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { useMemo } from "react";

import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/TablePopup";
import { useParams, useRouter } from "next/navigation";
import { theme } from "@/app/theme/theme";
import { useWorkspace } from "@/app/context/WorkspaceContext";
import type { WorkspaceRow } from "@/app/context/WorkspaceContext";


/** 🔹 Row type MUST match context */
// type Item = {
//   id: string;
//   name: string;
//   mobile?: string;
//   location?: string;
//   status: "Active" | "Inactive" | "Pending";
//   balance: number;
//   assignees: {
//     _id: string;
//     first_name: string;
//     last_name: string;
//     email: string;
//   }[];
// };

const STATUS_OPTIONS: WorkspaceRow["status"][] = ["Active", "Pending", "Inactive"];

export default function TableComponent() {
  const { locationId, source } = useParams<{
    locationId: string;
    source: string;
  }>();
  
  const router = useRouter();

  /** ✅ Correct hook usage */
  const { rows: data, loading } = useWorkspace();
  // console.log("🟢 TABLE DATA (from context):", data);

  const columns: ColumnDef<WorkspaceRow>[] = useMemo(
    () => [
      /* ─────────────────── SELECT ─────────────────── */
      {
        id: "select",
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && "indeterminate")
            }
            onCheckedChange={(v) =>
              table.toggleAllPageRowsSelected(!!v)
            }
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={(v) => row.toggleSelected(!!v)}
          />
        ),
      },
  
      /* ─────────────── 🆔 IDENTIFICATION ─────────────── */
      { accessorKey: "customer_name", header: "Customer" },
      { accessorKey: "customer_id", header: "Customer ID" },
      { accessorKey: "account_number", header: "Account No." },
  
      /* ─────────────── 👥 ASSIGNEES ─────────────── */
      {
        accessorKey: "assignees",
        header: "Assignees",
        cell: ({ row }) => {
          const assignees = row.original.assignees;
  
          if (!assignees?.length) {
            return (
              <span className="text-xs" style={{ color: theme.text.muted }}>
                Unassigned
              </span>
            );
          }
  
          return (
            <div className="flex items-center">
              {assignees.slice(0, 5).map((user, index) => {
                const initials =
                  user.first_name[0] + user.last_name[0];
  
                return (
                  <div
                    key={user._id}
                    title={`${user.first_name} ${user.last_name}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium"
                    style={{
                      marginLeft: index === 0 ? 0 : -8,
                      backgroundColor: theme.surface.elevated,
                      color: theme.text.primary,
                      border: `1px solid ${theme.border.default}`,
                      zIndex: 10 - index,
                    }}
                  >
                    {initials}
                  </div>
                );
              })}
              {assignees.length > 5 && (
                <span
                  className="ml-1 text-xs"
                  style={{ color: theme.text.muted }}
                >
                  +{assignees.length - 5}
                </span>
              )}
            </div>
          );
        },
      },
  
      /* ───────────── 📞 CONTACT & LOCATION ───────────── */
      { accessorKey: "mobile", header: "Mobile" },
      { accessorKey: "city", header: "City" },
      { accessorKey: "pincode", header: "Pincode" },
      { accessorKey: "landmark", header: "Landmark" },
      { accessorKey: "location_name", header: "Branch" },
  
      /* ───────────── 💰 FINANCIAL SNAPSHOT ───────────── */
      {
        accessorKey: "current_balance",
        header: "Current Balance",
        cell: ({ row }) =>
          `₹${Number(row.getValue("current_balance")).toLocaleString("en-IN")}`,
      },
      {
        accessorKey: "balance_amount",
        header: "Outstanding",
        cell: ({ row }) =>
          `₹${Number(row.getValue("balance_amount")).toLocaleString("en-IN")}`,
      },
      { accessorKey: "loan_bucket", header: "Loan Bucket" },
      { accessorKey: "bucket_label", header: "Bucket" },
      { accessorKey: "days_missed", header: "Days Missed" },
      { accessorKey: "pdd_date", header: "PDD Date" },
  
      /* ───────────── 📊 COLLECTION CONTEXT ───────────── */
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.getValue("status") as WorkspaceRow["status"];
          return (
            <Badge className="px-2 py-0.5 text-xs">
              {status}
            </Badge>
          );
        },
      },
      { accessorKey: "payment_type", header: "Payment Type" },
      { accessorKey: "age", header: "Age / DPD" },
      {
        accessorKey: "rb_overdue_90",
        header: "RB > 90",
        cell: ({ row }) =>
          row.getValue("rb_overdue_90") ? "Yes" : "-",
      },
    ],
    []
  );
  
  

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (loading) {
    return (
      <div className="p-6 text-sm" style={{ color: theme.text.muted }}>
        Loading table data…
      </div>
    );
  }

  return (
    <div
    className="relative w-full"
    style={{
      overflowX: "auto",
      overflowY: "hidden",
      maxWidth: "100%",
    }}
  >
    <div style={{ minWidth: 1800 }}>
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => (
                <TableHead
                  key={header.id}
                  style={{ whiteSpace: "nowrap" }}
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
  
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                onClick={() =>
                  router.push(
                    `/workspace/${locationId}/${source}/row/${row.id}`,
                    { scroll: false }
                  )
                }
                style={{ cursor: "pointer" }}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    style={{ whiteSpace: "nowrap" }}
                  >
                    {flexRender(
                      cell.column.columnDef.cell,
                      cell.getContext()
                    )}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                No results
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  </div>
  
  
  );
}
