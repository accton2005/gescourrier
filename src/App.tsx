import React, { useState, useEffect, useRef } from 'react';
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
  ChevronLeft,
  Plus,
  FileText,
  Download,
  Printer,
  Eye,
  Camera,
  Upload,
  Filter,
  Edit,
  AlertCircle,
  Globe,
  Clock,
  Calendar,
  Hash,
  Shield,
  BellRing,
  Database,
  FileSearch,
  Palette,
  Building2,
  ListChecks,
  Workflow,
  Activity,
  Save,
  Trash2,
  RefreshCw,
  Lock,
  Smartphone,
  MailWarning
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
import type { 
  CourrierEntrant, 
  CourrierSortant, 
  DashboardStats, 
  AppSettings, 
  Department, 
  User,
  CourrierType,
  CourrierStatut,
  Priorite
} from './types';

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
  const [searchParams, setSearchParams] = useState({
    expediteur: '',
    objet: '',
    date: '',
    statut: ''
  });
  const [sortConfig, setSortConfig] = useState<{ key: keyof CourrierEntrant, direction: 'asc' | 'desc' } | null>(null);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);

  useEffect(() => {
    fetchData();
  }, [searchParams.statut]); // Refetch when status tab changes

  const fetchData = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchParams.expediteur) queryParams.append('expediteur', searchParams.expediteur);
      if (searchParams.objet) queryParams.append('objet', searchParams.objet);
      if (searchParams.date) queryParams.append('date', searchParams.date);
      if (searchParams.statut) queryParams.append('statut', searchParams.statut);

      const [cRes, dRes, uRes] = await Promise.all([
        fetch(`/api/courrier-entrant?${queryParams.toString()}`),
        fetch('/api/departments'),
        fetch('/api/users')
      ]);
      
      let data = [];
      if (cRes.ok) {
        data = await cRes.json();
      }
      
      if (sortConfig) {
        data.sort((a: any, b: any) => {
          if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
          if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
          return 0;
        });
      }
      
      setCourriers(data);
      if (dRes.ok) setDepartments(await dRes.json());
      if (uRes.ok) setUsers(await uRes.json());
    } catch (error) {
      console.error("Erreur lors de la récupération des données:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (id: number) => {
    try {
      const res = await fetch(`/api/courrier-entrant/${id}/statut`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statut: 'Archivé' })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Erreur lors de l'archivage:", error);
    }
  };

  const handleSort = (key: keyof CourrierEntrant) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  useEffect(() => {
    if (courriers.length > 0) {
      const sortedData = [...courriers].sort((a: any, b: any) => {
        if (!sortConfig) return 0;
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
      setCourriers(sortedData);
    }
  }, [sortConfig]);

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
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("L'API MediaDevices n'est pas supportée par votre navigateur.");
      }

      let stream;
      try {
        // Tenter d'accéder à la caméra arrière en priorité
        stream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'environment' } 
        });
      } catch (e) {
        console.warn("Échec de l'accès à la caméra arrière, tentative avec les paramètres par défaut", e);
        // Repli sur n'importe quelle caméra disponible
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Erreur d'accès à la caméra:", err);
      let message = "Impossible d'accéder à la caméra.";
      if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        message += " Aucun périphérique de capture vidéo n'a été trouvé.";
      } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        message += " L'accès à la caméra a été refusé. Veuillez vérifier les permissions de votre navigateur.";
      } else {
        message += " " + (err.message || "");
      }
      alert(message);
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
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl w-fit">
              {['', 'Enregistré', 'En cours', 'Traité', 'Archivé'].map((s) => (
                <button
                  key={s}
                  onClick={() => setSearchParams({ ...searchParams, statut: s })}
                  className={cn(
                    "px-4 py-2 text-sm font-medium rounded-lg transition-all",
                    searchParams.statut === s 
                      ? "bg-white text-blue-600 shadow-sm" 
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                  )}
                >
                  {s === '' ? 'Tous' : s}
                </button>
              ))}
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Recherche rapide..." 
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  value={searchParams.objet}
                  onChange={e => setSearchParams({...searchParams, objet: e.target.value})}
                  onKeyDown={e => e.key === 'Enter' && fetchData()}
                />
              </div>
              <button 
                onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
                className={`p-2 rounded-lg transition-colors ${showAdvancedSearch ? 'bg-blue-50 text-blue-600' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                <Filter className="w-5 h-5" />
              </button>
              <button className="p-2 text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
                <Download className="w-5 h-5" />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showAdvancedSearch && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Expéditeur</label>
                    <input 
                      type="text" 
                      placeholder="Nom de l'expéditeur"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                      value={searchParams.expediteur}
                      onChange={e => setSearchParams({...searchParams, expediteur: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Objet</label>
                    <input 
                      type="text" 
                      placeholder="Mots clés dans l'objet"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                      value={searchParams.objet}
                      onChange={e => setSearchParams({...searchParams, objet: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Date de réception</label>
                    <input 
                      type="date" 
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                      value={searchParams.date}
                      onChange={e => setSearchParams({...searchParams, date: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Statut</label>
                    <select 
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                      value={searchParams.statut}
                      onChange={e => setSearchParams({...searchParams, statut: e.target.value})}
                    >
                      <option value="">Tous les statuts</option>
                      <option value="Enregistré">Enregistré</option>
                      <option value="En cours">En cours</option>
                      <option value="Traité">Traité</option>
                      <option value="Archivé">Archivé</option>
                    </select>
                  </div>
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                  <button 
                    onClick={() => {
                      setSearchParams({ expediteur: '', objet: '', date: '', statut: '' });
                      fetchData();
                    }}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Réinitialiser
                  </button>
                  <button 
                    onClick={fetchData}
                    className="px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Rechercher
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('numero_enregistrement')}>
                  <div className="flex items-center">
                    N° Enregistrement
                    {sortConfig?.key === 'numero_enregistrement' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('date_reception')}>
                  <div className="flex items-center">
                    Date
                    {sortConfig?.key === 'date_reception' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('expediteur')}>
                  <div className="flex items-center">
                    Expéditeur
                    {sortConfig?.key === 'expediteur' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('objet')}>
                  <div className="flex items-center">
                    Objet
                    {sortConfig?.key === 'objet' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('statut')}>
                  <div className="flex items-center">
                    Statut
                    {sortConfig?.key === 'statut' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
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
                      {c.statut !== 'Archivé' && (
                        <button 
                          onClick={() => handleArchive(c.id)}
                          className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                          title="Archiver"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      )}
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

const UsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState<{ type: 'delete' | 'edit' | 'add', id?: number } | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    nom_complet: '',
    role_id: '',
    department_id: ''
  });

  const fetchData = async () => {
    try {
      const [uRes, rRes, dRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/roles'),
        fetch('/api/departments')
      ]);
      if (uRes.ok) setUsers(await uRes.json());
      if (rRes.ok) setRoles(await rRes.json());
      if (dRes.ok) setDepartments(await dRes.json());
    } catch (error) {
      console.error("Erreur lors de la récupération des utilisateurs:", error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        username: user.username,
        password: '', // Ne pas pré-remplir le mot de passe
        nom_complet: user.nom_complet,
        role_id: user.role_id.toString(),
        department_id: user.department_id.toString()
      });
    } else {
      setEditingUser(null);
      setFormData({ username: '', password: '', nom_complet: '', role_id: '', department_id: '' });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      setShowConfirmModal({ type: 'edit' });
    } else {
      setShowConfirmModal({ type: 'add' });
    }
  };

  const saveUser = async () => {
    const url = editingUser ? `/api/users/${editingUser.id}` : '/api/users';
    const method = editingUser ? 'PUT' : 'POST';
    
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    });

    if (res.ok) {
      setShowModal(false);
      setShowConfirmModal(null);
      setFormData({ username: '', password: '', nom_complet: '', role_id: '', department_id: '' });
      fetchData();
    } else {
      try {
        const data = await res.json();
        alert(data.error || "Erreur lors de l'enregistrement de l'utilisateur");
      } catch (e) {
        alert("Erreur lors de l'enregistrement de l'utilisateur");
      }
    }
  };

  const confirmDelete = async (id: number) => {
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    setShowConfirmModal(null);
    fetchData();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Gestion des Utilisateurs</h2>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors shadow-lg shadow-blue-900/20"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nouvel Utilisateur
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4">Nom Complet</th>
                <th className="px-6 py-4">Identifiant</th>
                <th className="px-6 py-4">Rôle</th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 transition-colors group">
                  <td className="px-6 py-4 text-sm font-medium text-slate-900">{u.nom_complet}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">{u.username}</td>
                  <td className="px-6 py-4 text-sm text-slate-600">
                    <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded-md text-xs font-medium">
                      {u.role_nom}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600">{u.department_nom}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button 
                      onClick={() => handleOpenModal(u)}
                      className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => setShowConfirmModal({ type: 'delete', id: u.id })}
                      className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-bold text-slate-900">
                  {editingUser ? 'Modifier l\'Utilisateur' : 'Nouvel Utilisateur'}
                </h3>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Nom Complet</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                    value={formData.nom_complet}
                    onChange={e => setFormData({...formData, nom_complet: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Identifiant (Username)</label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                    value={formData.username}
                    onChange={e => setFormData({...formData, username: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">
                    Mot de passe {editingUser && <span className="text-xs text-slate-400 font-normal">(Laisser vide pour ne pas changer)</span>}
                  </label>
                  <input 
                    required={!editingUser}
                    type="password" 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                    value={formData.password}
                    onChange={e => setFormData({...formData, password: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Rôle</label>
                    <select 
                      required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500/20 outline-none"
                      value={formData.role_id}
                      onChange={e => setFormData({...formData, role_id: e.target.value})}
                    >
                      <option value="">Sélectionner...</option>
                      {roles.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Service</label>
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
                    {editingUser ? 'Mettre à jour' : 'Créer'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showConfirmModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-sm rounded-2xl shadow-2xl p-6 text-center"
            >
              <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertCircle className="w-8 h-8 text-amber-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Confirmation requise</h3>
              <p className="text-slate-600 mb-6">
                {showConfirmModal.type === 'delete' 
                  ? 'Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.' 
                  : showConfirmModal.type === 'add'
                  ? 'Voulez-vous vraiment créer ce nouvel utilisateur ?'
                  : 'Voulez-vous vraiment enregistrer les modifications apportées à cet utilisateur ?'}
              </p>
              <div className="flex space-x-3">
                <button 
                  onClick={() => setShowConfirmModal(null)}
                  className="flex-1 px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-xl transition-colors"
                >
                  Annuler
                </button>
                <button 
                  onClick={() => showConfirmModal.type === 'delete' ? confirmDelete(showConfirmModal.id!) : saveUser()}
                  className={`flex-1 px-4 py-2 text-white font-medium rounded-xl transition-colors shadow-lg ${
                    showConfirmModal.type === 'delete' 
                      ? 'bg-red-600 hover:bg-red-700 shadow-red-900/20' 
                      : 'bg-blue-600 hover:bg-blue-700 shadow-blue-900/20'
                  }`}
                >
                  Confirmer
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ConfigurationPage = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [courrierTypes, setCourrierTypes] = useState<CourrierType[]>([]);
  const [statuts, setStatuts] = useState<CourrierStatut[]>([]);
  const [priorites, setPriorites] = useState<Priorite[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState<{ type: string, item: any } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [s, d, t, st, p, u, l] = await Promise.all([
        fetch('/api/settings').then(res => res.json()),
        fetch('/api/departments').then(res => res.json()),
        fetch('/api/courrier-types').then(res => res.json()),
        fetch('/api/courrier-statuts').then(res => res.json()),
        fetch('/api/priorites').then(res => res.json()),
        fetch('/api/users').then(res => res.json()),
        fetch('/api/logs').then(res => res.json()),
      ]);
      setSettings(s);
      setDepartments(d);
      setCourrierTypes(t);
      setStatuts(st);
      setPriorites(p);
      setUsers(u);
      setLogs(l);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!confirm('Êtes-vous sûr de vouloir restaurer cette sauvegarde ? Toutes les données actuelles seront écrasées.')) {
      e.target.value = '';
      return;
    }
    
    const formData = new FormData();
    formData.append('backup', file);
    
    try {
      const res = await fetch('/api/restore', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        alert('Restauration réussie. L\'application va redémarrer.');
        window.location.reload();
      } else {
        const data = await res.json();
        alert('Erreur: ' + data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la restauration');
    } finally {
      e.target.value = '';
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveSettings = async (data: Partial<AppSettings>) => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        setSettings(prev => prev ? { ...prev, ...data } : null);
        alert('Paramètres enregistrés avec succès');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveItem = async (type: string, data: any) => {
    const url = `/api/${type}`;
    const method = data.id ? 'PUT' : 'POST';
    try {
      const res = await fetch(data.id ? `${url}/${data.id}` : url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        fetchData();
        setShowModal(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteItem = async (type: string, id: number) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet élément ?')) return;
    try {
      const res = await fetch(`/api/${type}/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !settings) return <div className="flex items-center justify-center h-64"><RefreshCw className="w-8 h-8 text-blue-600 animate-spin" /></div>;

  const tabs = [
    { id: 'general', label: 'Général', icon: Building2 },
    { id: 'ui', label: 'Interface', icon: Palette },
    { id: 'numbering', label: 'Numérotation', icon: Hash },
    { id: 'departments', label: 'Services', icon: Users },
    { id: 'types', label: 'Types', icon: ListChecks },
    { id: 'workflow', label: 'Workflow', icon: Workflow },
    { id: 'archiving', label: 'Archivage', icon: Archive },
    { id: 'scan', label: 'Numérisation', icon: Camera },
    { id: 'security', label: 'Sécurité', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: BellRing },
    { id: 'backup', label: 'Sauvegarde', icon: Database },
    { id: 'logs', label: 'Logs', icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Paramétrage du Système</h2>
        <div className="text-sm text-slate-500">Dernière modification: {new Date().toLocaleDateString()}</div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[600px]">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 bg-slate-50 border-r border-slate-100 p-4 space-y-1">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center w-full px-4 py-3 text-sm font-medium rounded-xl transition-all",
                activeTab === tab.id 
                  ? "bg-white text-blue-600 shadow-sm border border-slate-100" 
                  : "text-slate-500 hover:bg-white/50 hover:text-slate-900"
              )}
            >
              <tab.icon className="w-4 h-4 mr-3" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 p-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'general' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Paramètres Généraux</h3>
                    <p className="text-sm text-slate-500">Informations de base sur l'administration.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Nom de l'administration</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.nom_administration}
                        onChange={e => setSettings({...settings, nom_administration: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Site Web</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.website}
                        onChange={e => setSettings({...settings, website: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Email Officiel</label>
                      <input 
                        type="email" 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.email_contact}
                        onChange={e => setSettings({...settings, email_contact: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Téléphone</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.telephone}
                        onChange={e => setSettings({...settings, telephone: e.target.value})}
                      />
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-sm font-medium text-slate-700">Adresse</label>
                      <textarea 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 h-20"
                        value={settings.adresse}
                        onChange={e => setSettings({...settings, adresse: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Langue par défaut</label>
                      <select 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.langue}
                        onChange={e => setSettings({...settings, langue: e.target.value})}
                      >
                        <option value="fr">Français</option>
                        <option value="en">English</option>
                        <option value="ar">العربية</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Fuseau Horaire</label>
                      <select 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.timezone}
                        onChange={e => setSettings({...settings, timezone: e.target.value})}
                      >
                        <option value="UTC">UTC</option>
                        <option value="Europe/Paris">Europe/Paris</option>
                        <option value="Africa/Casablanca">Africa/Casablanca</option>
                      </select>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-sm font-medium text-slate-700">Message de bienvenue</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.welcome_message}
                        onChange={e => setSettings({...settings, welcome_message: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleSaveSettings(settings)}
                      className="flex items-center px-6 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'ui' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Personnalisation de l'Interface</h3>
                    <p className="text-sm text-slate-500">Couleurs, logos et thèmes.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Logos & Icones</h4>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Logo Principal</label>
                          <div className="relative group">
                            <div className="w-full h-32 bg-slate-100 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                              {settings.logo_path ? (
                                <img src={settings.logo_path} alt="Logo" className="max-h-full max-w-full object-contain" />
                              ) : (
                                <Upload className="w-8 h-8 text-slate-300" />
                              )}
                            </div>
                            <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-2xl">
                              <Camera className="w-6 h-6 text-white" />
                              <input 
                                type="file" 
                                className="hidden" 
                                accept="image/*"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      setSettings({...settings, logo_path: reader.result as string});
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase">Favicon</label>
                          <div className="relative group">
                            <div className="w-full h-32 bg-slate-100 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden">
                              {settings.favicon_path ? (
                                <img src={settings.favicon_path} alt="Favicon" className="w-12 h-12 object-contain" />
                              ) : (
                                <Globe className="w-8 h-8 text-slate-300" />
                              )}
                            </div>
                            <label className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-2xl">
                              <Camera className="w-6 h-6 text-white" />
                              <input 
                                type="file" 
                                className="hidden" 
                                accept="image/x-icon,image/png"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    const reader = new FileReader();
                                    reader.onloadend = () => {
                                      setSettings({...settings, favicon_path: reader.result as string});
                                    };
                                    reader.readAsDataURL(file);
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Couleurs</h4>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                          <div className="flex items-center">
                            <div className="w-8 h-8 rounded-lg mr-3 shadow-sm" style={{ backgroundColor: settings.couleur_primaire }} />
                            <span className="text-sm font-medium">Couleur Primaire</span>
                          </div>
                          <input 
                            type="color" 
                            value={settings.couleur_primaire}
                            onChange={e => setSettings({...settings, couleur_primaire: e.target.value})}
                            className="w-10 h-10 p-1 bg-white border border-slate-200 rounded-lg cursor-pointer"
                          />
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
                          <div className="flex items-center">
                            <div className="w-8 h-8 rounded-lg mr-3 shadow-sm" style={{ backgroundColor: settings.couleur_secondaire }} />
                            <span className="text-sm font-medium">Couleur Secondaire</span>
                          </div>
                          <input 
                            type="color" 
                            value={settings.couleur_secondaire}
                            onChange={e => setSettings({...settings, couleur_secondaire: e.target.value})}
                            className="w-10 h-10 p-1 bg-white border border-slate-200 rounded-lg cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Affichage Logo</h4>
                      <div className="space-y-3">
                        <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                            checked={settings.show_logo_login}
                            onChange={e => setSettings({...settings, show_logo_login: e.target.checked})}
                          />
                          <span className="ml-3 text-sm font-medium">Afficher sur la page de connexion</span>
                        </label>
                        <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                            checked={settings.show_logo_dashboard}
                            onChange={e => setSettings({...settings, show_logo_dashboard: e.target.checked})}
                          />
                          <span className="ml-3 text-sm font-medium">Afficher sur le tableau de bord</span>
                        </label>
                        <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                            checked={settings.show_logo_pdf}
                            onChange={e => setSettings({...settings, show_logo_pdf: e.target.checked})}
                          />
                          <span className="ml-3 text-sm font-medium">Afficher sur les rapports PDF</span>
                        </label>
                      </div>
                    </div>
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-sm font-medium text-slate-700">Texte du pied de page</label>
                      <input 
                        type="text" 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.footer_text}
                        onChange={e => setSettings({...settings, footer_text: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleSaveSettings(settings)}
                      className="flex items-center px-6 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'numbering' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Numérotation des Courriers</h3>
                    <p className="text-sm text-slate-500">Configurez le format de génération automatique des numéros.</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div className="space-y-6">
                      <h4 className="flex items-center text-sm font-bold text-blue-600 uppercase tracking-wider">
                        <Mail className="w-4 h-4 mr-2" /> Courrier Entrant
                      </h4>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-700">Préfixe</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                            value={settings.ce_prefix}
                            onChange={e => setSettings({...settings, ce_prefix: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-700">Numéro Initial</label>
                          <input 
                            type="number" 
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                            value={settings.ce_initial}
                            onChange={e => setSettings({...settings, ce_initial: parseInt(e.target.value)})}
                          />
                        </div>
                        <label className="flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                            checked={settings.ce_reset_annual}
                            onChange={e => setSettings({...settings, ce_reset_annual: e.target.checked})}
                          />
                          <span className="ml-3 text-sm font-medium">Réinitialisation annuelle automatique</span>
                        </label>
                      </div>
                    </div>
                    <div className="space-y-6">
                      <h4 className="flex items-center text-sm font-bold text-emerald-600 uppercase tracking-wider">
                        <Send className="w-4 h-4 mr-2" /> Courrier Sortant
                      </h4>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-700">Préfixe</label>
                          <input 
                            type="text" 
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                            value={settings.cs_prefix}
                            onChange={e => setSettings({...settings, cs_prefix: e.target.value})}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-slate-700">Numéro Initial</label>
                          <input 
                            type="number" 
                            className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                            value={settings.cs_initial}
                            onChange={e => setSettings({...settings, cs_initial: parseInt(e.target.value)})}
                          />
                        </div>
                        <label className="flex items-center cursor-pointer">
                          <input 
                            type="checkbox" 
                            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                            checked={settings.cs_reset_annual}
                            onChange={e => setSettings({...settings, cs_reset_annual: e.target.checked})}
                          />
                          <span className="ml-3 text-sm font-medium">Réinitialisation annuelle automatique</span>
                        </label>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                    <div className="text-sm font-bold text-blue-800 mb-1">Aperçu du format :</div>
                    <div className="text-lg font-mono text-blue-600">{settings.ce_prefix}-{new Date().getFullYear()}-{settings.ce_initial.toString().padStart(4, '0')}</div>
                  </div>
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleSaveSettings(settings)}
                      className="flex items-center px-6 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'departments' && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Gestion des Services</h3>
                      <p className="text-sm text-slate-500">Définissez les départements de votre administration.</p>
                    </div>
                    <button 
                      onClick={() => setShowModal({ type: 'departments', item: {} })}
                      className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-all"
                    >
                      <Plus className="w-4 h-4 mr-2" /> Ajouter un service
                    </button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {departments.map(dept => (
                      <div key={dept.id} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-all group">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center mr-3 font-bold text-slate-500">
                              {dept.code}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{dept.nom}</div>
                              <div className="text-xs text-slate-500">Chef: {dept.chef_nom || 'Non assigné'}</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => setShowModal({ type: 'departments', item: dept })}
                              className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteItem('departments', dept.id)}
                              className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 line-clamp-2">{dept.description || 'Aucune description.'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'types' && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">Types de Courriers</h3>
                      <p className="text-sm text-slate-500">Catégorisez vos correspondances.</p>
                    </div>
                    <button 
                      onClick={() => setShowModal({ type: 'courrier-types', item: {} })}
                      className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-all"
                    >
                      <Plus className="w-4 h-4 mr-2" /> Ajouter un type
                    </button>
                  </div>
                  <div className="space-y-2">
                    {courrierTypes.map(type => (
                      <div key={type.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-100 transition-all group">
                        <div className="flex items-center">
                          <FileText className="w-5 h-5 text-slate-400 mr-3" />
                          <span className="font-medium text-slate-700">{type.nom}</span>
                        </div>
                        <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setShowModal({ type: 'courrier-types', item: type })}
                            className="p-2 hover:bg-white rounded-lg text-slate-400 hover:text-blue-600 shadow-sm"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => handleDeleteItem('courrier-types', type.id)}
                            className="p-2 hover:bg-white rounded-lg text-slate-400 hover:text-red-600 shadow-sm"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'workflow' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Gestion du Workflow</h3>
                    <p className="text-sm text-slate-500">Statuts et priorités de traitement.</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Statuts de traitement</h4>
                      <button 
                        onClick={() => setShowModal({ type: 'courrier-statuts', item: {} })}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Ajouter un statut
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {statuts.map(st => (
                        <div key={st.id} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-sm flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: st.couleur }} />
                            <span className="text-sm font-bold text-slate-700">{st.nom}</span>
                          </div>
                          {st.is_default ? (
                            <Lock className="w-3 h-3 text-slate-300" />
                          ) : (
                            <div className="flex items-center space-x-1">
                              <button 
                                onClick={() => setShowModal({ type: 'courrier-statuts', item: st })}
                                className="text-slate-400 hover:text-blue-500 p-1"
                              >
                                <Edit className="w-3 h-3" />
                              </button>
                              <button 
                                onClick={() => handleDeleteItem('courrier-statuts', st.id)}
                                className="text-slate-400 hover:text-red-500 p-1"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-6 pt-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Niveaux de priorité</h4>
                      <button 
                        onClick={() => setShowModal({ type: 'priorites', item: {} })}
                        className="text-xs font-bold text-blue-600 hover:underline"
                      >
                        Ajouter une priorité
                      </button>
                    </div>
                    <div className="space-y-3">
                      {priorites.map(p => (
                        <div key={p.id} className="p-4 bg-slate-50 rounded-2xl flex items-center justify-between">
                          <div className="flex items-center">
                            <div className="w-10 h-10 rounded-xl flex items-center justify-center mr-4" style={{ backgroundColor: p.couleur + '20' }}>
                              <AlertCircle className="w-5 h-5" style={{ color: p.couleur }} />
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{p.nom}</div>
                              <div className="text-xs text-slate-500">Délai max: {p.delai_traitement} heures</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <button 
                              onClick={() => setShowModal({ type: 'priorites', item: p })}
                              className="p-2 hover:bg-white rounded-lg text-slate-400 hover:text-blue-600 transition-all"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteItem('priorites', p.id)}
                              className="p-2 hover:bg-white rounded-lg text-slate-400 hover:text-red-600 transition-all"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'archiving' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Paramètres d'Archivage</h3>
                    <p className="text-sm text-slate-500">Gestion du stockage à long terme.</p>
                  </div>
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Chemin du dossier d'archivage</label>
                      <div className="flex space-x-2">
                        <input 
                          type="text" 
                          className="flex-1 px-4 py-2 border border-slate-200 rounded-lg outline-none bg-slate-50"
                          value={settings.archive_path}
                          readOnly
                        />
                        <button className="px-4 py-2 bg-slate-200 text-slate-700 text-sm font-bold rounded-lg hover:bg-slate-300 transition-all">Parcourir</button>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                          checked={settings.archive_auto}
                          onChange={e => setSettings({...settings, archive_auto: e.target.checked})}
                        />
                        <div className="ml-3">
                          <div className="text-sm font-bold text-slate-900">Archivage automatique</div>
                          <div className="text-xs text-slate-500">Archiver après traitement final.</div>
                        </div>
                      </label>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Délai d'archivage (jours)</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                          value={settings.archive_delay}
                          onChange={e => setSettings({...settings, archive_delay: parseInt(e.target.value)})}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Export vers stockage externe (NAS / Serveur)</label>
                      <input 
                        type="text" 
                        placeholder="smb://192.168.1.100/archives"
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.archive_external}
                        onChange={e => setSettings({...settings, archive_external: e.target.value})}
                      />
                    </div>
                    <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        checked={settings.archive_compression}
                        onChange={e => setSettings({...settings, archive_compression: e.target.checked})}
                      />
                      <div className="ml-3">
                        <div className="text-sm font-bold text-slate-900">Compression automatique</div>
                        <div className="text-xs text-slate-500">Compresser les documents pour économiser de l'espace.</div>
                      </div>
                    </label>
                  </div>
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleSaveSettings(settings)}
                      className="flex items-center px-6 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'scan' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Paramètres de Numérisation</h3>
                    <p className="text-sm text-slate-500">Configuration des scanners et du traitement d'image.</p>
                  </div>
                  <div className="space-y-6">
                    <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        checked={settings.scan_enabled}
                        onChange={e => setSettings({...settings, scan_enabled: e.target.checked})}
                      />
                      <div className="ml-3">
                        <div className="text-sm font-bold text-slate-900">Activer le module de numérisation</div>
                        <div className="text-xs text-slate-500">Permet de scanner directement depuis l'interface.</div>
                      </div>
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Source du scanner</label>
                        <select 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                          value={settings.scan_source}
                          onChange={e => setSettings({...settings, scan_source: e.target.value})}
                        >
                          <option value="">Sélectionner un scanner...</option>
                          <option value="HP_OfficeJet_Pro">HP OfficeJet Pro (WIA)</option>
                          <option value="Brother_ADS">Brother ADS-2200 (TWAIN)</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Résolution (DPI)</label>
                        <select 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                          value={settings.scan_dpi}
                          onChange={e => setSettings({...settings, scan_dpi: parseInt(e.target.value)})}
                        >
                          <option value="150">150 DPI (Rapide)</option>
                          <option value="300">300 DPI (Standard)</option>
                          <option value="600">600 DPI (Haute Qualité)</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Format par défaut</label>
                        <select 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                          value={settings.scan_format}
                          onChange={e => setSettings({...settings, scan_format: e.target.value})}
                        >
                          <option value="PDF">PDF</option>
                          <option value="JPG">JPG</option>
                          <option value="PNG">PNG</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                          checked={settings.scan_compression}
                          onChange={e => setSettings({...settings, scan_compression: e.target.checked})}
                        />
                        <span className="ml-3 text-sm font-medium">Compression automatique</span>
                      </label>
                      <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                          checked={settings.scan_multipage}
                          onChange={e => setSettings({...settings, scan_multipage: e.target.checked})}
                        />
                        <span className="ml-3 text-sm font-medium">Numérisation multipage</span>
                      </label>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleSaveSettings(settings)}
                      className="flex items-center px-6 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'security' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Paramètres de Sécurité</h3>
                    <p className="text-sm text-slate-500">Protection des données et accès.</p>
                  </div>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Durée de session (minutes)</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                          value={settings.session_timeout}
                          onChange={e => setSettings({...settings, session_timeout: parseInt(e.target.value)})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Politique de mot de passe</label>
                        <select 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                          value={settings.password_policy}
                          onChange={e => setSettings({...settings, password_policy: e.target.value})}
                        >
                          <option value="low">Faible (6 caractères)</option>
                          <option value="medium">Moyenne (8 car. + chiffres)</option>
                          <option value="high">Forte (10 car. + maj. + spéciaux)</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Tentatives de connexion max.</label>
                        <input 
                          type="number" 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                          value={settings.max_login_attempts}
                          onChange={e => setSettings({...settings, max_login_attempts: parseInt(e.target.value)})}
                        />
                      </div>
                    </div>
                    <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        checked={settings.tfa_enabled}
                        onChange={e => setSettings({...settings, tfa_enabled: e.target.checked})}
                      />
                      <div className="ml-3">
                        <div className="text-sm font-bold text-slate-900">Activation double authentification (2FA)</div>
                        <div className="text-xs text-slate-500">Renforce la sécurité par un code mobile.</div>
                      </div>
                    </label>
                    <div className="p-4 bg-slate-900 rounded-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-sm font-bold text-white flex items-center">
                          <Activity className="w-4 h-4 mr-2 text-blue-400" /> Journalisation des actions
                        </h4>
                        <button 
                          onClick={() => setActiveTab('logs')}
                          className="text-xs text-blue-400 hover:underline"
                        >
                          Voir les logs complets
                        </button>
                      </div>
                      <div className="space-y-2">
                        {logs.slice(0, 3).map((log, i) => (
                          <div key={i} className="text-[10px] font-mono text-slate-400 border-b border-slate-800 pb-1 flex justify-between">
                            <span>{log.user_nom}: {log.action}</span>
                            <span>{new Date(log.created_at).toLocaleTimeString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleSaveSettings(settings)}
                      className="flex items-center px-6 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'notifications' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Système de Notifications</h3>
                    <p className="text-sm text-slate-500">Alertes et rappels automatiques.</p>
                  </div>
                  <div className="space-y-4">
                    <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        checked={settings.notify_email}
                        onChange={e => setSettings({...settings, notify_email: e.target.checked})}
                      />
                      <div className="ml-3">
                        <div className="text-sm font-bold text-slate-900">Notifications Email</div>
                        <div className="text-xs text-slate-500">Envoyer un email lors d'une nouvelle assignation.</div>
                      </div>
                    </label>
                    <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        checked={settings.notify_internal}
                        onChange={e => setSettings({...settings, notify_internal: e.target.checked})}
                      />
                      <div className="ml-3">
                        <div className="text-sm font-bold text-slate-900">Notifications Internes</div>
                        <div className="text-xs text-slate-500">Afficher des alertes dans l'interface.</div>
                      </div>
                    </label>
                    <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        checked={settings.notify_urgent}
                        onChange={e => setSettings({...settings, notify_urgent: e.target.checked})}
                      />
                      <div className="ml-3">
                        <div className="text-sm font-bold text-slate-900">Alerte courrier urgent</div>
                        <div className="text-xs text-slate-500">Notification immédiate pour les priorités hautes.</div>
                      </div>
                    </label>
                    <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                        checked={settings.notify_delay}
                        onChange={e => setSettings({...settings, notify_delay: e.target.checked})}
                      />
                      <div className="ml-3">
                        <div className="text-sm font-bold text-slate-900">Alerte retard traitement</div>
                        <div className="text-xs text-slate-500">Alerter quand le délai maximum est dépassé.</div>
                      </div>
                    </label>
                  </div>
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleSaveSettings(settings)}
                      className="flex items-center px-6 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'backup' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Paramètres de Sauvegarde</h3>
                    <p className="text-sm text-slate-500">Sécurisez vos données contre les pertes.</p>
                  </div>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                          checked={settings.backup_db_auto}
                          onChange={e => setSettings({...settings, backup_db_auto: e.target.checked})}
                        />
                        <span className="ml-3 text-sm font-medium">Sauvegarde auto. base de données</span>
                      </label>
                      <label className="flex items-center p-4 bg-slate-50 rounded-xl cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                          checked={settings.backup_doc_auto}
                          onChange={e => setSettings({...settings, backup_doc_auto: e.target.checked})}
                        />
                        <span className="ml-3 text-sm font-medium">Sauvegarde auto. documents</span>
                      </label>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Planification des backups</label>
                      <select 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={settings.backup_frequency}
                        onChange={e => setSettings({...settings, backup_frequency: e.target.value})}
                      >
                        <option value="daily">Quotidienne (00:00)</option>
                        <option value="weekly">Hebdomadaire (Dimanche)</option>
                        <option value="monthly">Mensuelle (1er du mois)</option>
                      </select>
                    </div>
                    <div className="p-6 bg-amber-50 rounded-2xl border border-amber-100">
                      <div className="flex items-center text-amber-800 font-bold mb-2">
                        <AlertCircle className="w-5 h-5 mr-2" /> Restauration de sauvegarde
                      </div>
                      <p className="text-sm text-amber-700 mb-4">Attention: La restauration d'une sauvegarde écrasera toutes les données actuelles. Cette action est irréversible.</p>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept=".db"
                        onChange={handleRestore}
                      />
                      <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="px-4 py-2 bg-amber-600 text-white text-sm font-bold rounded-lg hover:bg-amber-700 transition-all"
                      >
                        Lancer la restauration
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-4">
                    <button 
                      onClick={() => window.open('/api/backup')}
                      className="flex items-center px-6 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Sauvegarder maintenant
                    </button>
                    <button 
                      onClick={() => handleSaveSettings(settings)}
                      className="flex items-center px-6 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Enregistrer
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'logs' && (
                <div className="space-y-8">
                  <div className="border-b border-slate-100 pb-4">
                    <h3 className="text-lg font-bold text-slate-900">Journal d'Audit</h3>
                    <p className="text-sm text-slate-500">Historique complet des actions effectuées sur le système.</p>
                  </div>
                  <div className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider">
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Utilisateur</th>
                          <th className="px-4 py-3">Action</th>
                          <th className="px-4 py-3">Détails</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {logs.map((log) => (
                          <tr key={log.id} className="hover:bg-white transition-colors">
                            <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                              {new Date(log.created_at).toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-xs font-bold text-slate-700">{log.user_nom}</td>
                            <td className="px-4 py-3 text-xs text-slate-600">{log.action}</td>
                            <td className="px-4 py-3 text-xs text-slate-400 max-w-xs truncate">{log.details}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Modals */}
        <AnimatePresence>
          {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
              >
                <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900">
                    {showModal.item.id ? 'Modifier' : 'Ajouter'} {
                      showModal.type === 'departments' ? 'un Service' :
                      showModal.type === 'courrier-types' ? 'un Type' :
                      showModal.type === 'courrier-statuts' ? 'un Statut' : 'une Priorité'
                    }
                  </h3>
                  <button onClick={() => setShowModal(null)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors">
                    <X className="w-5 h-5 text-slate-500" />
                  </button>
                </div>
                <div className="p-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700">Nom</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                      value={showModal.item.nom || ''}
                      onChange={e => setShowModal({ ...showModal, item: { ...showModal.item, nom: e.target.value } })}
                    />
                  </div>

                  {showModal.type === 'departments' && (
                    <>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Code</label>
                        <input 
                          type="text" 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                          value={showModal.item.code || ''}
                          onChange={e => setShowModal({ ...showModal, item: { ...showModal.item, code: e.target.value } })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Description</label>
                        <textarea 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20 h-20"
                          value={showModal.item.description || ''}
                          onChange={e => setShowModal({ ...showModal, item: { ...showModal.item, description: e.target.value } })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Chef de service</label>
                        <select 
                          className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                          value={showModal.item.chef_id || ''}
                          onChange={e => setShowModal({ ...showModal, item: { ...showModal.item, chef_id: e.target.value ? parseInt(e.target.value) : null } })}
                        >
                          <option value="">Non assigné</option>
                          {users.map(u => (
                            <option key={u.id} value={u.id}>{u.nom_complet}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}

                  {(showModal.type === 'courrier-statuts' || showModal.type === 'priorites') && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Couleur</label>
                      <div className="flex items-center space-x-2">
                        <input 
                          type="color" 
                          className="w-12 h-10 p-1 rounded border border-slate-200"
                          value={showModal.item.couleur || '#3b82f6'}
                          onChange={e => setShowModal({ ...showModal, item: { ...showModal.item, couleur: e.target.value } })}
                        />
                        <input 
                          type="text" 
                          className="flex-1 px-4 py-2 border border-slate-200 rounded-lg outline-none"
                          value={showModal.item.couleur || '#3b82f6'}
                          onChange={e => setShowModal({ ...showModal, item: { ...showModal.item, couleur: e.target.value } })}
                        />
                      </div>
                    </div>
                  )}

                  {showModal.type === 'priorites' && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700">Délai de traitement (heures)</label>
                      <input 
                        type="number" 
                        className="w-full px-4 py-2 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500/20"
                        value={showModal.item.delai_traitement || 24}
                        onChange={e => setShowModal({ ...showModal, item: { ...showModal.item, delai_traitement: parseInt(e.target.value) } })}
                      />
                    </div>
                  )}
                </div>
                <div className="p-6 bg-slate-50 flex justify-end space-x-3">
                  <button 
                    onClick={() => setShowModal(null)}
                    className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={() => handleSaveItem(showModal.type, showModal.item)}
                    className="px-6 py-2 bg-blue-600 text-white text-sm font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/20"
                  >
                    Confirmer
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const OutgoingMailPage = () => {
  const [courriers, setCourriers] = useState<CourrierSortant[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    destinataire: '',
    objet: '',
    date: '',
    statut: ''
  });
  const [sortConfig, setSortConfig] = useState<{ key: keyof CourrierSortant, direction: 'asc' | 'desc' } | null>(null);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);

  useEffect(() => {
    fetchData();
  }, [searchParams.statut]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (searchParams.destinataire) queryParams.append('destinataire', searchParams.destinataire);
      if (searchParams.objet) queryParams.append('objet', searchParams.objet);
      if (searchParams.date) queryParams.append('date', searchParams.date);
      if (searchParams.statut) queryParams.append('statut', searchParams.statut);

      const [cRes, dRes] = await Promise.all([
        fetch(`/api/courrier-sortant?${queryParams.toString()}`),
        fetch('/api/departments')
      ]);
      
      let data = [];
      if (cRes.ok) {
        data = await cRes.json();
      }
      
      if (sortConfig) {
        data.sort((a: any, b: any) => {
          if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
          if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
          return 0;
        });
      }
      
      setCourriers(data);
      if (dRes.ok) setDepartments(await dRes.json());
    } catch (error) {
      console.error("Erreur lors de la récupération des courriers sortants:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (id: number) => {
    try {
      const res = await fetch(`/api/courrier-sortant/${id}/statut`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statut: 'Archivé' })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (error) {
      console.error("Erreur lors de l'archivage:", error);
    }
  };

  const handleSort = (key: keyof CourrierSortant) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  useEffect(() => {
    if (courriers.length > 0) {
      const sortedData = [...courriers].sort((a: any, b: any) => {
        if (!sortConfig) return 0;
        if (a[sortConfig.key] < b[sortConfig.key]) return sortConfig.direction === 'asc' ? -1 : 1;
        if (a[sortConfig.key] > b[sortConfig.key]) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
      setCourriers(sortedData);
    }
  }, [sortConfig]);

  const [formData, setFormData] = useState({
    destinataire: '',
    objet: '',
    reference: '',
    department_id: '',
    notes: '',
    document_base64: '' as string | null
  });

  const [isScanning, setIsScanning] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const startScanner = async () => {
    setIsScanning(true);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error("L'API MediaDevices n'est pas supportée par votre navigateur.");
      }
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      } catch (e) {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.error("Erreur d'accès à la caméra:", err);
      alert("Impossible d'accéder à la caméra.");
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
      const response = await fetch('/api/courrier-sortant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setShowModal(false);
        setFormData({
          destinataire: '',
          objet: '',
          reference: '',
          department_id: '',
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
        <h2 className="text-2xl font-bold text-slate-900">Courriers Sortants</h2>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center px-4 py-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-900/20"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nouveau Courrier Sortant
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl w-fit">
              {['', 'Brouillon', 'Envoyé', 'Validé'].map((s) => (
                <button
                  key={s}
                  onClick={() => setSearchParams({ ...searchParams, statut: s })}
                  className={cn(
                    "px-4 py-2 text-sm font-medium rounded-lg transition-all",
                    searchParams.statut === s 
                      ? "bg-white text-emerald-600 shadow-sm" 
                      : "text-slate-500 hover:text-slate-700 hover:bg-slate-200/50"
                  )}
                >
                  {s === '' ? 'Tous' : s}
                </button>
              ))}
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Recherche rapide..." 
                  className="w-full pl-10 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                  value={searchParams.objet}
                  onChange={e => setSearchParams({...searchParams, objet: e.target.value})}
                  onKeyDown={e => e.key === 'Enter' && fetchData()}
                />
              </div>
              <button 
                onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
                className={`p-2 rounded-lg transition-colors ${showAdvancedSearch ? 'bg-emerald-50 text-emerald-600' : 'text-slate-500 hover:bg-slate-100'}`}
              >
                <Filter className="w-5 h-5" />
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showAdvancedSearch && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-slate-200">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Destinataire</label>
                    <input 
                      type="text" 
                      placeholder="Nom du destinataire"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20"
                      value={searchParams.destinataire}
                      onChange={e => setSearchParams({...searchParams, destinataire: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Objet</label>
                    <input 
                      type="text" 
                      placeholder="Mots clés dans l'objet"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20"
                      value={searchParams.objet}
                      onChange={e => setSearchParams({...searchParams, objet: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Date d'émission</label>
                    <input 
                      type="date" 
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20"
                      value={searchParams.date}
                      onChange={e => setSearchParams({...searchParams, date: e.target.value})}
                    />
                  </div>
                </div>
                <div className="flex justify-end space-x-2 mt-4">
                  <button 
                    onClick={() => {
                      setSearchParams({ destinataire: '', objet: '', date: '', statut: '' });
                      fetchData();
                    }}
                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Réinitialiser
                  </button>
                  <button 
                    onClick={fetchData}
                    className="px-4 py-2 text-sm font-medium bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                  >
                    Rechercher
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('numero_courrier')}>
                  <div className="flex items-center">
                    N° Courrier
                    {sortConfig?.key === 'numero_courrier' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('date_emission')}>
                  <div className="flex items-center">
                    Date
                    {sortConfig?.key === 'date_emission' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('destinataire')}>
                  <div className="flex items-center">
                    Destinataire
                    {sortConfig?.key === 'destinataire' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('objet')}>
                  <div className="flex items-center">
                    Objet
                    {sortConfig?.key === 'objet' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('statut')}>
                  <div className="flex items-center">
                    Statut
                    {sortConfig?.key === 'statut' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courriers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <Send className="w-12 h-12 mx-auto mb-4 opacity-20" />
                    <p>Aucun courrier sortant trouvé</p>
                  </td>
                </tr>
              ) : (
                courriers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 text-sm font-medium text-emerald-600">{c.numero_courrier}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{formatDate(c.date_emission || c.created_at)}</td>
                    <td className="px-6 py-4 text-sm text-slate-900 font-medium">{c.destinataire}</td>
                    <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">{c.objet}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{c.department_nom}</td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "px-2 py-1 text-[10px] font-bold uppercase rounded-full",
                        c.statut === 'Envoyé' ? "bg-emerald-100 text-emerald-700" :
                        c.statut === 'Brouillon' ? "bg-slate-100 text-slate-700" :
                        "bg-blue-100 text-blue-700"
                      )}>
                        {c.statut}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                          <Printer className="w-4 h-4" />
                        </button>
                        {c.statut !== 'Archivé' && (
                          <button 
                            onClick={() => handleArchive(c.id)}
                            className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                            title="Archiver"
                          >
                            <Archive className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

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
                <h3 className="text-xl font-bold text-slate-900">Nouveau Courrier Sortant</h3>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Destinataire</label>
                    <input 
                      required
                      type="text" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      value={formData.destinataire}
                      onChange={e => setFormData({...formData, destinataire: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Référence</label>
                    <input 
                      type="text" 
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none"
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
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none"
                    value={formData.objet}
                    onChange={e => setFormData({...formData, objet: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-700">Service Émetteur</label>
                    <select 
                      required
                      className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none"
                      value={formData.department_id}
                      onChange={e => setFormData({...formData, department_id: e.target.value})}
                    >
                      <option value="">Sélectionner un service</option>
                      {departments.map(d => (
                        <option key={d.id} value={d.id}>{d.nom}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-slate-700">Notes / Observations</label>
                  <textarea 
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 outline-none h-24 resize-none"
                    value={formData.notes}
                    onChange={e => setFormData({...formData, notes: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700">Document Numérisé</label>
                  {isScanning ? (
                    <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
                      <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                      <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-4">
                        <button 
                          type="button"
                          onClick={captureImage}
                          className="p-4 bg-white rounded-full shadow-xl hover:scale-110 transition-transform"
                        >
                          <Camera className="w-6 h-6 text-blue-600" />
                        </button>
                        <button 
                          type="button"
                          onClick={stopScanner}
                          className="p-4 bg-red-500 rounded-full shadow-xl hover:scale-110 transition-transform"
                        >
                          <X className="w-6 h-6 text-white" />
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
                          </div>
                        ) : (
                          <div className="p-8 flex flex-col items-center justify-center text-slate-400">
                            <FileText className="w-16 h-16 mb-2 text-emerald-500" />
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
                            Annuler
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
                    className="px-6 py-2 bg-emerald-600 text-white font-medium rounded-xl hover:bg-emerald-700 transition-colors shadow-lg shadow-emerald-900/20"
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

const ArchivesPage = () => {
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [archives, setArchives] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedYear) {
      fetchArchives();
    }
  }, [selectedYear]);

  const fetchArchives = async () => {
    setLoading(true);
    try {
      const [incomingRes, outgoingRes] = await Promise.all([
        fetch(`/api/courrier-entrant?statut=Archivé&year=${selectedYear}`),
        fetch(`/api/courrier-sortant?statut=Archivé&year=${selectedYear}`)
      ]);
      
      let allArchives: any[] = [];
      
      if (incomingRes.ok) {
        const incomingData = await incomingRes.json();
        allArchives = [...allArchives, ...incomingData.map((d: any) => ({ ...d, type: 'Entrant' }))];
      }
      
      if (outgoingRes.ok) {
        const outgoingData = await outgoingRes.json();
        allArchives = [...allArchives, ...outgoingData.map((d: any) => ({ ...d, type: 'Sortant', numero_enregistrement: d.numero_courrier, date_reception: d.date_emission, expediteur: d.destinataire }))];
      }
      
      allArchives.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
      setArchives(allArchives);
    } catch (error) {
      console.error("Erreur lors de la récupération des archives:", error);
    } finally {
      setLoading(false);
    }
  };

  if (selectedYear) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setSelectedYear(null)}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-slate-500" />
            </button>
            <h2 className="text-2xl font-bold text-slate-900">Archives {selectedYear}</h2>
          </div>
          <div className="text-sm text-slate-500">
            {archives.length} document(s) trouvé(s)
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-slate-500">Chargement des archives...</div>
          ) : archives.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Type</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">N° Enregistrement</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Expéditeur/Dest.</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Objet</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {archives.map((item) => (
                    <tr key={`${item.type}-${item.id}`} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <span className={cn(
                          "px-2 py-0.5 text-[10px] font-bold uppercase rounded-full",
                          item.type === 'Entrant' ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"
                        )}>
                          {item.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{item.numero_enregistrement}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{item.date_reception}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{item.expediteur}</td>
                      <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">{item.objet}</td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <Archive className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500">Aucun document archivé trouvé pour l'année {selectedYear}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900">Archivage Numérique</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {['2024', '2025', '2026'].map(year => (
          <div 
            key={year} 
            onClick={() => setSelectedYear(year)}
            className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group hover:-translate-y-1"
          >
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
              <Archive className="w-6 h-6 text-blue-600 group-hover:text-white transition-colors" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Archives {year}</h3>
            <p className="text-sm text-slate-500">Gérer les documents archivés pour l'année {year}</p>
            <div className="mt-4 flex items-center text-sm font-medium text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
              Ouvrir le dossier
              <ChevronRight className="w-4 h-4 ml-1" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const LoginPage = ({ onLogin }: { onLogin: (user: User) => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      if (res.ok) {
        const user = await res.json();
        onLogin(user);
      } else {
        setError('Identifiants invalides');
      }
    } catch (err) {
      setError('Erreur de connexion au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="p-8 bg-blue-600 text-white text-center">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-md">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold">GESCO</h1>
          <p className="text-blue-100 text-sm mt-1">Gestion de Courrier & Archivage</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-xl flex items-center">
              <AlertCircle className="w-4 h-4 mr-2" />
              {error}
            </div>
          )}
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Nom d'utilisateur</label>
            <input 
              required
              type="text" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
              placeholder="admin"
              value={username}
              onChange={e => setUsername(e.target.value)}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Mot de passe</label>
            <input 
              required
              type="password" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>
          
          <button 
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50"
          >
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>
          
          <p className="text-center text-xs text-slate-400">
            &copy; 2026 GESCO - Tous droits réservés
          </p>
        </form>
      </motion.div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAuthReady, setIsAuthReady] = useState(false);

  useEffect(() => {
    const savedUser = localStorage.getItem('gesco_user');
    if (savedUser) {
      if (savedUser === 'undefined' || savedUser === 'null') {
        localStorage.removeItem('gesco_user');
      } else {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed && typeof parsed === 'object') {
            setCurrentUser(parsed);
          } else {
            localStorage.removeItem('gesco_user');
          }
        } catch (e) {
          console.error("Failed to parse user from localStorage", e);
          localStorage.removeItem('gesco_user');
        }
      }
    }
    setIsAuthReady(true);
  }, []);

  useEffect(() => {
    if (currentUser) {
      const fetchJson = async (url: string) => {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          const text = await res.text();
          if (!text || text === 'undefined' || text.startsWith('<!DOCTYPE')) return null;
          try {
            return JSON.parse(text);
          } catch (parseError) {
            console.error(`JSON parse error for ${url}:`, parseError, "Text content:", text.substring(0, 100));
            return null;
          }
        } catch (e) {
          console.error(`Fetch error for ${url}:`, e);
          return null;
        }
      };

      fetchJson('/api/stats').then(data => data && setStats(data));
      fetchJson('/api/settings').then(data => data && setSettings(data));
    }
  }, [activeTab, currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('gesco_user', JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('gesco_user');
    setActiveTab('dashboard');
  };

  if (!isAuthReady) return null;
  if (!currentUser) return <LoginPage onLogin={handleLogin} />;

  const isAdmin = currentUser.role_nom === 'Administrateur';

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
            
            {isAdmin && (
              <>
                <div className="my-4 border-t border-slate-800" />
                <SidebarItem 
                  icon={Users} 
                  label={isSidebarOpen ? "Utilisateurs" : ""} 
                  active={activeTab === 'users'} 
                  onClick={() => setActiveTab('users')} 
                />
                <SidebarItem 
                  icon={Settings} 
                  label={isSidebarOpen ? "Paramétrage" : ""} 
                  active={activeTab === 'settings'} 
                  onClick={() => setActiveTab('settings')} 
                />
              </>
            )}
          </nav>

          <div className="p-4 border-t border-slate-800">
            <button 
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-3 text-sm font-medium text-slate-400 hover:bg-red-500/10 hover:text-red-500 rounded-lg transition-colors"
            >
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
                <div className="text-sm font-bold text-slate-900">{currentUser.nom_complet}</div>
                <div className="text-xs text-slate-500">{currentUser.role_nom}</div>
              </div>
              <div className="w-10 h-10 bg-slate-200 rounded-full overflow-hidden flex items-center justify-center text-slate-500 font-bold">
                {currentUser.nom_complet.charAt(0)}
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
              {activeTab === 'users' && isAdmin && <UsersPage />}
              {activeTab === 'settings' && isAdmin && <ConfigurationPage />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
