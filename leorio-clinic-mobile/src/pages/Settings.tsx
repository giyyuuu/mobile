import { useState, useEffect } from 'react';
import MobileLayout from '@/components/MobileLayout';
import { getPatients, getAppointments, getTreatments } from '@/lib/store';
import { Moon, Sun, Download, BarChart3, Users, Calendar, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [stats, setStats] = useState({ patients: 0, appointments: 0, treatments: 0 });

  useEffect(() => {
    setStats({
      patients: getPatients().length,
      appointments: getAppointments().length,
      treatments: getTreatments().length,
    });
  }, []);

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('leorio_dark', next ? '1' : '0');
  };

  const exportData = () => {
    const data = {
      patients: getPatients(),
      appointments: getAppointments(),
      treatments: getTreatments(),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leorio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported');
  };

  return (
    <MobileLayout title="Settings" showFab={false}>
      <div className="space-y-5 animate-fade-in">
        {/* Analytics */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4" /> Analytics
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Users, label: 'Patients', value: stats.patients, color: 'text-primary', bg: 'bg-primary/10' },
              { icon: Calendar, label: 'Appointments', value: stats.appointments, color: 'text-accent', bg: 'bg-accent/10' },
              { icon: Stethoscope, label: 'Treatments', value: stats.treatments, color: 'text-success', bg: 'bg-success/10' },
            ].map(s => (
              <div key={s.label} className="bg-card rounded-xl p-3 border text-center">
                <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center mx-auto mb-2`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
                <p className="text-lg font-bold text-foreground">{s.value}</p>
                <p className="text-[10px] text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Appearance */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">Appearance</h3>
          <button
            onClick={toggleDark}
            className="w-full bg-card rounded-xl border p-4 flex items-center justify-between active:bg-muted/50 transition-colors"
          >
            <div className="flex items-center gap-3">
              {dark ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-warning" />}
              <div className="text-left">
                <p className="text-sm font-medium text-foreground">Dark Mode</p>
                <p className="text-xs text-muted-foreground">{dark ? 'On' : 'Off'}</p>
              </div>
            </div>
            <div className={`w-10 h-6 rounded-full transition-colors flex items-center px-0.5 ${dark ? 'bg-primary' : 'bg-muted'}`}>
              <div className={`w-5 h-5 rounded-full bg-card shadow transition-transform ${dark ? 'translate-x-4' : ''}`} />
            </div>
          </button>
        </div>

        {/* Data */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-3">Data</h3>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={exportData}>
            <Download className="w-4 h-4" /> Export Data as JSON
          </Button>
        </div>

        {/* About */}
        <div className="bg-card rounded-xl border p-4 text-center">
          <p className="text-sm font-semibold text-foreground">Leorio Clinic Manager</p>
          <p className="text-xs text-muted-foreground mt-1">Version 1.0.0</p>
          <p className="text-xs text-muted-foreground">Mobile-first clinic management</p>
        </div>
      </div>
    </MobileLayout>
  );
}
