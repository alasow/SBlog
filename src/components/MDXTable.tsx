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
    <div className={`overflow-x-auto ${className || ""}`}>
      <table className="min-w-full border border-gray-300 rounded-md text-left">
        <thead className="bg-gray-100">
          <tr>
            <th className="px-4 py-2 border-b">Sr.No.</th>
            <th className="px-4 py-2 border-b">Operator & Description</th>
            <th className="px-4 py-2 border-b">Meaning</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.srNo} className="hover:bg-gray-50">
              <td className="px-4 py-2 border-b">{row.srNo}</td>
              <td className="px-4 py-2 border-b font-mono">{row.operator}</td>
              <td className="px-4 py-2 border-b">{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
