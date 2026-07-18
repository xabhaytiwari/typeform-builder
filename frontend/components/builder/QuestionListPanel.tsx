"use client";

import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { typeMeta } from "@/lib/questionTypes";
import type { Question } from "@/lib/types";

interface QuestionListPanelProps {
  questions: Question[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onReorder: (orderedIds: string[]) => void;
}

export function QuestionListPanel({
  questions,
  selectedId,
  onSelect,
  onAdd,
  onReorder,
}: QuestionListPanelProps) {
  const sensors = useSensors(
    // A small distance threshold so a click still selects without dragging.
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = questions.findIndex((q) => q.id === active.id);
    const newIndex = questions.findIndex((q) => q.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    const reordered = arrayMove(questions, oldIndex, newIndex);
    onReorder(reordered.map((q) => q.id));
  };

  return (
    <div className="flex w-72 shrink-0 flex-col border-r border-line bg-panel">
      <div className="flex items-center justify-between px-4 py-3">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">
          Questions
        </h2>
        <span className="text-xs text-muted">{questions.length}</span>
      </div>

      <div className="tf-scroll flex-1 overflow-y-auto px-3">
        {questions.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-muted">
            No questions yet. Add your first one below.
          </p>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={questions.map((q) => q.id)}
              strategy={verticalListSortingStrategy}
            >
              <ul className="flex flex-col gap-1.5">
                {questions.map((question, index) => (
                  <SortableQuestionItem
                    key={question.id}
                    question={question}
                    index={index}
                    selected={question.id === selectedId}
                    onSelect={() => onSelect(question.id)}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>
        )}
      </div>

      <div className="border-t border-line p-3">
        <Button variant="secondary" className="w-full" onClick={onAdd}>
          <span className="text-base leading-none">+</span> Add question
        </Button>
      </div>
    </div>
  );
}

function SortableQuestionItem({
  question,
  index,
  selected,
  onSelect,
}: {
  question: Question;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: question.id });

  const meta = typeMeta(question.type);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      onClick={onSelect}
      className={cn(
        "group flex cursor-pointer items-center gap-2.5 rounded-lg border bg-surface px-2.5 py-2 transition-colors",
        selected ? "border-accent ring-1 ring-accent" : "border-line hover:border-muted",
        isDragging && "z-10 opacity-70 shadow-lg",
      )}
    >
      <span
        {...attributes}
        {...listeners}
        onClick={(e) => e.stopPropagation()}
        className="cursor-grab touch-none text-muted opacity-0 transition-opacity group-hover:opacity-100 active:cursor-grabbing"
        aria-label="Drag to reorder"
      >
        ⠿
      </span>
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-panel text-xs text-ink-soft">
        {index + 1}
      </span>
      <span className="shrink-0 text-sm" title={meta.label}>
        {meta.icon}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm text-ink">
        {question.title || <span className="text-muted">Untitled question</span>}
      </span>
      {question.required && <span className="text-danger">*</span>}
    </li>
  );
}
