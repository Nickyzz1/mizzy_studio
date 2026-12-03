import React, { useEffect, useRef, useState } from 'react';
import { Owner, Project, StageId, Subtask, SubtaskLane } from '../types';
import { calcProjectDuration } from '../utils/format';

interface ProjectDetailsModalProps {
  project: Project | null;
  clients: string[];
  categories: string[];
  owners: Owner[];
  onClose: () => void;
  onSaveProject: (updated: Project) => void;
  onUpdateSubtasks: (projectId: string, subtasks: Subtask[]) => void;
  onToggleArchive: (projectId: string) => void;
  onDeleteProject: (projectId: string) => void;
}

export const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({
  project,
  clients,
  categories,
  owners,
  onClose,
  onSaveProject,
  onUpdateSubtasks,
  onToggleArchive,
  onDeleteProject,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks'>('overview');
  const [title, setTitle] = useState('');
  const [client, setClient] = useState('');
  const [category, setCategory] = useState('');
  const [assignee, setAssignee] = useState('');
  const [value, setValue] = useState('');
  const [cost, setCost] = useState('');
  const [durationDays, setDurationDays] = useState('');
  const [stage, setStage] = useState<StageId>('backlog');
  const [description, setDescription] = useState('');
  const [newSubtaskText, setNewSubtaskText] = useState('');
  const [showSubtaskHint, setShowSubtaskHint] = useState(false);

  const subtaskInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (project) {
      setActiveTab('overview');
      setTitle(project.title || '');
      setClient(project.client || clients[0] || '');
      setCategory(project.category || categories[0] || '');
      setAssignee(project.assignee || owners[0]?.id || '');
      setValue(project.value !== undefined && project.value !== null ? String(project.value) : '');
      setCost(project.cost !== undefined && project.cost !== null ? String(project.cost) : '');
      setDurationDays(
        project.durationDays !== undefined && project.durationDays !== null
          ? String(project.durationDays)
          : ''
      );
      setStage(project.stage || 'backlog');
      setDescription(project.description || '');
      setNewSubtaskText('');
      setShowSubtaskHint(false);
    }
  }, [project?.id]);

  if (!project) return null;

  const subtasks = Array.isArray(project.subtasks) ? project.subtasks : [];
  const todoTasks = subtasks.filter((t) => t.lane !== 'doing' && t.lane !== 'done');
  const doingTasks = subtasks.filter((t) => t.lane === 'doing');
  const doneTasks = subtasks.filter((t) => t.lane === 'done');

  const handleSave = () => {
    onSaveProject({
      ...project,
      title: title.trim() || project.title,
      client,
      category,
      assignee,
      value: Number(value) || 0,
      cost: cost !== '' ? Number(cost) : null,
      durationDays: durationDays !== '' ? Number(durationDays) : null,
      stage,
      description: description.trim(),
    });
    onClose();
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newSubtaskText.trim();
    if (!text) {
      setShowSubtaskHint(true);
      subtaskInputRef.current?.focus();
      return;
    }
    setShowSubtaskHint(false);
    const updated: Subtask[] = [
      ...subtasks,
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        text,
        lane: 'todo',
      },
    ];
    onUpdateSubtasks(project.id, updated);
    setNewSubtaskText('');
    subtaskInputRef.current?.focus();
  };

  const handleMoveSubtask = (taskId: number, direction: 'left' | 'right') => {
    const updated = subtasks.map((t) => {
      if (t.id !== taskId) return t;
      const currentLane: SubtaskLane =
        t.lane === 'doing' || t.lane === 'done' ? t.lane : 'todo';
      if (direction === 'left') {
        return { ...t, lane: (currentLane === 'done' ? 'doing' : 'todo') as SubtaskLane };
      }
      return { ...t, lane: (currentLane === 'todo' ? 'doing' : 'done') as SubtaskLane };
    });
    onUpdateSubtasks(project.id, updated);
  };

  const handleDeleteSubtask = (taskId: number) => {
    const updated = subtasks.filter((t) => t.id !== taskId);
    onUpdateSubtasks(project.id, updated);
  };

  const handleDeleteProject = () => {
    if (window.confirm(`Excluir o projeto #${project.id}?`)) {
      onDeleteProject(project.id);
      onClose();
    }
  };

  const renderLane = (label: string, dotClass: string, items: Subtask[], lane: SubtaskLane) => (
    <div className="bg-[#0d0d10] border border-[#202026] rounded-lg p-2.5 flex flex-col">
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#202026]">
        <span className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
          {label}
        </span>
        <span className="font-mono text-[11px] text-zinc-500">{items.length}</span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto">
        {items.map((task) => (
          <div
            key={task.id}
            className="p-2.5 rounded-md bg-[#16161c] border border-[#24242d] text-xs flex flex-col gap-2"
          >
            <div className="flex items-start justify-between gap-2">
              <span
                className={
                  lane === 'done' ? 'line-through text-zinc-500 leading-snug' : 'text-zinc-200 leading-snug'
                }
              >
                {task.text}
              </span>
              <button
                type="button"
                onClick={() => handleDeleteSubtask(task.id)}
                className="text-zinc-600 hover:text-red-400 shrink-0 cursor-pointer"
                title="Remover"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex items-center justify-end gap-1 pt-1 border-t border-[#202028]">
              {lane !== 'todo' && (
                <button
                  type="button"
                  onClick={() => handleMoveSubtask(task.id, 'left')}
                  className="px-1.5 py-0.5 rounded bg-[#1f1f27] hover:bg-[#2a2a35] text-zinc-300 text-[10px] cursor-pointer"
                >
                  ←
                </button>
              )}
              {lane !== 'done' && (
                <button
                  type="button"
                  onClick={() => handleMoveSubtask(task.id, 'right')}
                  className="px-1.5 py-0.5 rounded bg-[#1f1f27] hover:bg-[#2a2a35] text-zinc-300 text-[10px] cursor-pointer"
                >
                  →
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-[#111115] border border-[#25252e] rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#202026] bg-[#0d0d10] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-medium text-[#ea580c] bg-[#ea580c]/10 px-2 py-0.5 rounded border border-[#ea580c]/20">
              #{project.id}
            </span>
            <div className="flex items-center gap-1 bg-[#16161c] p-0.5 rounded-md border border-[#25252d]">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={
                  activeTab === 'overview'
                    ? 'px-3 py-1 rounded text-xs font-medium bg-[#ea580c] text-white whitespace-nowrap cursor-pointer'
                    : 'px-3 py-1 rounded text-xs font-medium text-zinc-400 hover:text-zinc-200 whitespace-nowrap cursor-pointer'
                }
              >
                Dados do Projeto
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tasks')}
                className={
                  activeTab === 'tasks'
                    ? 'px-3 py-1 rounded text-xs font-medium bg-[#ea580c] text-white whitespace-nowrap cursor-pointer'
                    : 'px-3 py-1 rounded text-xs font-medium text-zinc-400 hover:text-zinc-200 whitespace-nowrap cursor-pointer'
                }
              >
                Tarefas Internas
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-200 p-1 rounded hover:bg-white/5 transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {activeTab === 'overview' ? (
          <div className="p-6 overflow-y-auto space-y-4 text-xs">
            <div>
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Título do Projeto
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-9 w-full bg-[#16161c] border border-[#25252d] rounded-md px-3 text-sm text-zinc-100 font-medium focus:outline-none focus:border-[#ea580c]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Cliente
                </label>
                <select
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-2.5 text-xs text-zinc-100 focus:outline-none focus:border-[#ea580c]"
                >
                  {clients.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Categoria
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-2.5 text-xs text-zinc-100 focus:outline-none focus:border-[#ea580c]"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Responsável
                </label>
                <select
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-2.5 text-xs text-zinc-100 focus:outline-none focus:border-[#ea580c]"
                >
                  {owners.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.id})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Valor do Projeto (R$)
                </label>
                <input
                  type="number"
                  step="100"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="0.00"
                  className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-3 text-xs text-emerald-400 font-mono focus:outline-none focus:border-[#ea580c]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Gastos (R$ - opcional)
                </label>
                <input
                  type="number"
                  step="100"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="Não informado"
                  className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-3 text-xs text-zinc-200 font-mono placeholder-zinc-600 focus:outline-none focus:border-[#ea580c]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Tempo de Execução (dias)
                </label>
                <input
                  type="number"
                  min="1"
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  placeholder={`Auto (${calcProjectDuration(project)}d)`}
                  className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-3 text-xs text-zinc-200 font-mono placeholder-zinc-600 focus:outline-none focus:border-[#ea580c]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Etapa Atual
                </label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as StageId)}
                  className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-2.5 text-xs text-zinc-100 focus:outline-none focus:border-[#ea580c]"
                >
                  <option value="backlog">Backlog</option>
                  <option value="desenvolvimento">Em Desenvolvimento</option>
                  <option value="testes">Validação &amp; Testes</option>
                  <option value="concluido">Concluído</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Status de Arquivo
                </label>
                <button
                  type="button"
                  onClick={() => {
                    onToggleArchive(project.id);
                    onClose();
                  }}
                  className={
                    project.archived
                      ? 'h-8 w-full px-3 rounded-md border border-[#ea580c]/40 bg-[#ea580c]/10 text-[#ea580c] hover:bg-[#ea580c]/20 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer'
                      : 'h-8 w-full px-3 rounded-md border border-[#25252d] bg-[#16161c] text-zinc-300 hover:text-white hover:bg-[#1e1e26] text-xs font-medium transition-colors whitespace-nowrap cursor-pointer'
                  }
                >
                  {project.archived ? 'Restaurar para o Quadro' : 'Arquivar no Histórico'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Descrição &amp; Escopo
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Especificações técnicas ou observações..."
                className="w-full bg-[#16161c] border border-[#25252d] rounded-md p-3 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-[#ea580c]"
              />
            </div>
          </div>
        ) : (
          <div className="p-6 overflow-y-auto flex flex-col flex-1 space-y-4">
            <form onSubmit={handleAddSubtask} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <input
                  ref={subtaskInputRef}
                  type="text"
                  value={newSubtaskText}
                  onChange={(e) => {
                    setNewSubtaskText(e.target.value);
                    if (showSubtaskHint) setShowSubtaskHint(false);
                  }}
                  placeholder="Descreva a tarefa interna (ex: Comprar conectores, Gravar firmware)..."
                  className={`h-8 flex-1 bg-[#16161c] border rounded-md px-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-[#ea580c] transition-colors ${
                    showSubtaskHint ? 'border-[#ea580c]' : 'border-[#25252d]'
                  }`}
                />
                <button
                  type="submit"
                  className="h-8 px-3.5 rounded-md bg-[#ea580c] hover:bg-[#f97316] text-white text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Adicionar Tarefa
                </button>
              </div>
              {showSubtaskHint && (
                <p className="text-[11px] text-[#ea580c]">
                  Digite o nome da tarefa no campo acima antes de adicionar.
                </p>
              )}
            </form>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 flex-1 min-h-[280px]">
              {renderLane('A Fazer', 'bg-zinc-500', todoTasks, 'todo')}
              {renderLane('Em Execução', 'bg-[#ea580c]', doingTasks, 'doing')}
              {renderLane('Concluído', 'bg-emerald-500', doneTasks, 'done')}
            </div>
          </div>
        )}

        <div className="px-5 py-3 border-t border-[#202026] bg-[#0d0d10] flex items-center justify-between">
          <button
            type="button"
            onClick={handleDeleteProject}
            className="text-xs text-red-400/80 hover:text-red-300 transition-colors cursor-pointer"
          >
            Excluir Projeto
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-8 px-4 rounded-md bg-[#ea580c] hover:bg-[#f97316] text-white text-xs font-medium transition-colors whitespace-nowrap cursor-pointer"
          >
            Salvar Alterações
          </button>
        </div>
      </div>
    </div>
  );
};
