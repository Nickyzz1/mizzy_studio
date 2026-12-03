import React, { useEffect, useMemo, useState } from 'react';
import { KanbanBoard } from './components/KanbanBoard';
import { NewProjectModal } from './components/NewProjectModal';
import { ProjectDetailsModal } from './components/ProjectDetailsModal';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_CLIENTS,
  DEFAULT_OWNERS,
  DEFAULT_PROJECTS,
  DEFAULT_TEMPLATES,
  STORAGE_KEYS,
} from './data/initialData';
import { Owner, Project, ServiceTemplate, StageId, Subtask, ViewId } from './types';
import { calcProjectDuration, loadStorage, saveStorage } from './utils/format';

export default function App() {
  const [projects, setProjects] = useState<Project[]>(() =>
    loadStorage(STORAGE_KEYS.PROJECTS, DEFAULT_PROJECTS)
  );
  const [clients] = useState<string[]>(() =>
    loadStorage(STORAGE_KEYS.CLIENTS, DEFAULT_CLIENTS)
  );
  const [categories] = useState<string[]>(() =>
    loadStorage(STORAGE_KEYS.CATEGORIES, DEFAULT_CATEGORIES)
  );
  const [owners] = useState<Owner[]>(() =>
    loadStorage(STORAGE_KEYS.OWNERS, DEFAULT_OWNERS)
  );
  const [templates] = useState<ServiceTemplate[]>(() =>
    loadStorage(STORAGE_KEYS.TEMPLATES, DEFAULT_TEMPLATES)
  );

  const [currentView, setCurrentView] = useState<ViewId>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [ownerFilter, setOwnerFilter] = useState(() =>
    DEFAULT_OWNERS[0] ? DEFAULT_OWNERS[0].id : 'ALL'
  );
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  useEffect(() => {
    saveStorage(STORAGE_KEYS.PROJECTS, projects);
  }, [projects]);

  useEffect(() => {
    saveStorage(STORAGE_KEYS.CLIENTS, clients);
  }, [clients]);

  useEffect(() => {
    saveStorage(STORAGE_KEYS.CATEGORIES, categories);
  }, [categories]);

  useEffect(() => {
    saveStorage(STORAGE_KEYS.OWNERS, owners);
  }, [owners]);

  useEffect(() => {
    saveStorage(STORAGE_KEYS.TEMPLATES, templates);
  }, [templates]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveProjectId(null);
        setIsNewModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const activeProjects = useMemo(
    () => projects.filter((p) => !p.archived),
    [projects]
  );

  const archivedProjects = useMemo(
    () => projects.filter((p) => p.archived),
    [projects]
  );

  const ownerCount = useMemo(() => {
    if (ownerFilter === 'ALL') return activeProjects.length;
    return activeProjects.filter((p) => p.assignee === ownerFilter).length;
  }, [activeProjects, ownerFilter]);

  const totalPortfolioValue = useMemo(
    () => activeProjects.reduce((sum, p) => sum + (Number(p.value) || 0), 0),
    [activeProjects]
  );

  const filteredKanbanProjects = useMemo(() => {
    const query = search.trim().toLowerCase();
    return activeProjects.filter((p) => {
      if (currentView === 'by-owner' && ownerFilter !== 'ALL' && p.assignee !== ownerFilter) {
        return false;
      }
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) {
        return false;
      }
      if (query) {
        const match =
          p.id.toLowerCase().includes(query) ||
          p.title.toLowerCase().includes(query) ||
          p.client.toLowerCase().includes(query) ||
          (p.category && p.category.toLowerCase().includes(query));
        if (!match) return false;
      }
      return true;
    });
  }, [activeProjects, currentView, ownerFilter, categoryFilter, search]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) || null,
    [projects, activeProjectId]
  );

  const handleMoveProject = (projectId: string, stage: StageId) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId && p.stage !== stage ? { ...p, stage } : p))
    );
  };

  const handleCreateProject = (project: Project) => {
    setProjects((prev) => [project, ...prev]);
    if (currentView !== 'all' && currentView !== 'by-owner') {
      setCurrentView('all');
    }
  };

  const handleSaveProject = (updated: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleUpdateSubtasks = (projectId: string, subtasks: Subtask[]) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, subtasks } : p))
    );
  };

  const handleToggleArchive = (projectId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const nextArchived = !p.archived;
        if (nextArchived) {
          return {
            ...p,
            archived: true,
            archivedAt: new Date().toISOString().split('T')[0],
            durationDays: p.durationDays || calcProjectDuration(p),
          };
        }
        return { ...p, archived: false };
      })
    );
  };

  const handleDeleteProject = (projectId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
  };

  return (
    <div className="h-screen w-full overflow-hidden flex antialiased bg-[#09090b] text-zinc-100">
      <Sidebar
        currentView={currentView}
        onSelectView={setCurrentView}
        allCount={activeProjects.length}
        ownerCount={ownerCount}
        historyCount={archivedProjects.length}
        totalPortfolioValue={totalPortfolioValue}
      />

      <main className="flex-1 flex flex-col min-w-0 bg-[#09090b] overflow-hidden">
        <TopBar
          currentView={currentView}
          owners={owners}
          categories={categories}
          ownerFilter={ownerFilter}
          onOwnerFilterChange={setOwnerFilter}
          search={search}
          onSearchChange={setSearch}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          onNewProjectClick={() => setIsNewModalOpen(true)}
        />

        {(currentView === 'all' || currentView === 'by-owner') && (
          <KanbanBoard
            projects={filteredKanbanProjects}
            owners={owners}
            onMoveProject={handleMoveProject}
            onSelectProject={setActiveProjectId}
          />
        )}

        {currentView === 'history' && (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-6xl mx-auto bg-[#111115] border border-[#202026] rounded-lg p-6 text-xs text-zinc-400">
              {archivedProjects.length} projetos arquivados prontos para análise.
            </div>
          </div>
        )}

        {currentView === 'settings' && (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-5xl mx-auto bg-[#111115] border border-[#202026] rounded-lg p-6 text-xs text-zinc-400">
              Cadastros base carregados: {templates.length} serviços padrão, {clients.length} clientes, {categories.length} categorias e {owners.length} responsáveis.
            </div>
          </div>
        )}
      </main>

      <ProjectDetailsModal
        project={activeProject}
        clients={clients}
        categories={categories}
        owners={owners}
        onClose={() => setActiveProjectId(null)}
        onSaveProject={handleSaveProject}
        onUpdateSubtasks={handleUpdateSubtasks}
        onToggleArchive={handleToggleArchive}
        onDeleteProject={handleDeleteProject}
      />

      <NewProjectModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        clients={clients}
        categories={categories}
        owners={owners}
        templates={templates}
        existingProjects={projects}
        onCreateProject={handleCreateProject}
      />
    </div>
  );
}
