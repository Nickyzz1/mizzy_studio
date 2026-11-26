import React from 'react';
import { Owner, ViewId } from '../types';

interface TopBarProps {
  currentView: ViewId;
  owners: Owner[];
  categories: string[];
  ownerFilter: string;
  onOwnerFilterChange: (value: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryFilterChange: (value: string) => void;
  onNewProjectClick?: () => void;
}

const VIEW_TITLES: Record<ViewId, string> = {
  all: 'Quadro Geral',
  'by-owner': 'Por Responsável',
  history: 'Histórico & Métricas',
  settings: 'Configurações',
};

export const TopBar: React.FC<TopBarProps> = ({
  currentView,
  owners,
  categories,
  ownerFilter,
  onOwnerFilterChange,
  search,
  onSearchChange,
  categoryFilter,
  onCategoryFilterChange,
  onNewProjectClick,
}) => {
  const showBoardControls = currentView === 'all' || currentView === 'by-owner';

  return (
    <header className="h-14 px-6 border-b border-[#202026] bg-[#0d0d10] flex items-center justify-between gap-4 shrink-0">
      <div className="flex items-center gap-3 min-w-0">
        <h1 className="text-sm font-semibold text-zinc-100 tracking-tight whitespace-nowrap">
          {VIEW_TITLES[currentView]}
        </h1>

        {currentView === 'by-owner' && (
          <div className="flex items-center gap-2">
            <span className="text-zinc-600">/</span>
            <select
              value={ownerFilter}
              onChange={(e) => onOwnerFilterChange(e.target.value)}
              className="h-8 bg-[#16161b] border border-[#272730] text-zinc-200 px-2.5 rounded-md text-xs focus:outline-none focus:border-[#ea580c] cursor-pointer"
            >
              <option value="ALL">Todos responsáveis</option>
              {owners.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {showBoardControls && (
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative w-52">
            <svg
              className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar projeto ou cliente..."
              className="h-8 w-full bg-[#141418] border border-[#25252d] pl-8 pr-3 rounded-md text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-[#ea580c] transition-colors"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => onCategoryFilterChange(e.target.value)}
            className="h-8 bg-[#141418] border border-[#25252d] text-zinc-300 px-2.5 rounded-md text-xs focus:outline-none focus:border-[#ea580c] transition-colors cursor-pointer"
          >
            <option value="ALL">Todas categorias</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onNewProjectClick}
            className="h-8 inline-flex items-center gap-1.5 px-3 rounded-md bg-[#ea580c] hover:bg-[#f97316] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span>Novo Projeto</span>
          </button>
        </div>
      )}
    </header>
  );
};
