// src/components/MDXTable.tsx
import * as React from "react";

type TableRow = {
  srNo: string | number;
  operator: string;
  description: string;
};

type MDXTableProps = {
  rows: TableRow[];
  className?: string;
};

export default function MDXTable({ rows, className }: MDXTableProps) {
  return (
    <div className={`my-6 overflow-x-auto rounded-xl border border-slate-200 shadow-sm ${className || ""}`}>
      <table className="min-w-full text-left text-sm">
        <thead className="bg-slate-900 text-white">
          <tr>
            <th className="px-4 py-3 font-semibold">Sr.No.</th>
            <th className="px-4 py-3 font-semibold">Operator & Description</th>
            <th className="px-4 py-3 font-semibold">Meaning</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 bg-white">
          {rows.map((row, index) => (
            <tr key={`${row.srNo ?? "row"}-${index}`} className="hover:bg-emerald-50/50">
              <td className="px-4 py-3 font-semibold text-slate-500">{row.srNo}</td>
              <td className="px-4 py-3 font-mono font-semibold text-slate-900">{row.operator}</td>
              <td className="px-4 py-3 leading-6 text-slate-700">{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
