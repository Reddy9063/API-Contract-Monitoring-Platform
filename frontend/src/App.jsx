import React from 'react';
import { api } from './lib/api';
import { connectActivity, disconnectActivity } from './lib/activitySocket';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';

import { StatCard } from './components/ui/StatCard';
import { ApiStatusCard } from './components/ui/ApiStatusCard';
import { ActivityFeed } from './components/ui/ActivityFeed';
import { ApiRegistrationModal } from './components/ui/ApiRegistrationModal';
import { Server, Activity, AlertCircle, Plus, Zap } from 'lucide-react';

// Initial state matching the mock structure
const initialStats = {
  total: 0,
  health: 0,
  alerts: 0,
};

// Initial state for apis
const initialApis = [];

// Initial state for activities
const initialActivities = [];

const Dashboard = () => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const [stats, setStats] = React.useState(initialStats);
  const [activities, setActivities] = React.useState(initialActivities);
  const [apis, setApis] = React.useState(initialApis);
  const [isLoading, setIsLoading] = React.useState(true);

  const [sseStatus, setSseStatus] = React.useState('connecting');

  React.useEffect(() => {
    // Fetch Monitored APIs
    api.getMonitoredApis().then(data => {
      console.log('Monitored APIs Response:', data);
      const list = Array.isArray(data) ? data : [];
      setApis(list);
    }).catch(err => {
      console.error('Monitored APIs Error:', err);
    }).finally(() => setIsLoading(false));

    // Fetch Dashboard Stats
    api.getDashboardStats().then(data => {
      console.log('Dashboard Stats Response:', data);
      setStats({
        total: data.totalApis || 0,
        health: data.systemHealthScore || 0,
        alerts: data.activeAlerts || 0
      });
    }).catch(err => console.error('Dashboard Stats Error:', err));

    // Fetch Activity Feed
    api.getActivityFeed().then(data => {
      console.log('Activity Feed Response:', data);
      setActivities(Array.isArray(data) ? data : []);
    }).catch(err => console.error('Activity Feed Error:', err));

    // Subscribe to WebSocket activity updates (STOMP over SockJS)
    connectActivity((event) => {
      console.log('WebSocket activity event:', event);
      setSseStatus('connected');
      setActivities(prev => {
        const updated = [event, ...prev];
        return updated.slice(0, 10);
      });
    });

    return () => {
      disconnectActivity();
    };
  }, []);

  const handleRegister = async (data) => {
    console.log("Registering:", data);
    try {
      await api.registerApi(data);
      // Refresh the list of monitored APIs
      api.getMonitoredApis().then(data => {
        console.log('Refreshed Monitored APIs:', data);
        setApis(Array.isArray(data) ? data : []);
      }).catch(err => console.error('Error refreshing Monitored APIs:', err));

    } catch (error) {
      console.error("Registration failed:", error);
      const message = error.response?.data?.["Error Message"] || "Failed to register API";
      throw new Error(message);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <ApiRegistrationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onRegister={handleRegister}
      />

      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Monitor your API contracts in real-time</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="gradient-btn flex items-center gap-2 self-start"
        >
          <Plus className="w-4 h-4" /> Add API
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Column: Stats & Grid */}
        <div className="lg:col-span-3 space-y-6">
          {/* Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <StatCard title="Total APIs" value={stats.total} icon={Server} />
            <StatCard title="System Health" value={`${stats.health}%`} icon={Activity} color="emerald" trend={2} />
            <StatCard title="Active Alerts" value={stats.alerts} icon={AlertCircle} color="amber" trend={-1} />
          </div>

          {/* Main Grid Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold tracking-tight">Monitored APIs</h2>
              <span className={`status-badge border ${sseStatus === 'connected' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                sseStatus === 'error' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                  'bg-amber-500/10 text-amber-400 border-amber-500/20'
                }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${sseStatus === 'connected' ? 'bg-emerald-400' :
                  sseStatus === 'error' ? 'bg-rose-400' : 'bg-amber-400'
                  } animate-pulse`} />
                {sseStatus === 'connected' ? 'Live' : sseStatus === 'error' ? 'Offline' : 'Connecting'}
              </span>
            </div>
          </div>

          {/* API Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="skeleton h-40 rounded-2xl" />
              ))}
            </div>
          ) : apis.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-neon-purple-500/10 to-neon-blue-500/10 flex items-center justify-center">
                <Zap className="w-8 h-8 text-neon-purple-400/50" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No APIs Monitored Yet</h3>
              <p className="text-sm text-muted-foreground mb-4">Start by registering your first OpenAPI specification</p>
              <button onClick={() => setIsModalOpen(true)} className="gradient-btn">
                <Plus className="w-4 h-4 inline mr-1.5" /> Register Your First API
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {apis.map(api => (
                <ApiStatusCard key={api.id} api={api} />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Activity Feed */}
        <div className="lg:col-span-1">
          <div className="glass-card rounded-2xl p-5 h-full">
            <ActivityFeed activities={activities} />
          </div>
        </div>
      </div>
    </div>
  );
};

const HistoryPage = () => (
  <div className="glass-card rounded-2xl p-8 text-center animate-fade-in">
    <h2 className="text-lg font-semibold mb-2">History</h2>
    <p className="text-sm text-muted-foreground">View complete change history across all your APIs.</p>
  </div>
);

const ActivityPage = () => (
  <div className="glass-card rounded-2xl p-8 text-center animate-fade-in">
    <h2 className="text-lg font-semibold mb-2">Activity Log</h2>
    <p className="text-sm text-muted-foreground">Browse all monitoring activity and system events.</p>
  </div>
);

const SettingsPage = () => (
  <div className="glass-card rounded-2xl p-8 text-center animate-fade-in">
    <h2 className="text-lg font-semibold mb-2">Settings</h2>
    <p className="text-sm text-muted-foreground">Configure your monitoring preferences and integrations.</p>
  </div>
);

import ApiDetailsPage from './pages/ApiDetailsPage';
import ApiRegistryPage from './pages/ApiRegistryPage';
import AlertsPage from './pages/AlertsPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="api/:id" element={<ApiDetailsPage />} />
          <Route path="registry" element={<ApiRegistryPage />} />
          <Route path="alerts" element={<AlertsPage />} />
          <Route path="history" element={<HistoryPage />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
