'use client';

import React, { useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Todo } from '@/services/api';

const STATUSES = ['Ready to start', 'In Progress', 'Waiting for review', 'Pending Deploy', 'Done', 'Stuck'];

interface KanbanProps {
  data: Todo[];
  onUpdate: (id: number, field: keyof Todo, value: any) => void;
  filteredStatuses: string[];
}

const SortableTask = ({ task }: { task: Todo }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id.toString() });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`p-4 mb-2 bg-white rounded shadow cursor-grab active:cursor-grabbing border ${isDragging ? 'border-indigo-500' : 'border-gray-200'}`}
    >
      <div className="font-semibold text-gray-800 mb-1">{task.title}</div>
      <div className="text-xs text-gray-500 mb-2">Priority: <span className="font-bold">{task.priority}</span></div>
      <div className="text-xs text-gray-500 mb-2">Type: {task.type}</div>
      <div className="flex justify-between items-center text-xs">
        <span className="bg-gray-100 px-2 py-1 rounded text-gray-600">{task.estimated_sp} SP</span>
        <span className="text-gray-600 font-medium">{task.assignee}</span>
      </div>
    </div>
  );
};

export const Kanban = ({ data, onUpdate, filteredStatuses }: KanbanProps) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const columns = useMemo(() => {
    const cols: Record<string, Todo[]> = {};
    const visibleStatuses = filteredStatuses.length > 0 ? filteredStatuses : STATUSES;
    visibleStatuses.forEach(status => cols[status] = []);
    data.forEach(task => {
        let st = task.status;
        if (!visibleStatuses.includes(st)) st = visibleStatuses[0] || 'Ready to start'; 
        if (cols[st]) {
            cols[st].push({...task, _id_str: task.id.toString()});
        }
    });
    return cols;
  }, [data, filteredStatuses]);

  const [activeId, setActiveId] = React.useState<string | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    
    // Find item
    const taskId = parseInt(active.id as string, 10);
    const newStatus = over.data.current?.sortable?.containerId || over.id; // column id
    
    const task = data.find(t => t.id === taskId);
    if (task && task.status !== newStatus && STATUSES.includes(newStatus as string)) {
        onUpdate(taskId, 'status', newStatus);
    }
    setActiveId(null);
  };

  const activeTask = useMemo(() => activeId ? data.find(t => t.id.toString() === activeId) : null, [activeId, data]);

  const visibleStatuses = filteredStatuses.length > 0 ? filteredStatuses : STATUSES;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-x-auto pb-4 pt-2">
        {visibleStatuses.map((status) => (
          <div key={status} className="bg-gray-50 p-4 rounded-lg w-80 flex-shrink-0 flex flex-col min-h-[500px]">
            <h3 className="font-bold text-gray-700 mb-4">{status} ({columns[status]?.length || 0})</h3>
            <SortableContext id={status} items={columns[status]?.map(t => t.id.toString()) || []}>
              <div className="flex-1">
                {columns[status]?.map((task) => (
                  <SortableTask key={task.id} task={task} />
                ))}
              </div>
            </SortableContext>
          </div>
        ))}
      </div>
      <DragOverlay>
        {activeTask ? (
            <div className="p-4 mb-2 bg-white rounded shadow border border-indigo-500 opacity-80 scale-105">
                <div className="font-semibold text-gray-800">{activeTask.title}</div>
            </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
