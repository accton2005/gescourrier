import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Mail, 
  Send, 
  Archive, 
  Users, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  Search,
  Bell,
  ChevronRight,
  Plus,
  FileText,
  Download,
  Printer,
  Eye,
  Camera,
  Upload,
  Filter
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { cn, formatDate } from './lib/utils';
import type { CourrierEntrant, DashboardStats, AppSettings, Department, User } from './types';

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center w-full px-4 py-3 text-sm font-medium transition-colors rounded-lg mb-1",
      active 
        ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
        : "text-slate-400 hover:bg-slate-800 hover:text-white"
    )}
  >
    <Icon className="w-5 h-5 mr-3" />
    {label}
  </button>
);

const StatCard = ({ label, value, icon: Icon, color }: { label: string, value: number, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
    <div className="flex items-center justify-between mb-4">
      <div className={cn("p-3 rounded-xl", color)}>
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
    <div className="text-sm text-slate-500">{label}</div>
  </div>
);

// --- Pages ---

const Dashboard = ({ stats }: { stats: DashboardStats | null }) => {
  const data = [
    { name: 'Jan', entrants: 40, sortants: 24 },
    { name: 'Fév', entrants: 30, sortants: 13 },
    { name: 'Mar', entrants: 20, sortants: 98 },
    { name: 'Avr', entrants: 27, sortants: 39 },
    { name: 'Mai', entrants: 18, sortants: 48 },
    { name: 'Juin', entrants: 23, sortants: 38 },
  ];

  const pieData = [
    { name: 'RH', value: 400 },
    { name: 'Finance', value: 300 },
    { name: 'IT', value: 300 },
    { name: 'Direction', value: 200 },
  ];

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Courriers Entrants" value={stats?.incoming || 0} icon={Mail} color="bg-blue-500" />
        <StatCard label="Courriers Sortants" value={stats?.outgoing || 0} icon={Send} color="bg-emerald-500" />
        <StatCard label="En Traitement" value={stats?.processing || 0} icon={FileText} color="bg-amber-500" />
        <StatCard label="Archivés" value={stats?.archived || 0} icon={Archive} color="bg-slate-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Volume Mensuel</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="entrants" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Entrants" />
                <Bar dataKey="sortants" fill="#10b981" radius={[4, 4, 0, 0]} name="Sortants" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900 mb-6">Activité par Service</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const CourrierEntrantPage = () => {
  const [courriers, setCourriers] = useState<CourrierEntrant[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [cRes, dRes, uRes] = await Promise.all([
        fetch('/api/courrier-entrant'),
        fetch('/api/departments'),
        fetch('/api/users')
      ]);
      setCourriers(await cRes.json());
      setDepartments(await dRes.json());
      setUsers(await uRes.json());
    } finally {
      setLoading(false);
    }
  };

  const [formData, setFormData] = useState({
    expediteur: '',
    objet: '',
    reference: '',
    priorite: 'Moyenne',
    department_id: '',
    assigned_to: '',
    notes: '',
    document_base64: '' as string | null
  });

  const [isScanning, setIsScanning] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const startScanner = async () => {
    setIsScanning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Erreur d'accès à la caméra:", err);
      alert("Impossible d'accéder à la caméra. Veuillez vérifier les permissions.");
      setIsScanning(false);
    }
  };

  const stopScanner = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsScanning(false);
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg', 0.8);
        setFormData({ ...formData, document_base64: base64 });
        stopScanner();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, document_base64: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/courrier-entrant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setShowModal(false);
        setFormData({
          expediteur: '',
          objet: '',
          reference: '',
          priorite: 'Moyenne',
          department_id: '',
          assigned_to: '',
          notes: '',
          document_base64: null
        });
        fetchData();
      }
    } catch (error) {
      console.error("Erreur lors de l'enregistrement:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Courriers Entrants</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/20"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nouvel Enregistrement
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Rechercher..." 
              className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <div className="flex items-center space-x-2">
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
              <Filter className="w-5 h-5" />
            </button>
            <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">N° Enregistrement</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Expéditeur</th>
                <th className="px-6 py-4">Objet</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Statut</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courriers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 text-sm font-medium text-blue-600">{c.numero_enregistrement}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{formatDate(c.date_reception)}</td>
                  <td className="px-6 py-4 text-sm text-slate-900 font-medium">{c.expediteur}</td>
                  <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">{c.objet}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{c.department_nom}</td>
                  <td className="px-6 py-4">
                    <span className={cn(
                      "px-2 py-1 text-[10px] font-bold uppercase rounded-full",
                      c.statut === 'Enregistré' ? "bg-blue-100 text-blue-700" :
                      c.statut === 'Traité' ? "bg-emerald-100 text-emerald-700" :
                      "bg-slate-100 text-slate-700"
                    )}>
                      {c.statut}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                        <Printer className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal - Simple implementation */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">Nouvel Enregistrement</h3>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Expéditeur</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.expediteur}
                      onChange={e => setFormData({...formData, expediteur: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Référence</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.reference}
                      onChange={e => setFormData({...formData, reference: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Objet</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                    value={formData.objet}
                    onChange={e => setFormData({...formData, objet: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Priorité</label>
                    <select 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.priorite}
                      onChange={e => setFormData({...formData, priorite: e.target.value as any})}
                    >
                      <option>Basse</option>
                      <option>Moyenne</option>
                      <option>Haute</option>
                      <option>Urgente</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Service Destinataire</label>
                    <select 
                      required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.department_id}
                      onChange={e => setFormData({...formData, department_id: e.target.value})}
                    >
                      <option value="">Sélectionner...</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.nom}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-4 pt-4">
                  <label className="text-sm font-medium text-slate-700">Document (Scan ou Upload)</label>
                  
                  {isScanning ? (
                    <div className="relative bg-black rounded-xl overflow-hidden aspect-[4/3]">
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-4">
                        <button 
                          type="button"
                          onClick={captureImage}
                          className="px-4 py-2 bg-blue-600 text-white rounded-full font-bold shadow-lg"
                        >
                          Capturer
                        </button>
                        <button 
                          type="button"
                          onClick={stopScanner}
                          className="px-4 py-2 bg-slate-800 text-white rounded-full font-bold shadow-lg"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  ) : formData.document_base64 ? (
                    <div className="relative group">
                      <div className="bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
                        {formData.document_base64.startsWith('data:image/') ? (
                          <div className="aspect-video relative">
                            <img 
                              src={formData.document_base64} 
                              alt="Aperçu" 
                              className="w-full h-full object-contain bg-slate-200"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                          </div>
                        ) : (
                          <div className="p-8 flex flex-col items-center justify-center text-slate-400">
                            <FileText className="w-16 h-16 mb-2 text-blue-500" />
                            <span className="text-sm font-medium">Document PDF prêt</span>
                          </div>
                        )}
                        <div className="p-3 bg-white border-t border-slate-100 flex items-center justify-between">
                          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Aperçu du document</span>
                          <button 
                            type="button"
                            onClick={() => setFormData({ ...formData, document_base64: null })}
                            className="flex items-center text-xs font-bold text-red-500 hover:text-red-600 transition-colors"
                          >
                            <X className="w-4 h-4 mr-1" />
                            Annuler la sélection
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-4">
                      <button 
                        type="button" 
                        onClick={startScanner}
                        className="flex-1 flex items-center justify-center px-4 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        <Camera className="w-5 h-5 mr-2 text-slate-400" />
                        Scanner
                      </button>
                      <label className="flex-1 flex items-center justify-center px-4 py-3 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer">
                        <Upload className="w-5 h-5 mr-2 text-slate-400" />
                        Téléverser
                        <input 
                          type="file" 
                          className="hidden" 
                          accept="image/*,application/pdf"
                          onChange={handleFileUpload}
                        />
                      </label>
                    </div>
                  )}
                  <canvas ref={canvasRef} className="hidden" />
                </div>
                <div className="flex justify-end space-x-3 pt-6">
                  <button 
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-6 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit"
                    className="px-6 py-2 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/20"
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SettingsPage = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    fetch('/api/settings').then(res => res.json()).then(setSettings);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    });
    alert('Paramètres enregistrés');
  };

  if (!settings) return null;

  return (
    <div className="max-w-4xl space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Paramètres de l'Application</h2>
      
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <form onSubmit={handleSave} className="p-8 space-y-8">
          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-2">Branding</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Nom de l'Administration</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                  value={settings.nom_administration}
                  onChange={e => setSettings({...settings, nom_administration: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Logo</label>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-200">
                    <Upload className="w-6 h-6 text-slate-400" />
                  </div>
                  <button type="button" className="text-sm text-blue-600 font-medium hover:underline">Changer le logo</button>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-900 border-b border-slate-100 pb-2">Thème Visuel</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Couleur Primaire</label>
                <div className="flex items-center space-x-2">
                  <input 
                    type="color" 
                    className="w-12 h-10 p-1 rounded border border-slate-200"
                    value={settings.couleur_primaire}
                    onChange={e => setSettings({...settings, couleur_primaire: e.target.value})}
                  />
                  <input 
                    type="text" 
                    className="flex-1 px-4 py-2 border border-slate-200 rounded-lg outline-none"
                    value={settings.couleur_primaire}
                    onChange={e => setSettings({...settings, couleur_primaire: e.target.value})}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Couleur Secondaire</label>
                <div className="flex items-center space-x-2">
                  <input 
                    type="color" 
                    className="w-12 h-10 p-1 rounded border border-slate-200"
                    value={settings.couleur_secondaire}
                    onChange={e => setSettings({...settings, couleur_secondaire: e.target.value})}
                  />
                  <input 
                    type="text" 
                    className="flex-1 px-4 py-2 border border-slate-200 rounded-lg outline-none"
                    value={settings.couleur_secondaire}
                    onChange={e => setSettings({...settings, couleur_secondaire: e.target.value})}
                  />
                </div>
              </div>
            </div>
          </section>

          <div className="flex justify-end pt-4">
            <button 
              type="submit"
              className="px-8 py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/20"
            >
              Enregistrer les modifications
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const OutgoingMailPage = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Courriers Sortants</h2>
        <button className="flex items-center px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-900/20">
          <Plus className="w-5 h-5 mr-2" />
          Nouveau Courrier Sortant
        </button>
      </div>
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 flex flex-col items-center justify-center text-slate-400">
        <Send className="w-16 h-16 mb-4 opacity-20" />
        <p className="text-lg font-medium">Aucun courrier sortant enregistré</p>
        <p className="text-sm">Commencez par créer un nouveau courrier sortant pour votre administration.</p>
      </div>
    </div>
  );
};

const ArchivesPage = () => {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Archivage Numérique</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['2024', '2025', '2026'].map(year => (
          <div key={year} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
            <Archive className="w-8 h-8 text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-lg font-bold text-slate-900">Archives {year}</h3>
            <p className="text-sm text-slate-500">Gérer les documents archivés pour l'année {year}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    fetch('/api/stats').then(res => res.json()).then(setStats);
    fetch('/api/settings').then(res => res.json()).then(setSettings);
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900 font-sans">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 bg-slate-900 transition-all duration-300 ease-in-out border-r border-slate-800",
        isSidebarOpen ? "w-72" : "w-20"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-6 flex items-center">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center mr-3 shrink-0">
              <Mail className="w-6 h-6 text-white" />
            </div>
            {isSidebarOpen && (
              <span className="text-xl font-bold text-white tracking-tight">GESCO</span>
            )}
          </div>

          <nav className="flex-1 px-4 mt-4">
            <SidebarItem 
              icon={LayoutDashboard} 
              label={isSidebarOpen ? "Tableau de bord" : ""} 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
            />
            <SidebarItem 
              icon={Mail} 
              label={isSidebarOpen ? "Courrier entrant" : ""} 
              active={activeTab === 'incoming'} 
              onClick={() => setActiveTab('incoming')} 
            />
            <SidebarItem 
              icon={Send} 
              label={isSidebarOpen ? "Courrier sortant" : ""} 
              active={activeTab === 'outgoing'} 
              onClick={() => setActiveTab('outgoing')} 
            />
            <SidebarItem 
              icon={Archive} 
              label={isSidebarOpen ? "Archivage" : ""} 
              active={activeTab === 'archives'} 
              onClick={() => setActiveTab('archives')} 
            />
            <div className="my-4 border-t border-slate-800" />
            <SidebarItem 
              icon={Users} 
              label={isSidebarOpen ? "Utilisateurs" : ""} 
              active={activeTab === 'users'} 
              onClick={() => setActiveTab('users')} 
            />
            <SidebarItem 
              icon={Settings} 
              label={isSidebarOpen ? "Paramètres" : ""} 
              active={activeTab === 'settings'} 
              onClick={() => setActiveTab('settings')} 
            />
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button className="flex items-center w-full px-4 py-3 text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors">
              <LogOut className="w-5 h-5 mr-3" />
              {isSidebarOpen && "Déconnexion"}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-1 transition-all duration-300",
        isSidebarOpen ? "ml-72" : "ml-20"
      )}>
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-slate-100 px-8 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 mr-4 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold text-slate-900">
              {settings?.nom_administration || "Administration"}
            </h1>
          </div>

          <div className="flex items-center space-x-6">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Recherche globale..." 
                className="pl-10 pr-4 py-2 text-sm bg-slate-100 border-none rounded-full w-64 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>
            <button className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
            </button>
            <div className="flex items-center space-x-3 pl-6 border-l border-slate-100">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-bold text-slate-900">Admin</div>
                <div className="text-xs text-slate-500">Administrateur</div>
              </div>
              <div className="w-10 h-10 bg-slate-200 rounded-full overflow-hidden">
                <img src="https://picsum.photos/seed/admin/100/100" alt="Avatar" referrerPolicy="no-referrer" />
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'dashboard' && <Dashboard stats={stats} />}
              {activeTab === 'incoming' && <CourrierEntrantPage />}
              {activeTab === 'outgoing' && <OutgoingMailPage />}
              {activeTab === 'archives' && <ArchivesPage />}
              {activeTab === 'settings' && <SettingsPage />}
              {['users'].includes(activeTab) && (
                <div className="flex flex-col items-center justify-center h-[60vh] text-slate-400">
                  <Users className="w-16 h-16 mb-4 opacity-20" />
                  <p className="text-lg font-medium">Module en cours de développement</p>
                  <p className="text-sm">Cette fonctionnalité sera disponible prochainement.</p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
