import React, { useEffect, useState } from 'react';
import { Owner, Project, ServiceTemplate, StageId } from '../types';
import { formatBRL } from '../utils/format';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  clients: string[];
  categories: string[];
  owners: Owner[];
  templates: ServiceTemplate[];
  existingProjects: Project[];
  onCreateProject: (project: Project) => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  isOpen,
  onClose,
  clients,
  categories,
  owners,
  templates,
  existingProjects,
  onCreateProject,
}) => {
  const [selectedTemplateId, setSelectedTemplateId] = useState('CUSTOM');
  const [title, setTitle] = useState('');
  const [client, setClient] = useState(clients[0] || '');
  const [category, setCategory] = useState(categories[0] || '');
  const [assignee, setAssignee] = useState(owners[0]?.id || '');
  const [stage, setStage] = useState<StageId>('backlog');
  const [value, setValue] = useState('');
  const [cost, setCost] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedTemplateId('CUSTOM');
      setTitle('');
      setClient(clients[0] || '');
      setCategory(categories[0] || '');
      setAssignee(owners[0]?.id || '');
      setStage('backlog');
      setValue('');
      setCost('');
    }
  }, [isOpen, clients, categories, owners]);

  if (!isOpen) return null;

  const handleTemplateChange = (tplId: string) => {
    setSelectedTemplateId(tplId);
    if (tplId === 'CUSTOM') {
      setTitle('');
      setValue('');
      setCost('');
      return;
    }
    const tpl = templates.find((t) => t.id === tplId);
    if (tpl) {
      setTitle(tpl.name);
      setValue(tpl.defaultValue !== undefined ? String(tpl.defaultValue) : '');
      setCost(tpl.defaultCost !== null && tpl.defaultCost !== undefined ? String(tpl.defaultCost) : '');
      if (categories.includes(tpl.category)) {
        setCategory(tpl.category);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    const tpl = templates.find((t) => t.id === selectedTemplateId);
    const subtasks =
      tpl && tpl.defaultTasks && tpl.defaultTasks.length > 0
        ? tpl.defaultTasks.map((text, idx) => ({
            id: Date.now() + idx,
            text,
            lane: 'todo' as const,
          }))
        : [{ id: Date.now(), text: 'Especificação inicial', lane: 'todo' as const }];

    const maxNum = existingProjects.reduce((max, p) => {
      const n = parseInt(p.id.replace(/\D/g, ''), 10) || 0;
      return Math.max(max, n);
    }, 50);

    const newProject: Project = {
      id: `NT-${maxNum + 1}`,
      title: trimmedTitle,
      client: client || clients[0] || '',
      category: category || categories[0] || '',
      assignee: assignee || owners[0]?.id || '',
      stage,
      value: Number(value) || 0,
      cost: cost !== '' ? Number(cost) : null,
      archived: false,
      createdAt: new Date().toISOString().split('T')[0],
      durationDays: null,
      description: '',
      subtasks,
    };

    onCreateProject(newProject);
    onClose();
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
    >
      <div className="bg-[#111115] border border-[#25252e] rounded-xl shadow-2xl max-w-lg w-full flex flex-col overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#202026] bg-[#0d0d10] flex items-center justify-between">
          <h2 className="text-xs font-semibold text-zinc-100">Novo Projeto</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-200 p-1 rounded hover:bg-white/5 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
          <div className="p-3 rounded-lg bg-[#16161c] border border-[#25252d]">
            <label className="block text-[11px] font-medium text-zinc-300 mb-1.5">
              Serviço Padrão (opcional)
            </label>
            <select
              value={selectedTemplateId}
              onChange={(e) => handleTemplateChange(e.target.value)}
              className="h-8 w-full bg-[#0d0d10] border border-[#272730] rounded-md px-2.5 text-xs text-zinc-100 focus:outline-none focus:border-[#ea580c]"
            >
              <option value="CUSTOM">Criar manualmente</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({formatBRL(t.defaultValue)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-zinc-400 mb-1">
              Nome do Projeto
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Lote 50x Sensores RS-485"
              className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-3 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-[#ea580c]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Cliente
              </label>
              <select
                required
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
                required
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
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Responsável
              </label>
              <select
                required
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
            <div>
              <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                Etapa Inicial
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
          </div>

          <div className="grid grid-cols-2 gap-3">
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
                className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-3 text-xs text-emerald-400 font-mono placeholder-zinc-600 focus:outline-none focus:border-[#ea580c]"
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
                placeholder="Opcional"
                className="h-8 w-full bg-[#16161c] border border-[#25252d] rounded-md px-3 text-xs text-zinc-200 font-mono placeholder-zinc-600 focus:outline-none focus:border-[#ea580c]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#202026] flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-8 px-3 rounded-md text-zinc-400 hover:text-zinc-200 text-xs whitespace-nowrap cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-8 px-4 rounded-md bg-[#ea580c] hover:bg-[#f97316] text-white text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              Criar Projeto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
