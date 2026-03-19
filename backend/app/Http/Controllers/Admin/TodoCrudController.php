<?php

namespace App\Http\Controllers\Admin;

use Backpack\CRUD\app\Http\Controllers\CrudController;
use Backpack\CRUD\app\Library\CrudPanel\CrudPanelFacade as CRUD;

class TodoCrudController extends CrudController
{
    use \Backpack\CRUD\app\Http\Controllers\Operations\ListOperation;
    use \Backpack\CRUD\app\Http\Controllers\Operations\CreateOperation;
    use \Backpack\CRUD\app\Http\Controllers\Operations\UpdateOperation;
    use \Backpack\CRUD\app\Http\Controllers\Operations\DeleteOperation;
    use \Backpack\CRUD\app\Http\Controllers\Operations\ShowOperation;
    use \Backpack\CRUD\app\Http\Controllers\Operations\InlineCreateOperation;

    public function setup()
    {
        CRUD::setModel(\App\Models\Todo::class);
        CRUD::setRoute(config('backpack.base.route_prefix') . '/todo');
        CRUD::setEntityNameStrings('todo', 'todos');
    }

    protected function setupListOperation()
    {
        CRUD::column('id');
        CRUD::column('title');
        CRUD::column('assignee');
        CRUD::column('due_date')->type('date');
        CRUD::column('status');
        CRUD::column('priority');
        CRUD::column('time_tracked');
        
        // Filters
        CRUD::addFilter([
            'name'  => 'status',
            'type'  => 'dropdown',
            'label' => 'Status'
        ], [
            'Ready to start' => 'Ready to start',
            'In Progress' => 'In Progress',
            'Waiting for review' => 'Waiting for review',
            'Pending Deploy' => 'Pending Deploy',
            'Done' => 'Done',
            'Stuck' => 'Stuck',
            'pending' => 'Pending',
        ], function($value) { // if the filter is active
            CRUD::addClause('where', 'status', $value);
        });

        CRUD::addFilter([
            'name'  => 'priority',
            'type'  => 'dropdown',
            'label' => 'Priority'
        ], [
            'Critical' => 'Critical',
            'High' => 'High',
            'Medium' => 'Medium',
            'Low' => 'Low',
            'Best Effort' => 'Best Effort',
            'high' => 'high (API)',
            'low' => 'low (API)'
        ], function($value) {
            CRUD::addClause('where', 'priority', $value);
        });

        CRUD::addFilter([
            'name'  => 'assignee',
            'type'  => 'text',
            'label' => 'Assignee'
        ], 
        false, 
        function($value) {
            CRUD::addClause('where', 'assignee', 'LIKE', "%$value%");
        });
    }

    protected function setupCreateOperation()
    {
        CRUD::setValidation(\App\Http\Requests\TodoRequest::class);

        CRUD::field('title');
        CRUD::field('assignee');
        CRUD::field('due_date')->type('date');
        CRUD::field('status')->type('select_from_array')->options([
            'Ready to start' => 'Ready to start',
            'In Progress' => 'In Progress',
            'Waiting for review' => 'Waiting for review',
            'Pending Deploy' => 'Pending Deploy',
            'Done' => 'Done',
            'Stuck' => 'Stuck',
            'pending' => 'Pending',
            'open' => 'Open',
            'in_progress' => 'In Progress (API)',
            'completed' => 'Completed',
        ])->default('pending');
        CRUD::field('priority')->type('select_from_array')->options([
            'Critical' => 'Critical',
            'High' => 'High',
            'Medium' => 'Medium',
            'Low' => 'Low',
            'Best Effort' => 'Best Effort',
            'high' => 'high',
            'medium' => 'medium',
            'low' => 'low',
        ])->default('Medium');
        CRUD::field('type')->type('select_from_array')->options([
            'Feature Enhancements' => 'Feature Enhancements',
            'Bug' => 'Bug',
            'Other' => 'Other'
        ]);
        CRUD::field('estimated_sp')->type('number');
        CRUD::field('actual_sp')->type('number');
        CRUD::field('time_tracked')->type('number')->default(0);
    }

    protected function setupUpdateOperation()
    {
        $this->setupCreateOperation();
    }
}
