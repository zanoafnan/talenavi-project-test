<?php

namespace Database\Seeders;

use App\Models\Todo;
use Illuminate\Database\Seeder;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $statuses = ['Ready to start', 'In Progress', 'Waiting for review', 'Pending Deploy', 'Done', 'Stuck'];
        $priorities = ['Critical', 'High', 'Medium', 'Low', 'Best Effort'];
        $types = ['Feature Enhancements', 'Bug', 'Other'];
        $assignees = ['John Doe', 'Jane Smith', 'Bob Williams', 'Alice Johnson'];

        // Create an admin user for Backpack
        \App\Models\User::factory()->create([
            'name' => 'Admin User',
            'email' => 'admin@example.com',
            'password' => bcrypt('password'),
        ]);

        $sampleTasks = [
            'Integrate OAuth2 Authentication',
            'Optimize Database Queries for Dashboard',
            'Implement Real-time Notifications',
            'Fix CSS Layout on Mobile View',
            'Update API Documentation (v2)',
            'Research Redis Integration',
            'Refactor TodoController Logic',
            'Add Unit Tests for Excel Export',
            'Fix 404 Error on User Profile',
            'Design New Kanban UX',
            'Setup GitHub Actions CI/CD',
            'Migrate Legacy Data to MySQL',
            'Implement Search Auto-complete',
            'Add Role-based Access Control',
            'Optimize Frontend Bundle Size',
            'Configure Laravel Horizon',
            'Update Project Dependencies',
            'Implement Dark Mode Support',
            'Fix Security Vulnerability in Auth',
            'Release Beta Version 0.9'
        ];

        foreach ($sampleTasks as $i => $title) {
            $isDone = (rand(0, 100) > 60);
            $status = $isDone ? 'Done' : $statuses[array_rand($statuses)];
            $assigned = $assignees[array_rand($assignees)];

            Todo::create([
                'title' => $title,
                'assignee' => (rand(0, 10) > 2) ? $assigned : null,
                'due_date' => Carbon::now()->addDays(rand(-5, 30)),
                'status' => $status,
                'priority' => $priorities[array_rand($priorities)],
                'type' => $types[array_rand($types)],
                'estimated_sp' => rand(1, 13),
                'actual_sp' => $isDone ? rand(1, 15) : null,
                'time_tracked' => $isDone ? rand(2, 20) : rand(0, 5),
            ]);
        }
    }
}
