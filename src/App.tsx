/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { AppState, Astreinte, Overtime, SlideshowImage } from "./types";
import SlideshowBackground from "./components/SlideshowBackground";
import AstreinteManager from "./components/AstreinteManager";
import OvertimeTracker from "./components/OvertimeTracker";
import ThreeDScrollLanding from "./components/3DScrollLanding";
import {
  Calendar,
  Clock,
  Briefcase,
  Sliders,
  ShieldCheck,
  UserCheck,
  RotateCcw,
  Sparkles,
  RefreshCw,
  Home
} from "lucide-react";

export default function App() {
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState<"summary" | "astreintes" | "overtime">("summary");
  const [isManager, setIsManager] = useState(true); // default to manager for full visual visibility
  const [appState, setAppState] = useState<AppState>({
    astreintes: [],
    overtime: [],
    slideshowImages: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fetch initial state from full stack REST API
  const fetchState = async () => {
    try {
      const res = await fetch("/api/state");
      if (res.ok) {
        const data = await res.json();
        setAppState(data);
      }
    } catch (err) {
      console.error("Failed to load backend state", err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  // API handlers with optimistic updates or reload
  const handleCreateAstreinte = async (data: Omit<Astreinte, "id">) => {
    try {
      const res = await fetch("/api/astreintes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Error creating astreinte", err);
    }
  };

  const handleUpdateAstreinte = async (id: string, data: Partial<Astreinte>) => {
    try {
      const res = await fetch(`/api/astreintes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Error updating astreinte", err);
    }
  };

  const handleDeleteAstreinte = async (id: string) => {
    try {
      const res = await fetch(`/api/astreintes/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Error deleting astreinte", err);
    }
  };

  const handleCreateOvertime = async (data: Omit<Overtime, "id" | "status">) => {
    try {
      const res = await fetch("/api/overtime", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Error creating overtime claim", err);
    }
  };

  const handleUpdateOvertime = async (id: string, data: Partial<Overtime>) => {
    try {
      const res = await fetch(`/api/overtime/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Error updating overtime claim", err);
    }
  };

  const handleDeleteOvertime = async (id: string) => {
    try {
      const res = await fetch(`/api/overtime/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Error deleting overtime", err);
    }
  };

  const handleUploadImage = async (base64: string, title: string) => {
    try {
      const res = await fetch("/api/images/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base64, title })
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Error uploading image", err);
    }
  };

  const handleResetImages = async () => {
    try {
      const res = await fetch("/api/images/reset", {
        method: "POST"
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Error resetting slideshow images", err);
    }
  };

  const handleDeleteImage = async (id: string) => {
    try {
      const res = await fetch(`/api/images/${id}`, {
        method: "DELETE"
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error("Error deleting image", err);
    }
  };

  const handleManualSync = () => {
    setIsRefreshing(true);
    fetchState();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen w-full bg-slate-950 flex flex-col items-center justify-center text-slate-100">
        <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="font-mono text-xs tracking-wider uppercase text-slate-400">
          Démarrage de l'infrastructure d'astreinte...
        </p>
      </div>
    );
  }

  // If the user hasn't skipped or completed the gorgeous introductory 3D landing, render it!
  if (showLanding) {
    return <ThreeDScrollLanding onEnterApp={() => setShowLanding(false)} />;
  }

  // Filter calculation values for quick metrics
  const activeAstreinte = appState.astreintes.find(a => a.status === "active");

  return (
    <div className="min-h-screen relative bg-slate-950 text-slate-100 font-sans selection:bg-sky-500/30 overflow-x-hidden">
      
      {/* Background slideshow controller */}
      <SlideshowBackground
        images={appState.slideshowImages}
        onUpload={handleUploadImage}
        onDeleteImage={handleDeleteImage}
        onResetImages={handleResetImages}
      />

      {/* Main glassmorphic scrollable workspace panel */}
      <div className="relative z-10 w-full min-h-screen flex flex-col justify-between">
        
        {/* HEADER BAR */}
        <header className="border-b border-white/5 bg-slate-950/70 backdrop-blur-lg sticky top-0 z-40 w-full">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            
            <div className="flex items-center gap-3">
              <div 
                className="p-2 bg-gradient-to-tr from-sky-500 to-indigo-500 text-slate-950 rounded-xl cursor-pointer hover:rotate-6 transition-all shadow-md shadow-sky-500/10"
                onClick={() => setShowLanding(true)}
                title="Retourner à la page d'accueil 3D"
              >
                <Clock className="w-5 h-5 font-bold" />
              </div>
              <div>
                <h1 className="text-sm md:text-base font-bold tracking-tight text-white flex items-center gap-2">
                  <span>Astreintes & Heures Sup'</span>
                </h1>
                <p className="text-[10px] text-sky-400 font-mono tracking-widest uppercase">
                  Portail Interne Entreprise
                </p>
              </div>
            </div>

            {/* Toggle employee vs manager, reload database */}
            <div className="flex items-center gap-3">
              
              {/* Sync Button */}
              <button
                onClick={handleManualSync}
                className="p-2 rounded-xl border border-white/5 bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-sky-400 transition cursor-pointer active:scale-95 shrink-0"
                title="Synchroniser les données"
              >
                <RefreshCw size={14} className={isRefreshing ? "animate-spin text-sky-400" : ""} />
              </button>

              {/* View Landing Trigger */}
              <button
                onClick={() => setShowLanding(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-white/5 bg-slate-900/60 hover:bg-slate-800 text-slate-300 hover:text-sky-400 transition cursor-pointer"
              >
                <Home size={13} />
                <span>Page d'accueil 3D</span>
              </button>

              {/* Role select switcher */}
              <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 border border-slate-850 rounded-xl">
                <button
                  onClick={() => setIsManager(false)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    !isManager ? "bg-sky-500 text-slate-950 shadow-md" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <UserCheck size={12} />
                  <span className="hidden md:inline">Salarié</span>
                </button>
                <button
                  onClick={() => setIsManager(true)}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isManager ? "bg-sky-500 text-slate-950 shadow-md" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <ShieldCheck size={12} />
                  <span className="hidden md:inline">Manager / RH</span>
                </button>
              </div>

            </div>

          </div>
        </header>

        {/* WORKSPACE AREA */}
        <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 z-10">
          
          {/* Workspace Tabs Navigation */}
          <div className="flex overflow-x-auto gap-2 border-b border-slate-800/60 pb-3 mb-6 scrollbar-none">
            <button
              onClick={() => setActiveTab("summary")}
              className={`px-4.5 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition cursor-pointer select-none shrink-0 flex items-center gap-2 border ${
                activeTab === "summary"
                  ? "bg-slate-900/90 text-sky-400 border-sky-500/30 shadow-lg"
                  : "bg-slate-950/30 text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              <Sliders size={13} />
              Tableau de Bord
            </button>
            
            <button
              onClick={() => setActiveTab("astreintes")}
              className={`px-4.5 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition cursor-pointer select-none shrink-0 flex items-center gap-2 border ${
                activeTab === "astreintes"
                  ? "bg-slate-900/90 text-sky-400 border-sky-500/30 shadow-lg"
                  : "bg-slate-950/30 text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              <Calendar size={13} />
              Astreintes ({appState.astreintes.length})
            </button>

            <button
              onClick={() => setActiveTab("overtime")}
              className={`px-4.5 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase transition cursor-pointer select-none shrink-0 flex items-center gap-2 border ${
                activeTab === "overtime"
                  ? "bg-slate-900/90 text-sky-400 border-sky-500/30 shadow-lg"
                  : "bg-slate-950/30 text-slate-400 border-transparent hover:text-slate-200 hover:bg-slate-900/40"
              }`}
            >
              <Briefcase size={13} />
              Heures Supplémentaires ({appState.overtime.length})
            </button>
          </div>

          {/* ACTIVE VIEW CARD */}
          <section id="workspace-active-section" className="transition-all duration-300">
            
            {/* VIEW 1: SUMMARY GRAPHICS & QUICK ACTION INDEX */}
            {activeTab === "summary" && (
              <div className="space-y-6">
                
                {/* Greeting banner with active status reminder */}
                <div className="p-6 md:p-8 rounded-3xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md relative overflow-hidden shadow-xl glass-panel">
                  {/* Subtle decorative glowing corner */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-2xl" />
                  
                  <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-sky-500/10 border border-sky-500/20 text-sky-300 rounded-full text-[10px] font-bold tracking-wide uppercase">
                        <Sparkles size={11} className="animate-spin-slow" />
                        <span>Efficacité & Respect légal</span>
                      </div>
                      <h2 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight mt-3">
                        Bonjour, <span className="text-sky-400">{isManager ? "Responsable RH" : "Collaborateur"}</span>
                      </h2>
                      <p className="text-xs md:text-sm text-slate-400 mt-1 max-w-xl">
                        Bienvenue dans votre outil légal d'enregistrement des temps de garde et récupérations. 
                        Vous opérez actuellement avec les droits de <strong>{isManager ? "Validation Globale" : "Déclaration Individuelle"}</strong>.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      <button
                        onClick={() => setActiveTab("astreintes")}
                        className="px-4.5 py-2.5 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs font-semibold transition active:scale-95 cursor-pointer text-slate-200"
                      >
                        Consulter les astreintes
                      </button>
                      <button
                        onClick={() => setActiveTab("overtime")}
                        className="px-4.5 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 rounded-xl text-xs text-slate-950 font-bold transition active:scale-95 cursor-pointer shadow-lg shadow-sky-500/10"
                      >
                        Nouvelle déclaration
                      </button>
                    </div>
                  </div>
                </div>

                {/* Grid stats overview shortcuts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Astreinte status mini highlights */}
                  <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800 backdrop-blur-md glass-panel">
                    <h3 className="font-mono text-xs font-bold text-slate-300 tracking-wider uppercase mb-4">
                      Aperçu Astreintes
                    </h3>
                    
                    {activeAstreinte ? (
                      <div className="p-4 rounded-xl bg-sky-500/[0.03] border border-sky-500/20">
                        <div className="flex items-center gap-3">
                          <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse" />
                          <span className="text-sky-400 font-mono text-xs font-bold">ACTUELLEMENT EN GARDE</span>
                        </div>
                        <h4 className="text-lg font-bold text-slate-200 mt-2">{activeAstreinte.employee}</h4>
                        <p className="text-xs text-slate-400 mt-1">
                          Consignes actées : {activeAstreinte.notes || "Aucune consigne"}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic py-4"> Aucune astreinte en cours actuellement. </p>
                    )}

                    <div className="mt-4 pt-4 border-t border-slate-850/60 flex justify-between text-xs">
                      <span className="text-slate-400">Total planifiées :</span>
                      <span className="font-mono font-bold text-slate-200">{appState.astreintes.length}</span>
                    </div>
                  </div>

                  {/* Overtime approval highlights */}
                  <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-800 backdrop-blur-md glass-panel">
                    <h3 className="font-mono text-xs font-bold text-slate-300 tracking-wider uppercase mb-4">
                      Aperçu Heures Supplémentaires
                    </h3>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Heures validées par RH :</span>
                        <span className="font-mono font-bold text-sky-400">
                          {appState.overtime.filter(o => o.status === "approved").reduce((sum, item) => sum + item.hours, 0)} h
                        </span>
                      </div>
                      
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">En attente d'approbation :</span>
                        <span className="font-mono font-bold text-amber-400">
                          {appState.overtime.filter(o => o.status === "pending").reduce((sum, item) => sum + item.hours, 0)} h
                        </span>
                      </div>

                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-400">Déclarations rejetées :</span>
                        <span className="font-mono font-bold text-slate-400">
                          {appState.overtime.filter(o => o.status === "rejected").reduce((sum, item) => sum + item.hours, 0)} h
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-850/60 text-center">
                      <button
                        onClick={() => setActiveTab("overtime")}
                        className="text-xs font-semibold text-sky-400 hover:text-sky-300 transition"
                      >
                        Consulter et valider les relevés →
                      </button>
                    </div>
                  </div>

                </div>

                {/* Detailed graphs matching thematic color styles */}
                <OvertimeTracker
                  overtime={appState.overtime}
                  onCreate={handleCreateOvertime}
                  onUpdate={handleUpdateOvertime}
                  onDelete={handleDeleteOvertime}
                  isManager={isManager}
                />

              </div>
            )}

            {/* VIEW 2: FULL ASTREINTES PLANNER */}
            {activeTab === "astreintes" && (
              <AstreinteManager
                astreintes={appState.astreintes}
                onCreate={handleCreateAstreinte}
                onUpdate={handleUpdateAstreinte}
                onDelete={handleDeleteAstreinte}
              />
            )}

            {/* VIEW 3: FULL OVERTIME SHEET */}
            {activeTab === "overtime" && (
              <OvertimeTracker
                overtime={appState.overtime}
                onCreate={handleCreateOvertime}
                onUpdate={handleUpdateOvertime}
                onDelete={handleDeleteOvertime}
                isManager={isManager}
              />
            )}

          </section>

        </main>

        {/* COMPREHENSIVE STATUS BAR & INFO FOOTER */}
        <footer className="border-t border-white/5 bg-slate-950/80 backdrop-blur-md py-6 text-xs text-slate-500">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <span>Portail de Gestion Interne des Astreintes</span>
              <span className="mx-2">•</span>
              <span className="text-slate-400">Statut : Serveur Cloud Opérationnel</span>
            </div>
            <div className="flex gap-4 font-mono text-[10px]">
              <span>Base: SQLite (Local JSON)</span>
              <span>Rôle Actif : {isManager ? "ADMINISTRATEUR (RH)" : "COLLABORATEUR (STANDARD)"}</span>
            </div>
          </div>
        </footer>

      </div>
    </div>
  );
}
