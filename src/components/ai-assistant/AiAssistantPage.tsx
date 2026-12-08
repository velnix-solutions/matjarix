import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AI_DATA_SOURCES,
  AI_QUICK_ACTIONS,
  AI_QUICK_SUGGESTIONS,
  AI_STORE_CONTEXT_MAP,
  AI_WELCOME_CARDS,
  DEFAULT_AI_PREFERENCES,
  INITIAL_AI_CONVERSATIONS,
  INITIAL_RECENT_INSIGHTS,
} from '../../data/aiAssistantData';
import type {
  AiAssistantPreferences,
  AiAssistantStateMode,
  AiChatMessage,
  AiConversationThread,
  AiFeedbackRating,
  AiRecentInsight,
  DashboardDateRange,
  DashboardStoreId,
  InventoryTabKey,
  ModalType,
  OrderWorkflowStatus,
} from '../../types';
import {
  buildAssistantReply,
  buildConversationTitleFromPrompt,
  filterConversations,
} from '../../utils/aiAssistantLogic';
import { DashboardSidebar } from '../dashboard/DashboardSidebar';
import { DashboardTopbar } from '../dashboard/DashboardTopbar';
import {
  ActionConfirmModal,
  AiSettingsModal,
  ContentGeneratorModal,
} from './AiAssistantModals';

interface AiAssistantPageProps {
  onBackToLanding: () => void;
  onNavigateDashboard: () => void;
  onNavigateStores: () => void;
  onNavigateProducts: () => void;
  onNavigateCategories: () => void;
  onNavigateInventory: (tab?: InventoryTabKey) => void;
  onNavigateOrders: (filter?: 'all' | OrderWorkflowStatus) => void;
  onNavigateCustomers: () => void;
  onNavigatePayments: () => void;
  onNavigateShipping: () => void;
  onNavigateMarketing: () => void;
  onNavigateAnalytics?: () => void;
  onSaveProductDraft?: (draft: {
    productName: string;
    seoTitle: string;
    description: string;
  }) => void;
  onSignOut: () => void;
  onOpenModal: (type: ModalType) => void;
}

const PREVIEW_STATE_TABS: Array<{ key: AiAssistantStateMode; label: string }> = [
  { key: 'active', label: 'Active Chat' },
  { key: 'welcome', label: 'Welcome' },
  { key: 'thinking', label: 'Thinking' },
  { key: 'empty-history', label: 'Empty History' },
  { key: 'error', label: 'Service Error' },
  { key: 'restricted', label: 'Restricted' },
];

