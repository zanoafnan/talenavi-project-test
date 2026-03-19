<?php

namespace App\Exports;

use App\Models\Todo;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TodosExport
{
    protected $request;

    public function __construct(Request $request)
    {
        $this->request = $request;
    }

    public function download(): StreamedResponse
    {
        $req = $this->request;
        $query = Todo::query();

        if ($req->filled('title')) {
            $query->where('title', 'like', '%' . $req->title . '%');
        }
        if ($req->filled('assignee')) {
            $query->whereIn('assignee', explode(',', $req->assignee));
        }
        if ($req->filled('status')) {
            $query->whereIn('status', explode(',', $req->status));
        }
        if ($req->filled('priority')) {
            $query->whereIn('priority', explode(',', $req->priority));
        }
        if ($req->filled('due_date_start') && $req->filled('due_date_end')) {
            $query->whereBetween('due_date', [$req->due_date_start, $req->due_date_end]);
        }
        if ($req->filled('time_tracked_min') && $req->filled('time_tracked_max')) {
            $query->whereBetween('time_tracked', [(int)$req->time_tracked_min, (int)$req->time_tracked_max]);
        }

        $todos = $query->get(['title', 'assignee', 'due_date', 'time_tracked', 'status', 'priority']);

        $response = new StreamedResponse(function () use ($todos) {
            $handle = fopen('php://output', 'w');

            // BOM for Excel UTF-8 compatibility
            fputs($handle, "\xEF\xBB\xBF");

            // Header row
            fputcsv($handle, ['Title', 'Assignee', 'Due Date', 'Time Tracked', 'Status', 'Priority']);

            // Data rows
            foreach ($todos as $todo) {
                fputcsv($handle, [
                    $todo->title,
                    $todo->assignee ?? '',
                    $todo->due_date ?? '',
                    $todo->time_tracked ?? 0,
                    $todo->status,
                    $todo->priority,
                ]);
            }

            // Summary row
            fputcsv($handle, [
                'TOTAL',
                '',
                '',
                $todos->sum('time_tracked'),
                'Total Todos: ' . $todos->count(),
                '',
            ]);

            fclose($handle);
        });

        $filename = 'todos_' . now()->format('Y-m-d') . '.csv';
        $response->headers->set('Content-Type', 'text/csv; charset=UTF-8');
        $response->headers->set('Content-Disposition', 'attachment; filename="' . $filename . '"');

        return $response;
    }
}
