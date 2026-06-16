import React, { useState } from "react";
import { Overtime } from "../types";
import {
  FilePlus,
  Clock,
  Briefcase,
  Layers,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  Trash2,
  Calendar,
  MessageSquare,
  DollarSign
} from "lucide-react";
import { motion } from "motion/react";

interface OvertimeTrackerProps {
  overtime: Overtime[];
  onCreate: (data: Omit<Overtime, "id" | "status">) => Promise<void>;
  onUpdate: (id: string, data: Partial<Overtime>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  isManager: boolean;
}

export default function OvertimeTracker({
  overtime,
  onCreate,
  onUpdate,
  onDelete,
  isManager
}: OvertimeTrackerProps) {
  const [employee, setEmployee] = useState("");
  const [date, setDate] = useState("");
  const [hours, setHours] = useState("");
  const [type, setType] = useState<Overtime["type"]>("day");
  const [reason, setReason] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Manager comments state
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee || !date || !hours || !reason) {
      alert("Veuillez remplir l'ensemble des champs.");
      return;
    }
    const parsedHours = parseFloat(hours);
    if (isNaN(parsedHours) || parsedHours <= 0) {
      alert("Les heures supplémentaires doivent être un chiffre strictement positif.");
      return;
    }

    setIsSubmitting(true);
    await onCreate({
      employee,
      date,
      hours: parsedHours,
      type,
      reason
    });