export const AiAssistantPage: React.FC<AiAssistantPageProps> = ({
  onBackToLanding,
  onNavigateDashboard,
  onNavigateStores,
  onNavigateProducts,
  onNavigateCategories,
  onNavigateInventory,
  onNavigateOrders,
  onNavigateCustomers,
  onNavigatePayments,
  onNavigateShipping,
  onNavigateMarketing,
  onNavigateAnalytics,
  onSaveProductDraft,
  onSignOut,
  onOpenModal,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedStore, setSelectedStore] = useState<DashboardStoreId>('northside');
  const [dateRange, setDateRange] = useState<DashboardDateRange>('30d');

  // Panels & Drawers
  const [contextPanelVisible, setContextPanelVisible] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [mobileContextOpen, setMobileContextOpen] = useState(false);

  // Conversations & Workspace State
  const [conversations, setConversations] =
    useState<AiConversationThread[]>(INITIAL_AI_CONVERSATIONS);
  const [activeConvId, setActiveConvId] = useState<string>('c1');
  const [isNewBlankThread, setIsNewBlankThread] = useState(false);
  const [historySearch, setHistorySearch] = useState('');
  const [viewState, setViewState] = useState<AiAssistantStateMode>('active');

  // Composer & Context State
  const [composerText, setComposerText] = useState('');
  const [attachStoreData, setAttachStoreData] = useState(false);
  const [recentInsights, setRecentInsights] =
    useState<AiRecentInsight[]>(INITIAL_RECENT_INSIGHTS);
  const [preferences, setPreferences] = useState<AiAssistantPreferences>(DEFAULT_AI_PREFERENCES);

  // Modals
  const [confirmModalState, setConfirmModalState] = useState<{
    open: boolean;
    messageId: string | null;
  }>({ open: false, messageId: null });
  const [contentGenOpen, setContentGenOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const storeStats = AI_STORE_CONTEXT_MAP[selectedStore];
  const combinedHistoryQuery = historySearch.trim() || globalSearch.trim();

  const filteredConversations = useMemo(() => {
    if (viewState === 'empty-history') return [];
    return filterConversations(conversations, combinedHistoryQuery);
  }, [conversations, combinedHistoryQuery, viewState]);

  const activeThread = useMemo(
    () => conversations.find((c) => c.id === activeConvId) ?? conversations[0],
    [conversations, activeConvId],
  );

  const pendingProposal = useMemo(() => {
    if (!confirmModalState.messageId || !activeThread) return null;
    const msg = activeThread.messages.find((m) => m.id === confirmModalState.messageId);
    return msg?.proposedAction ?? null;
  }, [activeThread, confirmModalState.messageId]);

  const closeMobileSideDrawers = () => {
    setMobileHistoryOpen(false);
    setMobileContextOpen(false);
  };

  const handleSelectStore = (nextStore: DashboardStoreId) => {
    setSelectedStore(nextStore);
    showToast(`Switched AI store context to ${AI_STORE_CONTEXT_MAP[nextStore].label}`);
  };

  const handleStartNewConversation = () => {
    setIsNewBlankThread(true);
    setViewState('welcome');
    closeMobileSideDrawers();
    window.setTimeout(() => {
      if (chatScrollRef.current) chatScrollRef.current.scrollTop = 0;
      composerRef.current?.focus();
    }, 40);
  };

  const handleSelectConversation = (convId: string) => {
    setActiveConvId(convId);
    setIsNewBlankThread(false);
    setViewState('active');
    closeMobileSideDrawers();
  };

  const handleSubmitPrompt = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: AiChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: 'Just now',
    };
    const aiMsg = buildAssistantReply(trimmed, selectedStore, preferences, attachStoreData);

    if (isNewBlankThread || !activeThread) {
      const newId = `c-${Date.now()}`;
      const newConv: AiConversationThread = {
        id: newId,
        title: buildConversationTitleFromPrompt(trimmed),
        preview: `${storeStats.label} · ${aiMsg.insightSummary ?? 'Live analysis'}`,
        updated: 'Just now',
        metaLabel: `${storeStats.label} · Live Store Context connected`,
        messages: [userMsg, aiMsg],
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConvId(newId);
      setIsNewBlankThread(false);
    } else {
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeThread.id
            ? {
                ...c,
                updated: 'Just now',
                preview: `${storeStats.label} · ${aiMsg.insightSummary ?? c.preview}`,
                messages: [...c.messages, userMsg, aiMsg],
              }
            : c,
        ),
      );
    }

    setComposerText('');
    setViewState('active');
    closeMobileSideDrawers();
    showToast('Response generated from store context');

    window.setTimeout(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, 50);
  };

  const handleCopyMessage = (msg: AiChatMessage) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(msg.text).catch(() => undefined);
    }
    showToast('Response copied to clipboard');
  };

  const handleRegenerateMessage = (msg: AiChatMessage) => {
    if (!activeThread) return;
    const msgIdx = activeThread.messages.findIndex((m) => m.id === msg.id);
    const precedingUser =
      msgIdx > 0 && activeThread.messages[msgIdx - 1]?.role === 'user'
        ? activeThread.messages[msgIdx - 1].text
        : activeThread.title;

    const refreshed = buildAssistantReply(precedingUser, selectedStore, preferences, attachStoreData);
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeThread.id
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === msg.id
                  ? {
                      ...refreshed,
                      id: msg.id,
                      tableRows: m.tableRows ?? refreshed.tableRows,
                      proposedAction: m.proposedAction ?? refreshed.proposedAction,
                      showInventoryLink: m.showInventoryLink ?? refreshed.showInventoryLink,
                      timestamp: 'Regenerated just now',
                    }
                  : m,
              ),
            }
          : c,
      ),
    );
    showToast('Regenerated assistant analysis');
  };

  const handleSaveInsight = (msg: AiChatMessage) => {
    const title = msg.insightTitle ?? `${storeStats.label} Insight`;
    const summary = msg.insightSummary ?? msg.text.slice(0, 72);
    setRecentInsights((prev) => {
      const exists = prev.some((ins) => ins.title === title);
      if (exists) return prev;
      return [{ id: `ins-${Date.now()}`, title, summary }, ...prev];
    });
    showToast('Saved to Recent Insights');
  };

  const handleRateMessage = (msgId: string, rating: Exclude<AiFeedbackRating, null>) => {
    if (!activeThread) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeThread.id
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === msgId
                  ? { ...m, feedback: m.feedback === rating ? null : rating }
                  : m,
              ),
            }
          : c,
      ),
    );
    showToast(rating === 'up' ? 'Marked response helpful' : 'Feedback recorded for model quality');
  };

  const handleConfirmProposal = () => {
    if (!activeThread || !confirmModalState.messageId) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeThread.id
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === confirmModalState.messageId && m.proposedAction
                  ? {
                      ...m,
                      proposedAction: { ...m.proposedAction, confirmed: true },
                    }
                  : m,
              ),
            }
          : c,
      ),
    );
    setConfirmModalState({ open: false, messageId: null });
    showToast('Draft purchase order created in Inventory');
  };

  const handleSaveGeneratedCopy = (draft: {
    productName: string;
    seoTitle: string;
    description: string;
  }) => {
    onSaveProductDraft?.(draft);
    setContentGenOpen(false);
    showToast(`Product copy saved as draft in Products (${draft.productName})`);
  };

  const handleSidebarSection = (sectionId: string, label: string) => {
    if (sectionId === 'ai-insights') {
      showToast('Already viewing AI Commerce Assistant');
      return;
    }
    if (
      sectionId === 'overview' ||
      sectionId === 'sales-overview' ||
      sectionId === 'inventory-alerts'
    ) {
      onNavigateDashboard();
      return;
    }
    if (sectionId === 'settings') {
      setSettingsOpen(true);
      return;
    }
    showToast(`${label} synchronized with ${storeStats.label}`);
  };

  const chatThreadTitle = isNewBlankThread
    ? 'New Conversation'
    : (activeThread?.title ?? 'AI Commerce Assistant');
  const chatThreadMeta = isNewBlankThread
    ? `${storeStats.label} · Ready for prompt`
    : (activeThread?.metaLabel ?? `${storeStats.label} · Orders & Inventory connected`);

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Shared Left Sidebar */}
      <DashboardSidebar
        activePage="ai-assistant"
        isCollapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onBackToLanding={onBackToLanding}
        onNavigateDashboard={onNavigateDashboard}
        onNavigateStores={onNavigateStores}
        onNavigateProducts={onNavigateProducts}
        onNavigateCategories={onNavigateCategories}
        onNavigateInventory={onNavigateInventory}
        onNavigateOrders={onNavigateOrders}
        onNavigateCustomers={onNavigateCustomers}
        onNavigatePayments={onNavigatePayments}
        onNavigateShipping={onNavigateShipping}
        onNavigateMarketing={onNavigateMarketing}
        onNavigateAnalytics={onNavigateAnalytics}
        onNavigateSection={handleSidebarSection}
      />

      {/* Mobile Side-Panel Overlay for History & Context Drawers */}
      {(mobileHistoryOpen || mobileContextOpen) && (
        <div
          id="history-drawer-overlay"
          className="fixed inset-0 z-40 bg-dark-navy/60 lg:hidden"
          aria-hidden="true"
          onClick={closeMobileSideDrawers}
        />
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <DashboardTopbar
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          selectedStore={selectedStore}
          onStoreChange={handleSelectStore}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenModal={onOpenModal}
          onShowToast={showToast}
          onSignOut={onSignOut}
        />

        <main className="flex-1 px-4 sm:px-6 py-6 pb-20 max-w-7xl w-full mx-auto flex flex-col gap-4">
          {/* Page Header */}
          <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-col gap-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-headline text-headline-sm sm:text-headline-md text-dark-navy">
                  AI Commerce Assistant
                </h1>
                <span
                  id="active-store-badge"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap shrink-0"
                >
                  <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                    storefront
                  </span>
                  <span id="active-store-badge-text">Store: {storeStats.label}</span>
                </span>
              </div>
              <p className="font-body text-body-sm text-slate-warm">
                Ask questions, analyze store performance, generate content, and get operational
                insights.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                id="mobile-history-btn"
                type="button"
                onClick={() => {
                  setMobileContextOpen(false);
                  setMobileHistoryOpen(true);
                }}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  history
                </span>
                <span>History</span>
              </button>

              <button
                id="mobile-context-btn"
                type="button"
                onClick={() => {
                  setMobileHistoryOpen(false);
                  setMobileContextOpen(true);
                }}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  tune
                </span>
                <span>Tools</span>
              </button>

              <button
                id="toggle-context-panel-btn"
                type="button"
                onClick={() => setContextPanelVisible((prev) => !prev)}
                className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {contextPanelVisible ? 'right_panel_close' : 'right_panel_open'}
                </span>
                <span id="toggle-context-label">
                  {contextPanelVisible ? 'Hide Context' : 'Show Context'}
                </span>
              </button>

              <button
                id="ai-settings-btn"
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  settings_suggest
                </span>
                <span>AI Settings</span>
              </button>

              <button
                id="new-conversation-header-btn"
                type="button"
                onClick={handleStartNewConversation}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add_comment
                </span>
                <span>New Conversation</span>
              </button>
            </div>
          </section>

          {/* Workspace State Switcher Bar */}
          <section
            aria-label="Workspace view states"
            className="bg-surface border border-border rounded-md px-4 py-2.5 flex flex-wrap items-center justify-between gap-2"
          >
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                layers
              </span>
              <span className="font-label text-label-sm text-slate-warm uppercase">
                Assistant State:
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="AI Assistant preview states">
              {PREVIEW_STATE_TABS.map((tab) => {
                const isSelected = viewState === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    data-state-btn={tab.key}
                    aria-selected={isSelected}
                    onClick={() => {
                      if (tab.key === 'active') setIsNewBlankThread(false);
                      setViewState(tab.key);
                    }}
                    className={`px-2.5 py-1 rounded font-label text-label-sm cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-primary text-on-primary'
                        : 'bg-background text-on-surface hover:bg-surface-subtle'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Three-Part AI Assistant Workspace Grid */}
          <section
            id="workspace-grid"
            className={`grid grid-cols-1 gap-4 items-stretch ${
              contextPanelVisible
                ? 'lg:grid-cols-[204px_minmax(0,1fr)_240px] xl:grid-cols-[216px_minmax(0,1fr)_256px]'
                : 'lg:grid-cols-[204px_minmax(0,1fr)] xl:grid-cols-[216px_minmax(0,1fr)]'
            }`}
          >
            {/* 1. Left Panel: Conversation History */}
            <aside
              id="history-panel"
              aria-label="Conversation History"
              className={`fixed inset-y-0 left-0 z-50 w-72 bg-surface border-r border-border p-4 flex flex-col gap-3 transform lg:translate-x-0 lg:static lg:w-auto lg:rounded-md lg:border lg:z-auto transition-transform duration-surface-enter ${
                mobileHistoryOpen ? 'translate-x-0' : '-translate-x-full'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-dark-navy">Conversations</h2>
                <button
                  id="close-history-drawer-btn"
                  type="button"
                  onClick={closeMobileSideDrawers}
                  aria-label="Close conversation history"
                  className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded border border-border text-on-surface hover:bg-surface-subtle cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <button
                id="new-conversation-sidebar-btn"
                type="button"
                onClick={handleStartNewConversation}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                <span>New Conversation</span>
              </button>

              <div className="relative">
                <span
                  className="material-symbols-outlined text-title-md text-slate-warm absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  id="history-search-input"
                  type="search"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  aria-label="Search conversations"
                  placeholder="Search history..."
                  className="w-full pl-9 pr-3 py-1.5 rounded border border-border bg-background text-on-surface placeholder:text-slate-warm font-body text-body-sm focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary"
                />
              </div>

              {filteredConversations.length === 0 ? (
                <div
                  id="history-empty-state"
                  className="flex-1 flex flex-col items-center justify-center text-center py-8 px-2 gap-2"
                >
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-subtle text-slate-warm">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      forum
                    </span>
                  </span>
                  <p className="font-headline text-title-md text-dark-navy">No conversations yet</p>
                  <p className="font-body text-body-sm text-slate-warm">
                    Start a new thread to analyze sales, stock risks, or product copy.
                  </p>
                </div>
              ) : (
                <div
                  id="conversation-list"
                  className="flex-1 overflow-y-auto flex flex-col gap-1.5 min-h-[280px]"
                >
                  {filteredConversations.map((conv) => {
                    const isActive = !isNewBlankThread && conv.id === activeThread?.id;
                    return (
                      <button
                        key={conv.id}
                        type="button"
                        onClick={() => handleSelectConversation(conv.id)}
                        className={`w-full text-left p-2.5 rounded border transition-colors cursor-pointer flex flex-col gap-1 ${
                          isActive
                            ? 'border-primary bg-accent-subtle'
                            : 'border-border bg-background hover:bg-surface-subtle'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 min-w-0">
                          <span className="font-label text-label-md text-dark-navy truncate">
                            {conv.title}
                          </span>
                          <span className="font-label text-label-sm text-slate-warm shrink-0">
                            {conv.updated}
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-slate-warm truncate">
                          {conv.preview}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </aside>

            {/* 2. Center Panel: AI Chat Workspace */}
            <div className="bg-surface border border-border rounded-md flex flex-col min-w-0 min-h-[640px]">
              {/* Chat Header Bar */}
              <div className="px-4 py-3 border-b border-border flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-accent text-on-accent shrink-0">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      auto_awesome
                    </span>
                  </span>
                  <div className="min-w-0">
                    <p
                      id="chat-thread-title"
                      className="font-headline text-title-md text-dark-navy truncate"
                    >
                      {chatThreadTitle}
                    </p>
                    <p id="chat-thread-meta" className="font-body text-body-sm text-slate-warm truncate">
                      {chatThreadMeta}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-subtle text-slate-warm font-label text-label-sm whitespace-nowrap shrink-0">
                  <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                    shield_person
                  </span>
                  <span>
                    {preferences.requireConfirmation ? 'Human Approval On' : 'Auto-Draft Enabled'}
                  </span>
                </span>
              </div>

              {/* Chat Body Scroll Container */}
              <div
                id="chat-scroll-area"
                ref={chatScrollRef}
                className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-6"
              >
                {(viewState === 'welcome' || viewState === 'empty-history') && (
                  <div id="welcome-state" className="flex flex-col gap-6 my-auto py-2">
                    <div className="text-center max-w-xl mx-auto flex flex-col gap-2">
                      <span className="mx-auto inline-flex items-center justify-center w-12 h-12 rounded-xl bg-accent text-on-accent">
                        <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                          auto_awesome
                        </span>
                      </span>
                      <h2 className="font-headline text-headline-sm text-dark-navy">
                        Your Commerce, With More Intelligence.
                      </h2>
                      <p className="font-body text-body-sm text-slate-warm">
                        Ask MATJARIX to inspect live store metrics, surface low-stock risks, draft
                        product listings, or prepare campaign ideas for your approval.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {AI_WELCOME_CARDS.map((card) => (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => {
                            if (card.opensContentGenerator) {
                              setContentGenOpen(true);
                            } else if (card.prompt) {
                              handleSubmitPrompt(card.prompt);
                            }
                          }}
                          className="text-left p-4 rounded-md border border-border bg-background hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary flex flex-col gap-1.5 cursor-pointer"
                        >
                          <div className={`flex items-center gap-1.5 ${card.iconColorClass}`}>
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              {card.icon}
                            </span>
                            <span className="font-label text-label-sm uppercase">
                              {card.category}
                            </span>
                          </div>
                          <p className="font-headline text-title-md text-dark-navy">{card.title}</p>
                          <p className="font-body text-body-sm text-slate-warm">
                            {card.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {viewState === 'thinking' && (
                  <div id="thinking-state" className="flex flex-col gap-4">
                    <div className="flex justify-end">
                      <div className="max-w-xl rounded-md bg-dark-navy text-on-dark-navy px-4 py-2.5">
                        <p className="font-body text-body-sm">
                          Compare repeat customer conversion between Northside Flagship and GCC
                          Online Store for November.
                        </p>
                      </div>
                    </div>
                    <div className="rounded-md border border-border bg-background p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-accent text-on-accent shrink-0">
                          <span
                            className="material-symbols-outlined text-title-md animate-spin-slow"
                            aria-hidden="true"
                          >
                            progress_activity
                          </span>
                        </span>
                        <p className="font-label text-label-md text-dark-navy">
                          Analyzing authorized Orders &amp; Customers data...
                        </p>
                      </div>
                      <div className="flex flex-col gap-2">
                        <div className="h-3 w-3/4 rounded bg-surface-subtle animate-skeleton" />
                        <div className="h-3 w-1/2 rounded bg-surface-subtle animate-skeleton" />
                      </div>
                    </div>
                  </div>
                )}

                {viewState === 'error' && (
                  <div id="error-state" className="flex flex-col gap-4 my-auto py-4">
                    <div className="rounded-md border border-error bg-error-container p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <span
                          className="material-symbols-outlined text-title-lg text-error shrink-0"
                          aria-hidden="true"
                        >
                          cloud_off
                        </span>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-headline text-title-md text-on-error-container">
                            AI Assistant Temporarily Unavailable
                          </h3>
                          <p className="font-body text-body-sm text-on-error-container">
                            We could not reach the analytics inference service for {storeStats.label}.
                            Your conversation history is safely saved.
                          </p>
                        </div>
                      </div>
                      <button
                        id="retry-service-btn"
                        type="button"
                        onClick={() => {
                          setIsNewBlankThread(false);
                          setViewState('active');
                          showToast('Reconnected to MATJARIX AI service');
                        }}
                        className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded bg-error text-on-error hover:bg-dark-navy font-label text-label-md cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          refresh
                        </span>
                        <span>Retry Request</span>
                      </button>
                    </div>
                  </div>
                )}

                {viewState === 'restricted' && (
                  <div id="restricted-state" className="flex flex-col gap-4 my-auto py-4">
                    <div className="rounded-md border border-warning bg-warning-container p-4 flex flex-col gap-3">
                      <div className="flex items-start gap-3">
                        <span
                          className="material-symbols-outlined text-title-lg text-warning shrink-0"
                          aria-hidden="true"
                        >
                          lock
                        </span>
                        <div className="flex flex-col gap-1">
                          <h3 className="font-headline text-title-md text-on-warning-container">
                            Permission Restricted for Financial Payouts
                          </h3>
                          <p className="font-body text-body-sm text-on-warning-container">
                            Your current role can query Orders, Inventory, and Products, but Payment
                            Settlement records require Finance Admin access.
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          id="request-access-btn"
                          type="button"
                          onClick={() => showToast('Access request sent to Workspace Owner')}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-warning text-on-warning font-label text-label-md cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                            admin_panel_settings
                          </span>
                          <span>Request Access</span>
                        </button>
                        <button
                          id="return-chat-btn"
                          type="button"
                          onClick={() => {
                            setIsNewBlankThread(false);
                            setViewState('active');
                          }}
                          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-md cursor-pointer"
                        >
                          <span>Return to Active Chat</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {viewState === 'active' && activeThread && (
                  <div id="active-chat-state" className="flex flex-col gap-5">
                    {activeThread.messages.map((msg) => {
                      if (msg.role === 'user') {
                        return (
                          <div key={msg.id} className="flex justify-end">
                            <div className="max-w-xl rounded-md bg-dark-navy text-on-dark-navy px-4 py-2.5 flex flex-col gap-1">
                              <p className="font-body text-body-sm">{msg.text}</p>
                              <span className="font-label text-label-sm text-muted-text self-end tabular-nums">
                                {msg.timestamp}
                              </span>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <article
                          key={msg.id}
                          className="rounded-md border border-border bg-background p-4 flex flex-col gap-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap">
                                <span
                                  className="material-symbols-outlined text-label-md"
                                  aria-hidden="true"
                                >
                                  auto_awesome
                                </span>
                                <span>MATJARIX AI</span>
                              </span>
                              {msg.sourceLabel && (
                                <span className="px-2.5 py-1 rounded-full bg-surface border border-border text-slate-warm font-label text-label-sm whitespace-nowrap">
                                  {msg.sourceLabel}
                                </span>
                              )}
                            </div>
                            <span className="font-label text-label-sm text-slate-warm tabular-nums whitespace-nowrap">
                              {msg.periodLabel ?? msg.timestamp}
                            </span>
                          </div>

                          <p className="font-body text-body-sm text-on-surface leading-relaxed">
                            {msg.text}
                          </p>

                          {/* Inline Metrics */}
                          {msg.metrics && msg.metrics.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              {msg.metrics.map((metric) => {
                                const badgeClass =
                                  metric.badgeTone === 'warning'
                                    ? 'bg-warning-container text-on-warning-container'
                                    : metric.badgeTone === 'accent'
                                      ? 'bg-accent text-on-accent'
                                      : 'bg-success-container text-on-success-container';

                                return (
                                  <div
                                    key={metric.label}
                                    className="rounded border border-border bg-surface p-2.5 flex flex-col justify-between gap-1.5"
                                  >
                                    <span className="font-label text-label-sm text-slate-warm whitespace-nowrap">
                                      {metric.label}
                                    </span>
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                      <span
                                        className={`font-headline text-title-md tabular-nums whitespace-nowrap ${
                                          metric.badgeTone === 'warning'
                                            ? 'text-warning'
                                            : 'text-dark-navy'
                                        }`}
                                      >
                                        {metric.value}
                                      </span>
                                      <span
                                        className={`px-1.5 py-0.5 rounded font-label text-[11px] leading-4 tabular-nums whitespace-nowrap ${badgeClass}`}
                                      >
                                        {metric.badgeText}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {/* Structured Low-Stock Table */}
                          {msg.tableRows && msg.tableRows.length > 0 && (
                            <div className="overflow-x-auto rounded border border-border bg-surface">
                              <table className="w-full text-left border-collapse">
                                <thead>
                                  <tr className="border-b border-border bg-background">
                                    <th className="px-2.5 py-2 font-label text-label-sm text-slate-warm uppercase whitespace-nowrap">
                                      SKU / Product
                                    </th>
                                    <th className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                                      On Hand
                                    </th>
                                    <th className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                                      Daily Rate
                                    </th>
                                    <th className="px-2 py-2 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                                      Days Left
                                    </th>
                                    <th className="px-2.5 py-2 font-label text-label-sm text-slate-warm uppercase text-right whitespace-nowrap">
                                      Reorder
                                    </th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-border font-body text-body-sm">
                                  {msg.tableRows.map((row) => (
                                    <tr key={row.sku}>
                                      <td className="px-2.5 py-2 whitespace-nowrap">
                                        <p className="font-label text-label-md text-on-surface">
                                          {row.productName}
                                        </p>
                                        <p className="font-mono text-mono-sm text-slate-warm">
                                          {row.sku}
                                        </p>
                                      </td>
                                      <td className="px-2 py-2 text-right tabular-nums whitespace-nowrap">
                                        {row.onHand}
                                      </td>
                                      <td className="px-2 py-2 text-right tabular-nums whitespace-nowrap">
                                        {row.dailyRate}
                                      </td>
                                      <td className="px-2 py-2 text-right whitespace-nowrap">
                                        <span
                                          className={`px-1.5 py-0.5 rounded font-label text-label-sm tabular-nums ${
                                            row.severity === 'error'
                                              ? 'bg-error-container text-on-error-container'
                                              : 'bg-warning-container text-on-warning-container'
                                          }`}
                                        >
                                          {row.daysLeft}
                                        </span>
                                      </td>
                                      <td className="px-2.5 py-2 text-right font-label text-label-md tabular-nums whitespace-nowrap">
                                        {row.reorderUnits}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          )}

                          {/* Proposed Action Card */}
                          {msg.proposedAction && (
                            <div className="rounded border border-border bg-accent-subtle p-3 flex flex-col gap-2.5">
                              <div className="flex items-start gap-2.5 min-w-0">
                                <span
                                  className="material-symbols-outlined text-title-md text-primary shrink-0 mt-0.5"
                                  aria-hidden="true"
                                >
                                  {msg.proposedAction.confirmed ? 'task_alt' : 'fact_check'}
                                </span>
                                <div className="min-w-0 flex-1">
                                  <p className="font-label text-label-md text-dark-navy">
                                    {msg.proposedAction.confirmed
                                      ? 'Draft Purchase Order Created'
                                      : msg.proposedAction.title}
                                  </p>
                                  <p className="font-body text-body-sm text-slate-warm">
                                    {msg.proposedAction.confirmed
                                      ? `Saved ${msg.proposedAction.summaryText} draft purchase order for ${msg.proposedAction.targetStoreLabel} pending manager review.`
                                      : msg.proposedAction.description}
                                  </p>
                                </div>
                              </div>
                              <div className="flex justify-end gap-2">
                                {msg.proposedAction.confirmed ? (
                                  <button
                                    type="button"
                                    onClick={() => onNavigateInventory('stock-levels')}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-primary bg-surface text-primary hover:bg-surface-subtle font-label text-label-md cursor-pointer whitespace-nowrap"
                                  >
                                    <span
                                      className="material-symbols-outlined text-title-md"
                                      aria-hidden="true"
                                    >
                                      open_in_new
                                    </span>
                                    <span>View Draft in Inventory</span>
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    data-confirm-action={msg.proposedAction.id}
                                    onClick={() =>
                                      setConfirmModalState({ open: true, messageId: msg.id })
                                    }
                                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer whitespace-nowrap"
                                  >
                                    <span
                                      className="material-symbols-outlined text-title-md"
                                      aria-hidden="true"
                                    >
                                      check_circle
                                    </span>
                                    <span>{msg.proposedAction.ctaLabel}</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          )}

                          {/* Message Actions */}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleCopyMessage(msg)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer whitespace-nowrap"
                              >
                                <span
                                  className="material-symbols-outlined text-label-md"
                                  aria-hidden="true"
                                >
                                  content_copy
                                </span>
                                <span>Copy</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRegenerateMessage(msg)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer whitespace-nowrap"
                              >
                                <span
                                  className="material-symbols-outlined text-label-md"
                                  aria-hidden="true"
                                >
                                  refresh
                                </span>
                                <span>Regenerate</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveInsight(msg)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border bg-surface text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer whitespace-nowrap"
                              >
                                <span
                                  className="material-symbols-outlined text-label-md"
                                  aria-hidden="true"
                                >
                                  bookmark_add
                                </span>
                                <span>Save Insight</span>
                              </button>
                              {msg.showInventoryLink && (
                                <button
                                  type="button"
                                  onClick={() => onNavigateInventory('stock-levels')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border bg-surface text-primary hover:bg-surface-subtle font-label text-label-sm cursor-pointer whitespace-nowrap"
                                >
                                  <span
                                    className="material-symbols-outlined text-label-md"
                                    aria-hidden="true"
                                  >
                                    open_in_new
                                  </span>
                                  <span>Open Inventory</span>
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                aria-label="Helpful response"
                                aria-pressed={msg.feedback === 'up'}
                                onClick={() => handleRateMessage(msg.id, 'up')}
                                className={`inline-flex items-center justify-center w-8 h-8 rounded border cursor-pointer ${
                                  msg.feedback === 'up'
                                    ? 'border-primary bg-accent text-on-accent'
                                    : 'border-border bg-surface text-slate-warm hover:text-primary hover:bg-surface-subtle'
                                }`}
                              >
                                <span
                                  className="material-symbols-outlined text-label-md"
                                  aria-hidden="true"
                                >
                                  thumb_up
                                </span>
                              </button>
                              <button
                                type="button"
                                aria-label="Not helpful response"
                                aria-pressed={msg.feedback === 'down'}
                                onClick={() => handleRateMessage(msg.id, 'down')}
                                className={`inline-flex items-center justify-center w-8 h-8 rounded border cursor-pointer ${
                                  msg.feedback === 'down'
                                    ? 'border-error bg-error-container text-on-error-container'
                                    : 'border-border bg-surface text-slate-warm hover:text-error hover:bg-surface-subtle'
                                }`}
                              >
                                <span
                                  className="material-symbols-outlined text-label-md"
                                  aria-hidden="true"
                                >
                                  thumb_down
                                </span>
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Bottom Input Composer */}
              <div className="border-t border-border p-4 bg-background rounded-b-md flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-label text-label-sm text-slate-warm">Suggestions:</span>
                  {AI_QUICK_SUGGESTIONS.map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        setComposerText(item.prompt);
                        composerRef.current?.focus();
                      }}
                      className="px-2.5 py-1 rounded-full border border-border bg-surface hover:bg-surface-subtle font-label text-label-sm text-on-surface cursor-pointer whitespace-nowrap"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <div className="rounded-md border border-border bg-surface p-2.5 flex flex-col gap-2">
                  <textarea
                    id="chat-composer-input"
                    ref={composerRef}
                    rows={2}
                    value={composerText}
                    onChange={(e) => setComposerText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmitPrompt(composerText);
                      }
                    }}
                    aria-label="Ask MATJARIX AI Assistant"
                    placeholder="Ask MATJARIX about sales, inventory, orders, or product copy..."
                    className="w-full border-0 bg-transparent p-1 text-on-surface placeholder:text-slate-warm font-body text-body-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary rounded"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        id="attach-context-btn"
                        type="button"
                        aria-pressed={attachStoreData}
                        onClick={() => {
                          const next = !attachStoreData;
                          setAttachStoreData(next);
                          showToast(
                            next
                              ? `Attached ${storeStats.label} 30-day metrics`
                              : `Detached live ${storeStats.label} metrics snapshot`,
                          );
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded border font-label text-label-sm cursor-pointer ${
                          attachStoreData
                            ? 'border-primary bg-accent text-on-accent'
                            : 'border-border bg-background text-on-surface hover:bg-surface-subtle'
                        }`}
                      >
                        <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                          attach_file
                        </span>
                        <span>{attachStoreData ? 'Store Data Attached' : 'Attach Store Data'}</span>
                      </button>

                      <button
                        id="clear-composer-btn"
                        type="button"
                        onClick={() => {
                          setComposerText('');
                          composerRef.current?.focus();
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-border bg-background text-slate-warm hover:text-on-surface hover:bg-surface-subtle font-label text-label-sm cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                          backspace
                        </span>
                        <span>Clear</span>
                      </button>
                    </div>

                    <button
                      id="send-message-btn"
                      type="button"
                      onClick={() => handleSubmitPrompt(composerText)}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-md cursor-pointer"
                    >
                      <span>Send</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        send
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Right Panel: Commerce Context & Tools */}
            <aside
              id="context-panel"
              aria-label="Commerce Context and Tools"
              className={`fixed inset-y-0 right-0 z-50 w-80 bg-surface border-l border-border p-4 flex flex-col gap-4 transform lg:static lg:w-auto lg:rounded-md lg:border lg:z-auto transition-transform duration-surface-enter overflow-y-auto ${
                mobileContextOpen ? 'translate-x-0' : 'translate-x-full'
              } ${contextPanelVisible ? 'lg:translate-x-0 lg:flex' : 'lg:hidden'}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-headline text-title-md text-dark-navy">Commerce Context</h2>
                <button
                  id="close-context-drawer-btn"
                  type="button"
                  onClick={closeMobileSideDrawers}
                  aria-label="Close commerce context panel"
                  className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded border border-border text-on-surface hover:bg-surface-subtle cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              {/* Active Store Card */}
              <div className="rounded border border-border bg-background p-3 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-1.5">
                  <span className="font-label text-label-sm text-slate-warm uppercase">
                    Active Store
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-success-container text-on-success-container font-label text-label-sm whitespace-nowrap">
                    Live
                  </span>
                </div>
                <p id="context-store-name" className="font-headline text-title-md text-dark-navy">
                  {storeStats.label}
                </p>
                <p className="font-body text-body-sm text-slate-warm tabular-nums">
                  {storeStats.currency} · {storeStats.activeSkus} · {storeStats.orders30d}
                </p>
              </div>

              {/* Available Data Sources */}
              <div className="flex flex-col gap-1.5">
                <h3 className="font-label text-label-sm text-slate-warm uppercase">
                  Available Data Sources
                </h3>
                <ul className="divide-y divide-border rounded border border-border bg-surface">
                  {AI_DATA_SOURCES.map((source) => {
                    const pillClass =
                      source.tone === 'success'
                        ? 'bg-success-container text-on-success-container'
                        : source.tone === 'accent'
                          ? 'bg-accent text-on-accent'
                          : source.tone === 'warning'
                            ? 'bg-warning-container text-on-warning-container'
                            : 'bg-surface-subtle text-slate-warm';
                    return (
                      <li
                        key={source.id}
                        className="px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <span className="font-body text-body-sm text-on-surface">
                          {source.name}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-label text-label-sm whitespace-nowrap shrink-0 ${pillClass}`}
                        >
                          {source.statusLabel}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-label text-label-sm text-slate-warm uppercase">
                    Quick Actions
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      closeMobileSideDrawers();
                      setContentGenOpen(true);
                    }}
                    className="font-label text-label-sm text-primary hover:underline cursor-pointer"
                  >
                    Content Tool
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {AI_QUICK_ACTIONS.map((action) => (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => {
                        if (action.opensContentGenerator) {
                          closeMobileSideDrawers();
                          setContentGenOpen(true);
                        } else {
                          handleSubmitPrompt(`${action.label} for ${storeStats.label}`);
                        }
                      }}
                      className="text-left px-3 py-2 rounded border border-border bg-background hover:bg-surface-subtle flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="font-label text-label-md text-on-surface truncate">
                        {action.label}
                      </span>
                      <span
                        className="material-symbols-outlined text-title-md text-primary shrink-0"
                        aria-hidden="true"
                      >
                        {action.icon}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Insights */}
              <div className="flex flex-col gap-1.5">
                <h3 className="font-label text-label-sm text-slate-warm uppercase">
                  Recent Insights
                </h3>
                <ul id="recent-insights-list" className="flex flex-col gap-1.5">
                  {recentInsights.map((insight) => (
                    <li
                      key={insight.id}
                      className="rounded border border-border bg-background p-2.5"
                    >
                      <p className="font-label text-label-md text-dark-navy">{insight.title}</p>
                      <p className="font-body text-body-sm text-slate-warm">{insight.summary}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </section>
        </main>
      </div>

      {/* Modals */}
      <ActionConfirmModal
        open={confirmModalState.open}
        proposal={pendingProposal}
        onClose={() => setConfirmModalState({ open: false, messageId: null })}
        onConfirm={handleConfirmProposal}
      />

      <ContentGeneratorModal
        open={contentGenOpen}
        onClose={() => setContentGenOpen(false)}
        onRegenerateToast={() => showToast('Generated updated product title & description')}
        onSaveDraft={handleSaveGeneratedCopy}
      />

      <AiSettingsModal
        open={settingsOpen}
        preferences={preferences}
        onClose={() => setSettingsOpen(false)}
        onSave={(next) => {
          setPreferences(next);
          setSettingsOpen(false);
          showToast('AI Assistant preferences updated');
        }}
      />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          id="toast-banner"
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-dark-navy text-on-dark-navy px-4 py-2.5 rounded-md shadow-lg border border-dark-navy-muted flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-title-md text-accent" aria-hidden="true">
            check_circle
          </span>
          <span className="font-label text-label-md">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
