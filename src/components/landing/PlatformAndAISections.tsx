import React, { useState } from 'react';
import { AI_CAPABILITIES, PLATFORM_CAPABILITIES } from '../../data/matjarixData';
import type { AiTabKey, WorkspaceTabKey } from '../../types';

interface PlatformAndAISectionsProps {
  onSelectWorkspaceTab: (tab: WorkspaceTabKey) => void;
}

export const PlatformAndAISections: React.FC<PlatformAndAISectionsProps> = ({
  onSelectWorkspaceTab,
}) => {
  const [activeAiTab, setActiveAiTab] = useState<AiTabKey>('content');
  const [refinedMode, setRefinedMode] = useState(false);
  const [arabicMode, setArabicMode] = useState(false);
  const [appliedTabs, setAppliedTabs] = useState<Record<string, boolean>>({});

  const currentAi =
    AI_CAPABILITIES.find((item) => item.key === activeAiTab) ?? AI_CAPABILITIES[0];

  const handleTabSwitch = (key: AiTabKey) => {
    setActiveAiTab(key);
    setRefinedMode(false);
    setArabicMode(false);
  };

  const displayTitle = arabicMode ? currentAi.arabicTitle : currentAi.outputTitle;
  const displayDesc = arabicMode
    ? currentAi.arabicDescription
    : refinedMode
    ? currentAi.refinedDescription
    : currentAi.outputDescription;

  const isApplied = Boolean(appliedTabs[currentAi.key]);

  return (
    <>
      {/* 5. Platform Overview Section */}
      <section id="platform" className="py-12 lg:py-24 bg-surface border-b border-border">
        <div id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-dark-navy text-balance mb-4">
              Your Entire Commerce Operation, Connected.
            </h2>
            <p className="font-body text-body-md lg:text-body-lg text-slate-warm text-pretty">
              Replace disconnected tools and manual processes with a unified commerce management experience.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
            {PLATFORM_CAPABILITIES.map((cap) => (
              <a
                key={cap.id}
                href="#top"
                onClick={() => onSelectWorkspaceTab(cap.workspaceTab)}
                className={`h-full bg-background rounded-md p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-state-change flex flex-col gap-4 ${
                  cap.highlighted
                    ? 'border border-primary'
                    : 'border border-border hover:border-primary'
                }`}
              >
                <span
                  className={`inline-flex items-center justify-center w-10 h-10 rounded shrink-0 ${
                    cap.highlighted
                      ? 'bg-primary text-on-primary'
                      : 'bg-accent text-on-accent'
                  }`}
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    {cap.icon}
                  </span>
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-md text-on-surface">{cap.title}</h3>
                  <p className="font-body text-body-sm text-slate-warm">{cap.description}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* 6. AI Intelligence Section */}
      <section
        id="ai-intelligence"
        className="py-12 lg:py-24 bg-dark-navy text-on-dark-navy border-b border-dark-navy-muted"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left: Copy & 3 Capabilities */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div>
                <span className="inline-flex items-center gap-1 px-4 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm uppercase mb-4">
                  INTELLIGENCE BUILT INTO COMMERCE
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-dark-navy text-balance mb-4">
                  Move Beyond Manual Commerce Management.
                </h2>
                <p className="font-body text-body-md lg:text-body-lg text-accent text-pretty">
                  Bring AI-assisted intelligence into everyday business workflows, helping your team work more efficiently and make informed decisions.
                </p>
              </div>

              {/* 3 Interactive AI Capability Selectors */}
              <div className="flex flex-col gap-2" role="tablist" aria-label="AI Capabilities">
                {AI_CAPABILITIES.map((item) => {
                  const isSelected = activeAiTab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleTabSwitch(item.key)}
                      className={`text-left p-4 rounded-md bg-dark-navy-muted border flex items-start gap-4 transition-all duration-state-change cursor-pointer ${
                        isSelected
                          ? 'border-primary shadow-sm'
                          : 'border-secondary-text hover:border-accent'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-9 h-9 rounded shrink-0 ${
                          isSelected
                            ? 'bg-primary text-on-primary'
                            : 'bg-accent text-on-accent'
                        }`}
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {item.icon}
                        </span>
                      </span>
                      <div>
                        <div className="font-title text-title-md text-on-dark-navy">
                          {item.tabTitle}
                        </div>
                        <div className="font-body text-body-sm text-muted-text">
                          {item.tabDescription}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Realistic Dark AI Assistant Interface */}
            <div className="lg:col-span-7">
              <div className="bg-dark-navy-muted border border-secondary-text rounded-lg shadow-xl overflow-hidden">
                {/* Assistant Header */}
                <div className="px-6 py-4 border-b border-secondary-text bg-dark-navy flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-primary text-on-primary shrink-0">
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        auto_awesome
                      </span>
                    </span>
                    <div>
                      <div className="font-title text-title-md text-on-dark-navy">
                        MATJARIX AI Assistant
                      </div>
                      <div className="font-body text-body-sm text-muted-text">
                        Human-reviewed suggestions · Workspace connected
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-1 rounded-full bg-accent text-on-accent font-label text-label-sm whitespace-nowrap shrink-0">
                    {isApplied ? 'Applied' : 'Draft Mode'}
                  </span>
                </div>

                {/* Conversation & Generated Output */}
                <div className="p-6 flex flex-col gap-6">
                  {/* User Prompt Bubble */}
                  <div className="flex justify-end">
                    <div className="bg-primary text-on-primary rounded-md px-4 py-2 max-w-md">
                      <p className="font-body text-body-sm">{currentAi.prompt}</p>
                    </div>
                  </div>

                  {/* Assistant Response Card */}
                  <div className="bg-dark-navy border border-secondary-text rounded-md p-4 flex flex-col gap-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-accent uppercase">
                        {currentAi.badge}
                      </span>
                      <span className="font-mono text-mono-sm text-muted-text whitespace-nowrap shrink-0">
                        {currentAi.refCode}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2" dir={arabicMode ? 'rtl' : 'ltr'}>
                      <div className="font-title text-title-md text-on-dark-navy text-balance">
                        {displayTitle}
                      </div>
                      <p className="font-body text-body-sm text-muted-text">{displayDesc}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1" dir="ltr">
                        <div className="bg-dark-navy-muted border border-secondary-text rounded p-2">
                          <div className="font-label text-label-sm text-muted-text">
                            {currentAi.stat1Label}
                          </div>
                          <div className="font-label text-label-md text-on-dark-navy tabular-nums">
                            {currentAi.stat1Value}
                          </div>
                        </div>
                        <div className="bg-dark-navy-muted border border-secondary-text rounded p-2">
                          <div className="font-label text-label-sm text-muted-text">
                            {currentAi.stat2Label}
                          </div>
                          <div className="font-label text-label-md text-on-dark-navy tabular-nums">
                            {currentAi.stat2Value}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Suggested Actions (Human-in-the-loop) */}
                    <div className="pt-2 border-t border-secondary-text flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setArabicMode(false);
                            setRefinedMode((prev) => !prev);
                          }}
                          className={`px-2 py-1 rounded border font-label text-label-sm transition-colors cursor-pointer ${
                            refinedMode && !arabicMode
                              ? 'bg-accent text-on-accent border-accent'
                              : 'bg-dark-navy-muted border-secondary-text text-on-dark-navy hover:border-accent'
                          }`}
                        >
                          {currentAi.action1Label}
                        </button>
                        <button
                          type="button"
                          onClick={() => setArabicMode((prev) => !prev)}
                          className={`px-2 py-1 rounded border font-label text-label-sm transition-colors cursor-pointer ${
                            arabicMode
                              ? 'bg-accent text-on-accent border-accent'
                              : 'bg-dark-navy-muted border-secondary-text text-on-dark-navy hover:border-accent'
                          }`}
                        >
                          {currentAi.action2Label}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setAppliedTabs((prev) => ({
                            ...prev,
                            [currentAi.key]: true,
                          }))
                        }
                        className="inline-flex items-center gap-1 px-4 py-1 rounded bg-primary text-on-primary hover:bg-primary-hover font-label text-label-sm transition-colors duration-state-change cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                          {isApplied ? 'task_alt' : 'check'}
                        </span>
                        <span>{isApplied ? 'Applied to Workspace' : 'Review & Apply'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
