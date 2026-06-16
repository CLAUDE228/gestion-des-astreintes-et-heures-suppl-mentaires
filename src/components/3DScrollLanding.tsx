import React, { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, useSpring } from "motion/react";
import { Radar, IconContainer } from "./ui/radar-effect";
import { ArrowDown, Clock, ShieldAlert, CheckCircle, TrendingUp, Calendar, FileText, Coins, ClipboardList, FileUp, Calculator } from "lucide-react";

interface LandingProps {
  onEnterApp: () => void;
}

export default function ThreeDScrollLanding({ onEnterApp }: LandingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Track scroll inside our premium long container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  // Create spring-based smooth scroll values to guarantee buttery transitions
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // Transform layers for the 3D scroll effect
  // Layer 1 Hero Fades or zooms out
  const heroOpacity = useTransform(smoothProgress, [0, 0.4], [1, 0]);
  const heroScale = useTransform(smoothProgress, [0, 0.4], [1, 0.85]);
  const heroY = useTransform(smoothProgress, [0, 0.4], [0, -100]);

  // Layer 2 Radar 3D rotates and translates
  const radarOpacity = useTransform(smoothProgress, [0.2, 0.45, 0.75], [0, 1, 0]);
  const radarScale = useTransform(smoothProgress, [0.2, 0.45], [0.8, 1]);
  const radarRotateX = useTransform(smoothProgress, [0.2, 0.5, 0.75], [30, 0, -25]);
  const radarTranslateZ = useTransform(smoothProgress, [0.2, 0.5], [-200, 0]);

  // Layer 3 Features and call to action fade in
  const ctaOpacity = useTransform(smoothProgress, [0.65, 0.9], [0, 1]);
  const ctaScale = useTransform(smoothProgress, [0.65, 0.9], [0.9, 1]);
  const ctaRotateX = useTransform(smoothProgress, [0.65, 0.9], [25, 0]);

  // Handle a pulse indicator click to scroll down
  const handleScrollDown = () => {
    if (containerRef.current) {
      const targetHeight = window.innerHeight * 0.9;
      window.scrollTo({
        top: targetHeight,
        behavior: "smooth"
      });
    }
  };

  const handleScrollToCTA = () => {
    if (containerRef.current) {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth"
      });
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-slate-950 text-white select-none"
      style={{ minHeight: "260vh" }}
    >
      {/* Dynamic Scroll Progress Bar - Smooth Scroll DOWN visual highlight */}
      <div className="fixed top-0 left-0 w-full h-1 bg-slate-900 z-50">
        <motion.div
          className="h-full bg-gradient-to-r from-sky-500 via-indigo-500 to-sky-400 shadow-[0_0_12px_rgba(14,165,233,0.8)]"
          style={{ width: useTransform(smoothProgress, [0, 1], ["0%", "100%"]) }}
        />
      </div>

      {/* FIXED VIEWPORT FOR 3D PERSPECTIVE ANIMATION */}
      <div className="sticky top-0 w-full h-screen overflow-hidden flex flex-col justify-between py-6 z-10">
        
        {/* TOP STATUS NAVIGATION BAR */}
        <div className="px-6 md:px-12 flex justify-between items-center w-full max-w-7xl mx-auto z-40">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-sky-500 rounded-full animate-ping" />
            <span className="font-mono text-xs tracking-wider text-sky-400 font-bold uppercase">
              Système Actif • Surveillance 24/7
            </span>
          </div>
          <button
            onClick={onEnterApp}
            className="px-4 py-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 hover:bg-sky-500/20 text-xs font-semibold tracking-wide text-sky-300 transition duration-300 active:scale-95 cursor-pointer"
          >
            Sauter l'intro →
          </button>
        </div>

        {/* PERSPECTIVE WRAPPER CARD */}
        <div 
          className="flex-grow flex items-center justify-center relative w-full h-full max-w-7xl mx-auto px-4"
          style={{ perspective: "1200px" }}
        >
          {/* ================= STAGE 1: HERO CONTAINER ================= */}
          <motion.div
            style={{
              opacity: heroOpacity,
              scale: heroScale,
              y: heroY,
            }}
            className="absolute flex flex-col items-center text-center space-y-6 max-w-3xl pointer-events-auto"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-xs text-slate-300">
              <Clock size={14} className="text-sky-400" />
              <span>Souveraineté des temps de travail & astreintes</span>
            </div>

            <h1 className="text-4xl md:text-7xl font-sans tracking-tighter font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-slate-100 via-slate-100 to-slate-400">
              ASTREINTES & <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-400 drop-shadow-md">
                HEURES SUP'
              </span>
            </h1>

            <p className="text-slate-400 text-sm md:text-lg max-w-2xl leading-relaxed font-sans font-normal">
              Contrôlez et validez en toute simplicité le temps passé en astreinte critique et les heures supplémentaires effectuées, à travers un portail moderne et sécurisé.
            </p>

            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <button
                onClick={handleScrollDown}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 hover:from-sky-400 hover:to-indigo-400 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-sky-500/15 duration-300 hover:scale-[1.03] active:scale-98 transition flex items-center gap-2 cursor-pointer"
              >
                Découvrir l'infrastructure <ArrowDown size={16} className="animate-bounce" />
              </button>
              <button
                onClick={onEnterApp}
                className="px-6 py-3 rounded-xl border border-slate-800 bg-slate-900 hover:bg-slate-800/80 text-sm text-slate-200 transition active:scale-98 cursor-pointer"
              >
                Accéder à l'application
              </button>
            </div>
          </motion.div>

          {/* ================= STAGE 2: RADAR & METRICS (3D perspektive) ================= */}
          <motion.div
            style={{
              opacity: radarOpacity,
              scale: radarScale,
              rotateX: radarRotateX,
              z: radarTranslateZ,
              transformStyle: "preserve-3d"
            }}
            className="absolute w-full max-w-3xl h-96 flex flex-col items-center justify-center pointer-events-none"
          >
            {/* Background 3D panel grid reflection */}
            <div className="absolute inset-0 bg-slate-900/40 border border-slate-800/80 rounded-3xl backdrop-blur-md -z-10 shadow-2xl" />

            <div className="absolute top-6 left-6 font-mono text-[10px] tracking-widest text-sky-500/70 uppercase">
              Faisceau radar d'état d'astreinte
            </div>

            <div className="absolute top-6 right-6 flex items-center gap-1.5 text-xs text-slate-400">
              <div className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse" />
              <span>Fréquence: 56Hz</span>
            </div>

            {/* Core Radar effect integrated exactly here! */}
            <div className="relative flex h-full w-full flex-col items-center justify-center space-y-4 scale-90 md:scale-100">
              
              {/* Row 1 orbiting items */}
              <div className="mx-auto w-full max-w-2xl px-6">
                <div className="flex w-full items-center justify-between">
                  <IconContainer
                    text="Surveillance Serveurs"
                    delay={0.1}
                    icon={<FileText className="h-6 w-6 text-slate-400" />}
                  />
                  <IconContainer
                    delay={0.2}
                    text="Support N2"
                    icon={<Coins className="h-6 w-6 text-slate-400" />}
                  />
                  <IconContainer
                    text="Rapports d'incident"
                    delay={0.3}
                    icon={<ClipboardList className="h-6 w-6 text-slate-400" />}
                  />
                </div>
              </div>

              {/* Row 2 orbiting items */}
              <div className="mx-auto w-full max-w-lg px-8">
                <div className="flex w-full items-center justify-between">
                  <IconContainer
                    text="Dépannage Réseau"
                    delay={0.4}
                    icon={<FileText className="h-6 w-6 text-slate-400" />}
                  />
                  <IconContainer
                    text="Validation RH"
                    delay={0.5}
                    icon={<FileUp className="h-6 w-6 text-slate-400" />}
                  />
                </div>
              </div>

              {/* Row 3 orbiting items */}
              <div className="mx-auto w-full max-w-2xl px-6">
                <div className="flex w-full items-center justify-between">
                  <IconContainer
                    delay={0.6}
                    text="Heures de Nuit"
                    icon={<FileText className="h-6 w-6 text-slate-400" />}
                  />
                  <IconContainer
                    delay={0.7}
                    text="Calcul des Majors"
                    icon={<Calculator className="h-6 w-6 text-slate-400" />}
                  />
                </div>
              </div>

              {/* Embedded active radar */}
              <Radar className="absolute -bottom-10" />
            </div>

            <div className="absolute bottom-4 text-center cursor-pointer pointer-events-auto" onClick={handleScrollToCTA}>
              <p className="text-[11px] font-mono uppercase tracking-widest text-slate-500 hover:text-sky-400 transition animate-pulse">
                SCROLLEZ EN CONTINU POUR POURSUIVRE L'EXPLORATION • CLIQUEZ ICI
              </p>
            </div>
          </motion.div>

          {/* ================= STAGE 3: CALL TO ACTION & HIGHLIGHTS ================= */}
          <motion.div
            style={{
              opacity: ctaOpacity,
              scale: ctaScale,
              rotateX: ctaRotateX,
            }}
            className="absolute flex flex-col items-center text-center space-y-6 max-w-3xl pointer-events-auto px-4"
          >
            <div className="p-3 bg-sky-500/10 border border-sky-500/20 text-sky-400 rounded-full">
              <CheckCircle size={32} className="animate-pulse" />
            </div>

            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">
              Prenez le contrôle des astreintes
            </h2>
            
            <p className="text-slate-400 text-sm md:text-base max-w-xl leading-relaxed">
              La plateforme calcule les majorations d'heures de nuit, de week-end et jours fériés avec des graphiques d'analyse clairs. Simplifiez le processus collaborateur-validateur en quelques clics.
            </p>

            {/* Bullet Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full text-left max-w-2xl mt-4">
              <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl flex items-start gap-2.5">
                <Calendar className="text-sky-400 shrink-0 mt-0.5" size={16} />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Plannings clairs</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Vue d'ensemble des astreintes et passations.</p>
                </div>
              </div>
              <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl flex items-start gap-2.5">
                <TrendingUp className="text-sky-400 shrink-0 mt-0.5" size={16} />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Statistiques RH</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Cumul total des heures pour chaque membre d'équipe.</p>
                </div>
              </div>
              <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-xl flex items-start gap-2.5">
                <ShieldAlert className="text-sky-400 shrink-0 mt-0.5" size={16} />
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Validation Agile</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Validation immédiate avec commentaires motivés.</p>
                </div>
              </div>
            </div>

            <div className="pt-6">
              <button
                onClick={onEnterApp}
                className="px-8 py-4 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-slate-950 font-extrabold text-sm tracking-wide shadow-xl shadow-sky-500/20 active:scale-95 hover:scale-[1.02] cursor-pointer transition-all uppercase duration-300"
              >
                Ouvrir mon tableau de bord →
              </button>
            </div>
          </motion.div>

        </div>

        {/* BOTTOM NAVIGATION / INDICATOR FOOTER */}
        <div className="px-6 md:px-12 flex flex-col md:flex-row justify-between items-center w-full max-w-7xl mx-auto z-40 text-xs text-slate-500 mt-2">
          <span>Astreintes & Heures Supplémentaires © 2026</span>
          <div className="flex gap-4 mt-2 md:mt-0 font-mono text-[10px]">
            <span>X: ROTATE_PERSPECTIVE</span>
            <span>Y: SMOOTH_SCROLL_3D</span>
          </div>
        </div>

      </div>

      {/* Floating vertical progress lines in the background representing smooth scroll progress ticks */}
      <div className="absolute inset-y-0 left-12 w-px bg-slate-900 z-1 pointer-events-none opacity-20">
        <motion.div 
          className="w-full bg-sky-500" 
          style={{ 
            height: useTransform(smoothProgress, [0, 1], ["0%", "100%"]),
            boxShadow: "0 0 10px #0ea5e9"
          }} 
        />
      </div>
      <div className="absolute inset-y-0 right-12 w-px bg-slate-900 z-1 pointer-events-none opacity-20">
        <motion.div 
          className="w-full bg-sky-500" 
          style={{ 
            height: useTransform(smoothProgress, [0, 1], ["0%", "100%"]),
            boxShadow: "0 0 10px #0ea5e9"
          }} 
        />
      </div>
    </div>
  );
}
