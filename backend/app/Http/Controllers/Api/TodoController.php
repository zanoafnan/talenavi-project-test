<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Todo;
use Illuminate\Http\Request;
use App\Exports\TodosExport;

class TodoController extends Controller
{
    public function index(Request $request)
    {
        $query = Todo::query();

        if ($request->filled('title')) {
            $query->where('title', 'like', '%' . $request->title . '%');
        }
        if ($request->filled('assignee')) {
            $query->where('assignee', 'like', '%' . $request->assignee . '%');
        }
        if ($request->filled('status')) {
            $query->whereIn('status', explode(',', $request->status));
        }
        if ($request->filled('priority')) {
            $query->whereIn('priority', explode(',', $request->priority));
        }
        if ($request->filled('type')) {
            $query->whereIn('type', explode(',', $request->type));
        }

        // Sorting
        $allowedSorts = ['id', 'title', 'assignee', 'due_date', 'status', 'priority', 'estimated_sp'];
        $sort = in_array($request->get('sort'), $allowedSorts) ? $request->get('sort') : 'id';
        $dir = $request->get('dir', 'desc') === 'asc' ? 'asc' : 'desc';
        $query->orderBy($sort, $dir);

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string',
            'assignee' => 'nullable|string',
            'due_date' => 'required|date|after_or_equal:today',
            'time_tracked' => 'nullable|integer',
            'status' => 'nullable|string',
            'priority' => 'nullable|string',
            'type' => 'nullable|string',
            'estimated_sp' => 'nullable|integer',
            'actual_sp' => 'nullable|integer',
        ]);

        if (!isset($validated['status'])) {
            $validated['status'] = 'pending';
        }

        $todo = Todo::create($validated);
        return response()->json($todo, 201);
    }

    public function update(Request $request, Todo $todo)
    {
        // Convert empty strings to null for nullable fields so inline edits never fail validation
        $data = collect($request->all())->map(function ($value) {
            return ($value === '' || $value === null) ? null : $value;
        })->toArray();

        // Cast numeric fields to int (or null) to satisfy Laravel's integer rule
        foreach (['time_tracked', 'estimated_sp', 'actual_sp'] as $intField) {
            if (array_key_exists($intField, $data)) {
                $data[$intField] = $data[$intField] !== null ? (int) $data[$intField] : null;
            }
        }

        $validator = validator($data, [
            'title'        => 'sometimes|required|string|max:255',
            'assignee'     => 'nullable|string|max:255',
            'due_date'     => 'sometimes|nullable|date',
            'time_tracked' => 'nullable|integer',
            'status'       => 'nullable|string|max:100',
            'priority'     => 'nullable|string|max:100',
            'type'         => 'nullable|string|max:100',
            'estimated_sp' => 'nullable|integer',
            'actual_sp'    => 'nullable|integer',
        ]);

        if ($validator->fails()) {
            return response()->json(['errors' => $validator->errors()], 422);
        }

        $todo->update($validator->validated());
        return response()->json($todo->fresh());
    }

    public function export(Request $request)
    {
        return (new TodosExport($request))->download();
    }

    public function charts(Request $request)
    {
        $type = $request->get('type', 'status');

        if ($type === 'status') {
            $summary = Todo::selectRaw('status, count(*) as count')
                ->groupBy('status')
                ->pluck('count', 'status');
            return response()->json(['status_summary' => $summary]);
        }

        if ($type === 'priority') {
            $summary = Todo::selectRaw('priority, count(*) as count')
                ->groupBy('priority')
                ->pluck('count', 'priority');
            return response()->json(['priority_summary' => $summary]);
        }

        if ($type === 'type') {
            $summary = Todo::selectRaw('type, count(*) as count')
                ->groupBy('type')
                ->pluck('count', 'type');
            return response()->json(['type_summary' => $summary]);
        }

        if ($type === 'assignee') {
            $assignees = Todo::all()->groupBy('assignee');
            $summary = [];
            foreach ($assignees as $name => $todos) {
                if (!$name) continue;
                $summary[$name] = [
                    'total_todos' => $todos->count(),
                    'total_pending_todos' => $todos->whereIn('status', ['pending', 'Ready to start'])->count(),
                    'total_timetracked_completed_todos' => $todos->whereIn('status', ['completed', 'Done'])->sum('time_tracked')
                ];
            }
            return response()->json(['assignee_summary' => $summary]);
        }

        return response()->json(['error' => 'Invalid chart type'], 400);
    }
}
