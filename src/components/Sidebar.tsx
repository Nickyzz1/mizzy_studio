import React from 'react';
import { ViewId } from '../types';
import { formatBRL } from '../utils/format';

interface SidebarProps {
  currentView: ViewId;
  onSelectView: (view: ViewId) => void;
  allCount: number;
  ownerCount: number;
  historyCount: number;
  totalPortfolioValue: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  allCount,
  ownerCount,
  historyCount,
  totalPortfolioValue,
}) => {
  const navClass = (view: ViewId) =>
    currentView === view
      ? 'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors text-left whitespace-nowrap bg-[#18181f] text-zinc-100'
      : 'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors text-left whitespace-nowrap text-zinc-400 hover:text-zinc-200 hover:bg-white/5';

  const iconClass = (view: ViewId) =>
    currentView === view ? 'w-4 h-4 shrink-0 text-[#ea580c]' : 'w-4 h-4 shrink-0';

  return (
    <aside className="w-60 bg-[#0d0d10] border-r border-[#202026] flex flex-col justify-between shrink-0">
      <div>
        <div className="h-14 px-4 flex items-center gap-2.5 border-b border-[#202026]">
          <div className="w-7 h-7 rounded-md bg-[#ea580c] flex items-center justify-center font-bold text-white text-xs tracking-tight shrink-0">
            N
          </div>
          <div className="min-w-0">
            <div className="text-xs font-semibold text-zinc-100 tracking-tight truncate">
              Niatron Ops
            </div>
            <div className="text-[11px] text-zinc-500 truncate">Gestão de Projetos</div>
          </div>
        </div>

        <div className="p-3 space-y-1">
          <button type="button" onClick={() => onSelectView('all')} className={navClass('all')}>
            <svg className={iconClass('all')} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
              <rect x="3" y="3" width="7" height="18" rx="1.5" />
              <rect x="14" y="3" width="7" height="11" rx="1.5" />
            </svg>
            <span className="flex-1 truncate">Quadro Geral</span>
            <span className="font-mono text-[11px] text-zinc-500">{allCount}</span>
          </button>

          <button type="button" onClick={() => onSelectView('by-owner')} className={navClass('by-owner')}>
            <svg className={iconClass('by-owner')} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span className="flex-1 truncate">Por Responsável</span>
            <span className="font-mono text-[11px] text-zinc-500">{ownerCount}</span>
          </button>

          <button type="button" onClick={() => onSelectView('history')} className={navClass('history')}>
            <svg className={iconClass('history')} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
            </svg>
            <span className="flex-1 truncate">Histórico &amp; Métricas</span>
            <span className="font-mono text-[11px] text-zinc-500">{historyCount}</span>
          </button>
        </div>

        <div className="mx-3 mt-3 p-3 rounded-lg bg-[#121216] border border-[#202026]">
          <div className="text-[10px] uppercase tracking-wider font-medium text-zinc-500">
            Carteira Ativa
          </div>
          <div className="text-sm font-mono font-semibold text-zinc-100 mt-1">
            {formatBRL(totalPortfolioValue)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-0.5">
            {allCount} projetos ativos
          </div>
        </div>
      </div>

      <div className="border-t border-[#202026]">
        <div className="p-2.5">
          <button type="button" onClick={() => onSelectView('settings')} className={navClass('settings')}>
            <svg className={iconClass('settings')} fill="none" stroke="currentColor" strokeWidth="1.75" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="flex-1 truncate">Configurações</span>
          </button>
        </div>
        <div className="px-4 py-3 border-t border-[#202026] flex items-center gap-2.5">
          <div className="w-6 h-6 rounded bg-zinc-800 border border-zinc-700/80 flex items-center justify-center text-[10px] font-semibold text-zinc-300 shrink-0">
            NT
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium text-zinc-200 truncate">Niatron</div>
            <div className="text-[10px] text-zinc-500 truncate">Soluções Industriais</div>
          </div>
        </div>
      </div>
    </aside>
  );
};
