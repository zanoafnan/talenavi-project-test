'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { getTodos, createTodo, updateTodo, exportTodos, Todo } from '@/services/api';
import { Table } from '@/components/Table';
import { Kanban } from '@/components/Kanban';

export default function Dashboard() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [view, setView] = useState<'table' | 'kanban'>('table');
  const [search, setSearch] = useState('');
  const [assigneeFilter, setAssigneeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const loadTodos = async () => {
    try {
        const data = await getTodos({ title: search, assignee: assigneeFilter });
        setTodos(data);
    } catch (e) {
        console.error(e);
    }
  };

  useEffect(() => {
    loadTodos();
  }, [search, assigneeFilter]);

  const handleUpdate = async (id: number, field: string, value: any) => {
    // Optimistic update
    setTodos(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
    try {
        await updateTodo(id, { [field]: value });
    } catch (e) {
        console.error('Update failed', e);
        loadTodos(); // revert
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle) return;
    try {
        const newTask = await createTodo({
            title: newTaskTitle,
            status: 'Ready to start',
            priority: 'Medium',
            type: 'Feature Enhancements',
            due_date: new Date().toISOString().split('T')[0],
            estimated_sp: 0,
            time_tracked: 0
        });
        setTodos([newTask, ...todos]);
        setNewTaskTitle('');
        setIsAdding(false);
    } catch (e) {
        console.error(e);
        alert('Failed to add task');
    }
  };

  const STATUSES = ['Ready to start', 'In Progress', 'Waiting for review', 'Pending Deploy', 'Done', 'Stuck'];

  const toggleStatusFilter = (status: string) => {
      setStatusFilter(prev => prev.includes(status) ? prev.filter(s => s !== status) : [...prev, status]);
  };

  const filteredTodos = useMemo(() => {
      return todos.filter(t => statusFilter.length === 0 || statusFilter.includes(t.status));
  }, [todos, statusFilter]);

  return (
    <div className="min-h-screen bg-gray-100 p-8 text-black">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-800">Talenavi Tasks</h1>
            <div className="flex gap-4">
                <button 
                  onClick={exportTodos}
                  className="bg-green-600 text-white px-4 py-2 rounded shadow hover:bg-green-700"
                >
                  Export Excel
                </button>
                <div className="bg-white rounded shadow flex border">
                    <button 
                      className={`px-4 py-2 ${view === 'table' ? 'bg-indigo-600 text-white' : 'text-gray-600'}`}
                      onClick={() => setView('table')}
                    >Table</button>
                    <button 
                      className={`px-4 py-2 border-l ${view === 'kanban' ? 'bg-indigo-600 text-white' : 'text-gray-600'}`}
                      onClick={() => setView('kanban')}
                    >Kanban</button>
                </div>
            </div>
        </header>

        <div className="bg-white p-4 rounded-lg shadow space-y-4">
            <div className="flex gap-4 items-center flex-wrap">
                <input 
                  type="text" 
                  placeholder="Search tasks..." 
                  className="border p-2 rounded w-64"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
                <input 
                  type="text" 
                  placeholder="Filter Assignee..." 
                  className="border p-2 rounded w-64"
                  value={assigneeFilter}
                  onChange={e => setAssigneeFilter(e.target.value)}
                />
                <button onClick={() => setIsAdding(!isAdding)} className="bg-blue-600 text-white px-4 py-2 rounded">
                    + Add Task
                </button>
            </div>
            
            <div className="flex gap-2 flex-wrap">
                <span className="font-semibold text-sm self-center text-gray-600">Status Filters:</span>
                {STATUSES.map(s => (
                    <button 
                      key={s} 
                      onClick={() => toggleStatusFilter(s)}
                      className={`px-3 py-1 text-xs rounded-full border transition-colors ${statusFilter.includes(s) ? 'bg-indigo-100 border-indigo-500 text-indigo-800' : 'bg-gray-50 text-gray-600'}`}
                    >
                      {s}
                    </button>
                ))}
            </div>

            {isAdding && (
                <form onSubmit={handleAdd} className="flex gap-2 p-4 bg-blue-50 rounded border border-blue-100">
                    <input 
                        type="text" 
                        autoFocus
                        placeholder="New Task Title" 
                        value={newTaskTitle} 
                        onChange={e => setNewTaskTitle(e.target.value)}
                        className="border p-2 rounded flex-1"
                    />
                    <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Save</button>
                    <button type="button" onClick={() => setIsAdding(false)} className="text-gray-500 px-4 py-2">Cancel</button>
                </form>
            )}
        </div>

        <div>
            {view === 'table' ? (
                <Table data={filteredTodos} onUpdate={handleUpdate} />
            ) : (
                <Kanban data={filteredTodos} onUpdate={handleUpdate} filteredStatuses={statusFilter} />
            )}
        </div>

      </div>
    </div>
  );
}
