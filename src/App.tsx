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
  Filter,
  Edit,
  AlertCircle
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
import type { CourrierEntrant, CourrierSortant, DashboardStats, AppSettings, Department, User } from './types';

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

const SettingsPage = () => {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    fetch('/api/settings')
      .then(res => res.ok ? res.json() : Promise.reject("Erreur serveur"))
      .then(setSettings)
      .catch(err => console.error("Erreur lors du chargement des paramètres:", err));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (response.ok) {
        alert('Paramètres enregistrés');
      } else {
        alert('Erreur lors de l\'enregistrement');
      }
    } catch (error) {
      console.error(error);
      alert('Erreur de connexion');
    }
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
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('numero_enregistrement')}>
                  <div className="flex items-center">
                    N° Courrier
                    {sortConfig?.key === 'numero_enregistrement' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </div>
                </th>
                <th className="px-6 py-4 cursor-pointer hover:bg-slate-100" onClick={() => handleSort('date_envoi')}>
                  <div className="flex items-center">
                    Date
                    {sortConfig?.key === 'date_envoi' && (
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
                    <td className="px-6 py-4 text-sm font-medium text-emerald-600">{c.numero_enregistrement}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{formatDate(c.date_envoi || c.created_at)}</td>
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
    fetch('/api/stats')
      .then(res => res.ok ? res.json() : Promise.reject("Erreur stats"))
      .then(setStats)
      .catch(err => console.error(err));
      
    fetch('/api/settings')
      .then(res => res.ok ? res.json() : Promise.reject("Erreur settings"))
      .then(setSettings)
      .catch(err => console.error(err));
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
              {activeTab === 'users' && <UsersPage />}
              {activeTab === 'settings' && <SettingsPage />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