    setEmployee("");
    setDate("");
    setHours("");
    setType("day");
    setReason("");
    setShowAddForm(false);
    setIsSubmitting(false);
  };

  const handleValidation = async (id: string, status: "approved" | "rejected", comment?: string) => {
    await onUpdate(id, {
      status,
      validationDate: new Date().toISOString().split("T")[0],
      managerComment: comment || ""
    });
    setActiveCommentId(null);
    setCommentText("");
  };

  // Calculations for stats
  const totalHours = overtime.reduce((sum, item) => sum + item.hours, 0);
  const approvedHours = overtime.filter(o => o.status === "approved").reduce((sum, item) => sum + item.hours, 0);
  const pendingHours = overtime.filter(o => o.status === "pending").reduce((sum, item) => sum + item.hours, 0);

  // Hourly compensation calculations (indicative pricing using typical French majorations)
  // Day = 125%, Night = 200%, Weekend = 150%, Holiday = 200%
  // Base rate assumed to be 20€ / hour
  const baseRate = 20;
  const calculateCompensation = (item: Overtime) => {
    let multiplier = 1.25;
    if (item.type === "night") multiplier = 2.0;
    else if (item.type === "weekend") multiplier = 1.5;
    else if (item.type === "holiday") multiplier = 2.0;
    return item.hours * baseRate * multiplier;
  };

  const totalCompensation = overtime
    .filter(o => o.status === "approved")
    .reduce((sum, item) => sum + calculateCompensation(item), 0);

  // Group approved hours by Day, Night, Weekend, Holiday
  const approvedByType = {
    day: overtime.filter(o => o.status === "approved" && o.type === "day").reduce((sum, item) => sum + item.hours, 0),
    night: overtime.filter(o => o.status === "approved" && o.type === "night").reduce((sum, item) => sum + item.hours, 0),
    weekend: overtime.filter(o => o.status === "approved" && o.type === "weekend").reduce((sum, item) => sum + item.hours, 0),
    holiday: overtime.filter(o => o.status === "approved" && o.type === "holiday").reduce((sum, item) => sum + item.hours, 0)
  };

  const maxVal = Math.max(1, approvedByType.day, approvedByType.night, approvedByType.weekend, approvedByType.holiday);

  const getStatusBadge = (s: Overtime["status"]) => {
    switch (s) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <CheckCircle size={10} /> VALIDÉ
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-red-400/10 text-red-400 border border-red-500/20">
            <XCircle size={10} /> REJETÉ
          </span>
        );
      case "pending":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse">
            <AlertCircle size={10} /> EN ATTENTE
          </span>
        );
    }
  };

  const getTypeLabel = (t: Overtime["type"]) => {
    switch (t) {
      case "day": return "Jour (+25%)";
      case "night": return "Nuit (+100%)";
      case "weekend": return "Week-end (+50%)";
      case "holiday": return "Jour Férié (+100%)";
    }
  };

  const getTypeColor = (t: Overtime["type"]) => {
    switch (t) {
      case "day": return "text-sky-400 bg-sky-500/10";
      case "night": return "text-indigo-400 bg-indigo-500/10";
      case "weekend": return "text-amber-400 bg-amber-500/10";
      case "holiday": return "text-rose-400 bg-rose-500/10";
    }
  };

  return (
    <div className="space-y-6">
      {/* Analytics widgets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-md backdrop-blur-md glass-panel">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400">Total Déclaré</span>
            <span className="p-2 bg-slate-800 rounded-lg text-slate-300"><Clock size={16} /></span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono text-slate-100">{totalHours}</span>
            <span className="text-xs text-slate-400">heures</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Cumulé sur l'ensemble des requêtes.</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-md backdrop-blur-md glass-panel">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-sky-400">Total Validé</span>
            <span className="p-2 bg-sky-500/10 rounded-lg text-sky-400 border border-sky-500/10"><CheckCircle size={16} /></span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono text-sky-400">{approvedHours}</span>
            <span className="text-xs text-slate-400">heures</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Nombre d'heures officiellement acceptées.</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-md backdrop-blur-md glass-panel">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-amber-400">En cours d'étude</span>
            <span className="p-2 bg-amber-500/10 rounded-lg text-amber-500 border border-amber-500/10"><AlertCircle size={16} /></span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono text-amber-400">{pendingHours}</span>
            <span className="text-xs text-slate-400">heures</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Requêtes nécessitant une action manager.</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 p-5 rounded-2xl shadow-md backdrop-blur-md glass-panel">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-rose-400">Indemnités Validées</span>
            <span className="p-2 bg-rose-500/10 rounded-lg text-rose-400 border border-rose-500/10"><DollarSign size={16} /></span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono text-rose-400">
              {totalCompensation.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Calculé sur taux de {baseRate}€/h + majoration type.</p>
        </div>

      </div>

      {/* Visual Graphical Overview / Bento layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graph representation (Middle section) */}
        <div className="lg:col-span-1 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl shadow-md backdrop-blur-md flex flex-col justify-between glass-panel">
          <div>
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <TrendingUp size={15} /> Répartition des Heures Validées
            </h3>
            <p className="text-xs text-slate-400 mt-1">Comparatif par catégorie horaire (en heures)</p>
          </div>

          {/* Custom high contrast graphic bars */}
          <div className="space-y-4 my-6">
            <div>
              <div className="flex justify-between text-xs text-slate-300 font-medium mb-1">
                <span>Jour (Majoration 25%)</span>
                <span>{approvedByType.day} h</span>
              </div>
              <div className="w-full h-3 bg-slate-950/80 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="h-full bg-sky-500 transition-all duration-1000"
                  style={{ width: `${(approvedByType.day / maxVal) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 font-medium mb-1">
                <span>Nuit (Majoration 100%)</span>
                <span>{approvedByType.night} h</span>
              </div>
              <div className="w-full h-3 bg-slate-950/80 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="h-full bg-indigo-500 transition-all duration-1000"
                  style={{ width: `${(approvedByType.night / maxVal) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 font-medium mb-1">
                <span>Week-end (Majoration 50%)</span>
                <span>{approvedByType.weekend} h</span>
              </div>
              <div className="w-full h-3 bg-slate-950/80 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="h-full bg-amber-500 transition-all duration-1000"
                  style={{ width: `${(approvedByType.weekend / maxVal) * 100}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-300 font-medium mb-1">
                <span>Jours Fériés (Majoration 100%)</span>
                <span>{approvedByType.holiday} h</span>
              </div>
              <div className="w-full h-3 bg-slate-950/80 rounded-full overflow-hidden border border-slate-850">
                <div
                  className="h-full bg-rose-500 transition-all duration-1000"
                  style={{ width: `${(approvedByType.holiday / maxVal) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 text-center font-mono uppercase">
            Surveillance RH intégrée
          </div>
        </div>

        {/* List & Claims center */}
        <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 rounded-2xl shadow-xl backdrop-blur-md overflow-hidden glass-panel">
          
          <div className="p-6 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                <Briefcase className="text-sky-400" size={20} />
                <span>Déclaration des Heures Supplémentaires</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Déclarez de nouveaux dépassements horaires ou procédez à la validation manager.
              </p>
            </div>

            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-slate-950 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer active:scale-95 shrink-0"
            >
              <FilePlus size={14} /> Enregistrer des heures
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
                  Formulaire de déclaration de dépassement d'heures
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1 font-semibold">Salarié / Collaborateur *</label>
                    <input
                      type="text"
                      required
                      placeholder="Votre nom prénom"
                      value={employee}
                      onChange={(e) => setEmployee(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-705/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1 font-semibold">Date d'intervention *</label>
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-705/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1 font-semibold">Nombre d'heures *</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      max="16"
                      required
                      placeholder="Ex: 2.5"
                      value={hours}
                      onChange={(e) => setHours(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-705/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-xs text-slate-400 mb-1 font-semibold">Plage / Type</label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value as any)}
                      className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-705/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500"
                    >
                      <option value="day">Jour classique (+25%)</option>
                      <option value="night">Nuit (22h - 6h) (+100%)</option>
                      <option value="weekend">Week-end (samedi/dimanche) (+50%)</option>
                      <option value="holiday">Jour férié (+100%)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs text-slate-400 mb-1 font-semibold">Motif / Description de la tâche *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Réparation base de données critique / Réunion d'urgence client"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-slate-900 border border-slate-705/80 rounded-lg text-slate-200 focus:outline-hidden focus:border-sky-500"
                    />
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs transition text-slate-300"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-4 py-2 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 disabled:opacity-50 text-slate-950 rounded-lg text-xs font-bold transition"
                  >
                    {isSubmitting ? "Enregistrement..." : "Soumettre la demande"}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* List Overtime rows */}
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase tracking-wider">
                    <th className="py-3 px-3">Collaborateur</th>
                    <th className="py-3 px-3">Date & Motif</th>
                    <th className="py-3 px-3 text-center">Heures / Type</th>
                    <th className="py-3 px-3 text-center">Calcul Équiv.</th>
                    <th className="py-3 px-3">Statut</th>
                    <th className="py-3 px-3 text-center">Actions / Validation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/65">
                  {overtime.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500 italic">
                        Aucun relevé d'heures supplémentaires trouvé. Enregistrez des heures pour commencer.
                      </td>
                    </tr>
                  ) : (
                    [...overtime].reverse().map((o) => (
                      <tr key={o.id} className="hover:bg-slate-900/35 transition">
                        <td className="py-3.5 px-3 font-semibold text-slate-200">
                          {o.employee}
                        </td>
                        <td className="py-3.5 px-3">
                          <div className="font-medium text-slate-300 flex items-center gap-1.5">
                            <Calendar size={12} className="text-slate-500" />
                            {new Date(o.date).toLocaleDateString("fr-FR")}
                          </div>
                          <div className="text-slate-400 text-[11px] mt-0.5 max-w-[200px] truncate" title={o.reason}>
                            {o.reason}
                          </div>
                          {o.managerComment && (
                            <div className="bg-slate-950/80 p-1.5 border border-slate-800/80 rounded-md mt-1.5 text-[10px] text-sky-400 flex items-start gap-1">
                              <MessageSquare size={10} className="shrink-0 mt-0.5" />
                              <span>RH : "{o.managerComment}"</span>
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-3 text-center">
                          <div className="font-mono font-bold text-slate-100 text-sm">
                            {o.hours} h
                          </div>
                          <span className={`inline-block px-2 py-0.5 rounded-sm font-mono text-[9px] mt-1 uppercase ${getTypeColor(o.type)}`}>
                            {getTypeLabel(o.type)}
                          </span>
                        </td>
                        <td className="py-3.5 px-3 text-center font-mono font-bold text-slate-300">
                          ~ {calculateCompensation(o).toFixed(0)}€
                        </td>
                        <td className="py-3.5 px-3">{getStatusBadge(o.status)}</td>
                        <td className="py-3.5 px-3">
                          <div className="flex justify-center items-center gap-1.5">
                            
                            {/* Manager Actions */}
                            {isManager && o.status === "pending" && (
                              <>
                                <button
                                  onClick={() => {
                                    setActiveCommentId(o.id);
                                    setCommentText("");
                                  }}
                                  className="px-2 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-300 border border-sky-500/20 rounded-md text-[10px] font-bold cursor-pointer transition uppercase"
                                >
                                  Valider
                                </button>
                                <button
                                  onClick={() => handleValidation(o.id, "rejected", "Requis non justifié")}
                                  className="px-2 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-300 border border-red-500/20 rounded-md text-[10px] font-bold cursor-pointer transition uppercase"
                                >
                                  Rejeter
                                </button>
                              </>
                            )}

                            {/* Standard Reset/Delete option */}
                            <button
                              onClick={() => {
                                if (confirm("Voulez-vous supprimer cette déclaration ?")) {
                                  onDelete(o.id);
                                }
                              }}
                              className="p-1 px-1.5 text-slate-500 hover:text-rose-400 rounded-sm hover:bg-rose-500/10 cursor-pointer transition-all"
                              title="Déclarations erronées"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>

                          {/* Float validation commentary box */}
                          {activeCommentId === o.id && (
                            <div className="mt-2.5 p-2 bg-slate-950 border border-slate-800 rounded-lg text-left">
                              <label className="block text-[10px] text-slate-400 mb-1 font-semibold">Commentaire de validation :</label>
                              <input
                                type="text"
                                placeholder="Félicitations pour la migration..."
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                className="w-full text-xs px-2 py-1 bg-slate-90 w-full bg-slate-900 border border-slate-700 rounded-md text-slate-100 placeholder-slate-500 focus:outline-hidden focus:border-sky-500 mb-1.5"
                              />
                              <div className="flex gap-1.5 justify-end">
                                <button
                                  type="button"
                                  onClick={() => setActiveCommentId(null)}
                                  className="text-[9px] px-1.5 py-0.5 bg-slate-800 rounded text-slate-300"
                                >
                                  Annuler
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleValidation(o.id, "approved", commentText)}
                                  className="text-[9px] px-1.5 py-0.5 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-slate-950 font-bold rounded"
                                >
                                  Soumettre Approbation
                                </button>
                              </div>
                            </div>
                          )}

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

    </div>
  );
}
