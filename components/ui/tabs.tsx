"use client";

import React, { createContext, useContext, useState } from "react";

interface TabsContextValue {
  activeTab: string | undefined;
  setActiveTab: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

interface TabsProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function Tabs({ value, defaultValue, onValueChange, children, className }: TabsProps) {
  const [internalTab, setInternalTab] = useState<string | undefined>(value ?? defaultValue);
  const isControlled = value !== undefined;
  const activeTab = isControlled ? value : internalTab;

  const setActiveTab = (next: string) => {
    if (!isControlled) {
      setInternalTab(next);
    }
    onValueChange?.(next);
  };

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
}

export function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={`flex items-center ${className || ''}`}>{children}</div>;
}

export function TabsTrigger({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  const context = useContext(TabsContext);
  const isActive = context?.activeTab === value;
  
  return (
    <button
      type="button"
      onClick={() => context?.setActiveTab(value)}
      className={`${className || ''} ${isActive ? 'bg-brand-purple text-white' : 'text-white/60 hover:text-white'}`}
      data-state={isActive ? 'active' : 'inactive'}
    >
      {children}
    </button>
  );
}

export function TabsContent({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  const context = useContext(TabsContext);
  if (context?.activeTab !== value) return null;
  return <div className={className}>{children}</div>;
}
