'use client';

import React, { useMemo, useState, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
  RowData
} from '@tanstack/react-table';
import { Todo } from '@/services/api';

declare module '@tanstack/react-table' {
  interface TableMeta<TData extends RowData> {
    updateData: (rowIndex: number, columnId: string, value: unknown) => void;
  }
}

const EditableCell = ({ getValue, row: { index }, column: { id }, table }: any) => {
  const initialValue = getValue();
  const [value, setValue] = useState(initialValue);

  const onBlur = () => {
    table.options.meta?.updateData(index, id, value);
  };

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  if (id === 'status') {
    return (
      <select value={value as string} onChange={e => setValue(e.target.value)} onBlur={onBlur} className="p-1 border text-sm text-black">
        {['Ready to start', 'In Progress', 'Waiting for review', 'Pending Deploy', 'Done', 'Stuck'].map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    );
  }
  if (id === 'priority') {
    return (
      <select value={value as string} onChange={e => setValue(e.target.value)} onBlur={onBlur} className="p-1 border text-sm text-black">
        {['Critical', 'High', 'Medium', 'Low', 'Best Effort'].map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    );
  }
  if (id === 'type') {
    return (
      <select value={(value as string) || ''} onChange={e => setValue(e.target.value)} onBlur={onBlur} className="p-1 border text-sm text-black">
        {['Feature Enhancements', 'Bug', 'Other'].map(s => <option key={s} value={s}>{s}</option>)}
      </select>
    );
  }
  if (id === 'due_date') {
    return (
      <input type="date" value={value ? (value as string).split('T')[0] : ''} onChange={e => setValue(e.target.value)} onBlur={onBlur} className="p-1 border w-32 text-sm text-black" />
    );
  }

  return (
    <input
      value={(value as string) || ''}
      onChange={e => setValue(e.target.value)}
      onBlur={onBlur}
      className="p-1 border w-full text-sm text-black"
    />
  );
};

export const Table = ({ data, onUpdate }: { data: Todo[], onUpdate: (id: number, field: string, val: any) => void }) => {
  
  const columns = useMemo<ColumnDef<Todo>[]>(() => [
    { accessorKey: 'title', header: 'Task', cell: EditableCell },
    { accessorKey: 'assignee', header: 'Developer', cell: EditableCell },
    { accessorKey: 'status', header: 'Status', cell: EditableCell },
    { accessorKey: 'priority', header: 'Priority', cell: EditableCell },
    { accessorKey: 'type', header: 'Type', cell: EditableCell },
    { accessorKey: 'due_date', header: 'Date', cell: EditableCell },
    { accessorKey: 'estimated_sp', header: 'Estimated SP', cell: EditableCell },
    { accessorKey: 'actual_sp', header: 'Actual SP', cell: EditableCell },
  ], []);

  const [sorting, setSorting] = React.useState([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting as any,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    meta: {
      updateData: (rowIndex, columnId, value) => {
        const row = data[rowIndex];
        if (row && row[columnId as keyof Todo] !== value) {
            onUpdate(row.id, columnId, value);
        }
      },
    },
  });

  // Footer Summaries computations
  const total = data.length;
  const statusSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach(d => { counts[d.status] = (counts[d.status] || 0) + 1; });
    return counts;
  }, [data]);
  
  const prioritySummary = useMemo(() => {
    const counts: Record<string, number> = {};
    data.forEach(d => { counts[d.priority] = (counts[d.priority] || 0) + 1; });
    return counts;
  }, [data]);

  return (
    <div className="overflow-x-auto text-black">
      <table className="min-w-full bg-white border">
        <thead>
          {table.getHeaderGroups().map(hg => (
            <tr key={hg.id} className="bg-gray-100 border-b">
              {hg.headers.map(header => (
                <th key={header.id} className="p-3 text-left font-semibold text-gray-700 cursor-pointer text-sm" onClick={header.column.getToggleSortingHandler()}>
                  {flexRender(header.column.columnDef.header, header.getContext())}
                  {{ asc: ' 🔼', desc: ' 🔽' }[header.column.getIsSorted() as string] ?? null}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map(row => (
            <tr key={row.id} className="border-b hover:bg-gray-50">
              {row.getVisibleCells().map(cell => (
                <td key={cell.id} className="p-2 text-sm">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Footer Summary */}
      <div className="mt-4 p-4 bg-gray-50 border rounded-lg flex flex-wrap gap-8 text-black">
        <div>
            <h4 className="font-bold mb-2 text-sm uppercase text-gray-500">Status Breakdown</h4>
            <div className="flex gap-2">
                {Object.entries(statusSummary).map(([status, count]) => (
                    <div key={status} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {status}: {((count / total) * 100).toFixed(0)}%
                    </div>
                ))}
            </div>
        </div>
        <div>
            <h4 className="font-bold mb-2 text-sm uppercase text-gray-500">Priority Breakdown</h4>
            <div className="flex gap-2">
                {Object.entries(prioritySummary).map(([pri, count]) => (
                    <div key={pri} className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                        {pri}: {((count / total) * 100).toFixed(0)}%
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};
