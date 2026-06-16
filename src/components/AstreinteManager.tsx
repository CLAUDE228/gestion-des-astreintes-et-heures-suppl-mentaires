import React, { useState } from "react";
import { Astreinte } from "../types";
import { Plus, Calendar, Clock, User, FileText, CheckCircle2, ChevronRight, AlertCircle, Trash2 } from "lucide-react";
import { motion } from "motion/react";

interface AstreinteManagerProps {
  astreintes: Astreinte[];
  onCreate: (data: Omit<Astreinte, "id">) => Promise<void>;
  onUpdate: (id: string, data: Partial<Astreinte>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export default function AstreinteManager({
  astreintes,
  onCreate,
  onUpdate,
  onDelete
}: AstreinteManagerProps) {
  const [employee, setEmployee] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [notes, setNotes] = useState("");
  const [status, setStatus] = useState<"active" | "incoming" | "completed">("incoming");
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee || !startDate || !endDate) {
      alert("Veuillez remplir tous les champs obligatoires (Collaborateur, Début, Fin).");
      return;
    }
    setIsSubmitting(true);
    await onCreate({
      employee,
      startDate,
      endDate,
      status,
      notes
    });
    // Reset form
    setEmployee("");
    setStartDate("");
    setEndDate("");
    setNotes("");
    setStatus("incoming");
    setShowAddForm(false);
    setIsSubmitting(false);
  };

  // Find active astreinte if any
  const activeShift = astreintes.find((a) => a.status === "active");

