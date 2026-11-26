import React, { useState } from 'react';
import { KANBAN_COLUMNS } from '../data/initialData';
import { Owner, Project, StageId } from '../types';
import { formatBRL, getOwnerById } from '../utils/format';

interface KanbanBoardProps {
  projects: Project[];
  owners: Owner[];
  onMoveProject: (projectId: string, stage: StageId) => void;
  onSelectProject?: (projectId: string) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  projects,
  owners,
  onMoveProject,
  onSelectProject,
}) => {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [activeDropCol, setActiveDropCol] = useState<StageId | null>(null);

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden p-6">
      <div className="flex gap-4 h-full min-w-max pb-2">
        {KANBAN_COLUMNS.map((col) => {
          const colProjects = projects.filter((p) => p.stage === col.id);

          return (
            <div
              key={col.id}
              className="w-72 shrink-0 flex flex-col bg-[#101014] rounded-lg border border-[#1f1f26] p-3"
            >
              <div className="flex items-center justify-between pb-2.5 px-1 mb-2 border-b border-[#1f1f26]">
                <div className="flex items-center gap-2">
                  <span className={`w-1.5 h-1.5 rounded-full ${col.dot}`} />
                  <h2 className="text-xs font-medium text-zinc-200">{col.title}</h2>
                </div>
                <span className="font-mono text-[11px] text-zinc-500">
                  {colProjects.length}
                </span>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setActiveDropCol(col.id);
                }}
                onDragLeave={() => {
                  setActiveDropCol((prev) => (prev === col.id ? null : prev));
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setActiveDropCol(null);
                  const id = draggedId || e.dataTransfer.getData('text/plain');
                  if (id) {
                    onMoveProject(id, col.id);
                  }
                  setDraggedId(null);
                }}
                className={`flex-1 overflow-y-auto space-y-2.5 pr-0.5 min-h-[120px] rounded-md border border-transparent transition-colors p-0.5 ${
                  activeDropCol === col.id ? 'dropzone-active' : ''
                }`}
              >
                {colProjects.length === 0 ? (
                  <div className="h-20 border border-dashed border-[#22222a] rounded-md flex items-center justify-center text-zinc-600 text-[11px]">
                    Vazio
                  </div>
                ) : (
                  colProjects.map((proj) => {
                    const subtasks = proj.subtasks || [];
                    const done = subtasks.filter((t) => t.lane === 'done').length;
                    const total = subtasks.length;
                    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                    const owner = getOwnerById(owners, proj.assignee);
                    const isDragging = draggedId === proj.id;

                    return (
                      <div
                        key={proj.id}
                        draggable
                        onDragStart={(e) => {
                          setDraggedId(proj.id);
                          e.dataTransfer.setData('text/plain', proj.id);
                        }}
                        onDragEnd={() => {
                          setDraggedId(null);
                          setActiveDropCol(null);
                        }}
                        onClick={() => onSelectProject?.(proj.id)}
                        className={`bg-[#16161c] hover:bg-[#1c1c24] border border-[#24242d] hover:border-[#343442] p-3.5 rounded-lg cursor-grab active:cursor-grabbing transition-colors ${
                          isDragging ? 'card-dragging' : ''
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="font-mono text-[10px] font-medium text-[#ea580c]">
                            #{proj.id}
                          </span>
                          <span className="font-mono text-[11px] font-medium text-zinc-300">
                            {formatBRL(proj.value)}
                          </span>
                        </div>
                        <h3 className="text-xs font-medium text-zinc-100 leading-snug mb-1.5">
                          {proj.title}
                        </h3>
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 mb-3">
                          <span className="truncate">{proj.client}</span>
                          <span>•</span>
                          <span className="truncate text-zinc-400">{proj.category}</span>
                        </div>
                        <div className="w-full bg-[#0e0e12] rounded-full h-1 overflow-hidden mb-2.5">
                          <div
                            className="h-full bg-[#ea580c] rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-2 border-t border-[#202028]">
                          <span className="font-mono text-[10px]">
                            {done}/{total} tarefas
                          </span>
                          <span
                            className="px-1.5 py-0.5 rounded bg-[#202028] text-zinc-300 font-medium text-[10px]"
                            title={owner.name}
                          >
                            {owner.id}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
