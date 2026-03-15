'use client';
import { useState, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { Task, Person, Project, Status, STATUS_COLUMNS } from '@/types';
import KanbanColumn from './KanbanColumn';
import TaskCard from './TaskCard';

interface KanbanBoardProps {
  tasks: Task[];
  people: Person[];
  projects: Project[];
  onTaskClick: (task: Task) => void;
  onStatusChange: (taskId: string, status: Status) => void;
}

export default function KanbanBoard({
  tasks,
  people,
  projects,
  onTaskClick,
  onStatusChange,
}: KanbanBoardProps) {
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  );

  const tasksByStatus = useMemo(() => {
    const map: Record<Status, Task[]> = {
      'Not Started': [],
      'In Progress': [],
      'Completed': [],
    };
    tasks.forEach((t) => {
      if (map[t.status]) {
        map[t.status].push(t);
      } else {
        map['Not Started'].push(t);
      }
    });
    return map;
  }, [tasks]);

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;
    const taskId = active.id as string;
    const newStatus = over.id as Status;

    if (STATUS_COLUMNS.includes(newStatus)) {
      const task = tasks.find((t) => t.id === taskId);
      if (task && task.status !== newStatus) {
        onStatusChange(taskId, newStatus);
      }
    } else {
      // The user dropped it on another task card, so find out which column that task is in
      const droppedOnTask = tasks.find((t) => t.id === over.id);
      if (droppedOnTask && droppedOnTask.status) {
        const task = tasks.find((t) => t.id === taskId);
        if (task && task.status !== droppedOnTask.status) {
          onStatusChange(taskId, droppedOnTask.status);
        }
      }
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-5 h-full overflow-x-auto pb-4 px-1">
        {STATUS_COLUMNS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasksByStatus[status]}
            people={people}
            projects={projects}
            onTaskClick={onTaskClick}
          />
        ))}
      </div>

      <DragOverlay>
        <AnimatePresence>
          {activeTask && (
            <motion.div
              initial={{ scale: 1 }}
              animate={{ scale: 1.05, rotate: 2 }}
              className="opacity-90 pointer-events-none"
            >
              <TaskCard
                task={activeTask}
                people={people}
                projects={projects}
                onClick={() => {}}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </DragOverlay>
    </DndContext>
  );
}