  const getStatusBadge = (s: Astreinte["status"]) => {
    switch (s) {
      case "active":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wider bg-sky-500/20 text-sky-400 border border-sky-500/40 animate-pulse">
            ● EN COURS
          </span>
        );
      case "incoming":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wider bg-sky-500/20 text-sky-400 border border-sky-500/30">
            ⊙ PROGRAMMÉE
          </span>
        );
      case "completed":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono tracking-wider bg-slate-800 text-slate-400 border border-slate-700">
            ✓ TERMINÉE
          </span>
        );
    }
  };

  const formatDateFrench = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("fr-FR", {
        weekday: "short",
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Active duty banner alert */}
      {activeShift ? (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-gradient-to-r from-sky-950/40 via-slate-900/95 to-indigo-950/40 border border-sky-500/30 shadow-xl backdrop-blur-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-panel"
        >
          <div className="flex items-center gap-4">
            <div className="p-3.5 bg-sky-500/10 border border-sky-500/20 rounded-2xl text-sky-400 shrink-0">
              <Clock className="w-6 h-6 animate-spin-slow" style={{ animationDuration: "12s" }} />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs font-bold text-sky-400 tracking-widest uppercase">
                  Astreinte Actuelle
                </span>
                <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
              </div>
              <h3 className="text-xl font-bold text-slate-100 mt-1">{activeShift.employee}</h3>
              <p className="text-xs text-slate-400 mt-1 flex items-center gap-2">
                <Calendar size={13} /> du <strong>{formatDateFrench(activeShift.startDate)}</strong> au <strong>{formatDateFrench(activeShift.endDate)}</strong>
              </p>
              {activeShift.notes && (
                <p className="text-xs text-sky-300/80 bg-sky-500/10 border border-sky-500/10 rounded-sm p-1.5 mt-2 italic">
                  "{activeShift.notes}"
                </p>
              )}
            </div>
          </div>
          <div className="shrink-0">
            <button
              onClick={() => onUpdate(activeShift.id, { status: "completed" })}
              className="text-xs font-bold px-4 py-2 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/30 rounded-lg cursor-pointer transition active:scale-95"
            >
              Urgences terminées ? Clôturer
            </button>
          </div>
        </motion.div>
      ) : (
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md flex items-center gap-4 text-slate-400">
          <AlertCircle size={20} className="text-amber-500" />
          <div className="text-sm">
            Aucun collaborateur n'est actuellement en astreinte active. Les déclenchements critiques nécessitent de programmer une astreinte ci-dessous.
          </div>
        </div>
      )}

      {/* Main Container */}
      <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl shadow-xl backdrop-blur-md overflow-hidden glass-panel">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Calendar className="text-sky-400" size={20} />
              <span>Suivi & Affectation des Astreintes</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Gérez le calendrier des astreintes réseau, applicatives et sécurité de vos techniciens d'interventions.
            </p>
          </div>

          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-slate-950 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
          >
            <Plus size={14} />
            Planifier une Astreinte
          </button>
        </div>

        {/* Form Container */}
        {showAddForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="p-6 border-b border-slate-800 bg-slate-950/40 text-slate-200"
          >
            <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
              <h3 className="text-sm font-bold text-sky-400 uppercase tracking-wider mb-2">
                Programmer un nouveau créneau d'astreinte
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-semibold">Collaborateur (Nom Prénom) *</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 text-slate-500" size={15} />
                    <input
                      type="text"
                      required
                      placeholder="Ex: Jean-Paul Gautier"
                      value={employee}
                      onChange={(e) => setEmployee(e.target.value)}
                      className="w-full text-xs pl-9 pr-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500 duration-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-semibold">Statut initial</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500 duration-200"
                  >
                    <option value="incoming">Programmée (À venir)</option>
                    <option value="active">Active (En cours)</option>
                    <option value="completed">Terminée</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-semibold">Date & Heure de début *</label>
                  <input
                    type="datetime-local"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500 duration-200"
                  />
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1 font-semibold">Date & Heure de fin *</label>
                  <input
                    type="datetime-local"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500 duration-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1 font-semibold">Notes & Consignes d'urgence (Optionnel)</label>
                <div className="relative">
                  <FileText className="absolute left-3 top-2.5 text-slate-500" size={15} />
                  <textarea
                    rows={2}
                    placeholder="Ex: Astreinte serveur critique Niveau 1. Numéro de d'urgence d'escalade : 06 12..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full text-xs pl-9 pr-3 py-2 bg-slate-900 border border-slate-700/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500 duration-200"
                  />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs transition text-slate-300 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-slate-950 rounded-lg text-xs font-bold transition cursor-pointer"
                >
                  {isSubmitting ? "Création..." : "Confirmer la planification"}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* On-call timesheet listing */}
        <div className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
                  <th className="py-3 px-4 font-semibold">Collaborateur</th>
                  <th className="py-3 px-4 font-semibold">Période</th>
                  <th className="py-3 px-4 font-semibold">Statut</th>
                  <th className="py-3 px-4 font-semibold">Détails / Consignes</th>
                  <th className="py-3 px-4 text-center font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {astreintes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500 italic">
                      Aucune astreinte répertoriée. Utilisez le bouton ci-dessus pour planifier.
                    </td>
                  </tr>
                ) : (
                  [...astreintes].reverse().map((a) => (
                    <tr
                      key={a.id}
                      className={`hover:bg-slate-900/35 transition ${
                        a.status === "active" ? "bg-emerald-500/[0.02]" : ""
                      }`}
                    >
                      <td className="py-4 px-4 font-semibold text-slate-200">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center font-bold font-mono text-sky-400 border border-sky-500/20">
                            {a.employee.split(" ").map(n => n[0]).join("").toUpperCase().slice(0,2)}
                          </div>
                          <span>{a.employee}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="text-slate-300 font-medium">
                          {formatDateFrench(a.startDate)}
                        </div>
                        <div className="text-slate-500 text-[10px] mt-0.5 flex items-center gap-1">
                          <ChevronRight size={10} /> jusqu'au {formatDateFrench(a.endDate)}
                        </div>
                      </td>
                      <td className="py-4 px-4">{getStatusBadge(a.status)}</td>
                      <td className="py-4 px-4 text-slate-400 max-w-[250px] truncate" title={a.notes}>
                        <span className="italic">{a.notes || "Aucune consigne spécifiée"}</span>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex justify-center items-center gap-1.5">
                          {a.status !== "active" && (
                            <button
                              onClick={() => onUpdate(a.id, { status: "active" })}
                              className="px-2 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/20 rounded-md text-[10px] font-bold cursor-pointer transition"
                            >
                              Activer
                            </button>
                          )}
                          {a.status === "active" && (
                            <button
                              onClick={() => onUpdate(a.id, { status: "completed" })}
                              className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-md text-[10px] font-bold cursor-pointer transition"
                            >
                              Terminer
                            </button>
                          )}
                          {a.status === "completed" && (
                            <button
                              onClick={() => onUpdate(a.id, { status: "incoming" })}
                              className="px-2 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/20 rounded-md text-[10px] font-bold cursor-pointer transition"
                            >
                              Placer à venir
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (confirm("Supprimer cette affectation d'astreinte ?")) {
                                onDelete(a.id);
                              }
                            }}
                            className="p-1 px-2 text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded-md cursor-pointer transition"
                            title="Supprimer"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
