<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class TodoRequest extends FormRequest
{
    public function authorize()
    {
        return backpack_auth()->check();
    }

    public function rules()
    {
        return [
            'title' => 'required|string|max:255',
            'assignee' => 'nullable|string|max:255',
            'due_date' => 'required|date',
            'time_tracked' => 'nullable|integer',
            'status' => 'required|string',
            'priority' => 'required|string',
            'type' => 'nullable|string',
            'estimated_sp' => 'nullable|integer',
            'actual_sp' => 'nullable|integer',
        ];
    }
}
