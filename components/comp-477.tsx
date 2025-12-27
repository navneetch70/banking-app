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
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <span style={{ color: theme.text.primary }}>
            {row.getValue("name")}
          </span>
        ),
      },
      {
        accessorKey: "assignees",
        header: "Assignees",
        cell: ({ row }) => {
          const assignees = row.original.assignees;
  
          if (!assignees?.length) {
            return (
              <span style={{ color: theme.text.muted }} className="text-xs">
                Unassigned
              </span>
            );
          }
  
          return (
            <div className="flex items-center">
              {assignees.slice(0, 5).map((user, index) => {
                const initials =
                  user.first_name.charAt(0) + user.last_name.charAt(0);
  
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
                <div
                  className="ml-1 text-xs"
                  style={{ color: theme.text.muted }}
                >
                  +{assignees.length - 5}
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "mobile",
        header: "Mobile",
        cell: ({ row }) => (
          <span style={{ color: theme.text.secondary }}>
            {row.getValue("mobile")}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => {
          const status = row.getValue("status") as WorkspaceRow["status"];
  
          return (
            <Popover>
              <PopoverTrigger asChild>
                <Badge className="cursor-pointer px-2 py-0.5 text-xs">
                  {status}
                </Badge>
              </PopoverTrigger>
              <PopoverContent
                side="top"
                className="max-w-[220px]"
                style={{
                  backgroundColor: theme.surface.modal,
                  border: `1px solid ${theme.border.default}`,
                }}
              >
                <div className="flex flex-col gap-1">
                  {STATUS_OPTIONS.map((s) => (
                    <div
                      key={s}
                      className="rounded px-2 py-1 text-xs"
                      style={{
                        background:
                          s === status
                            ? theme.surface.elevated
                            : "transparent",
                      }}
                    >
                      {s}
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>
          );
        },
      },
      {
        accessorKey: "balance",
        header: () => <div className="text-right">Balance</div>,
        cell: ({ row }) => (
          <div className="text-right" style={{ color: theme.text.secondary }}>
            ₹{Number(row.getValue("balance")).toLocaleString("en-IN")}
          </div>
        ),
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
    <div className="w-full">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id}>
              {group.headers.map((header) => (
                <TableHead key={header.id}>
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
                  <TableCell key={cell.id}>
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

        {/* <TableFooter>
          <TableRow>
            <TableCell colSpan={4}>Total</TableCell>
            <TableCell className="text-right">
              ₹
              {data
                .reduce((sum, row) => sum + row.balance, 0)
                .toLocaleString("en-IN")}
            </TableCell>
          </TableRow>
        </TableFooter> */}
      </Table>
    </div>
  );
}
