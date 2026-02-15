import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MobileLayout from '@/components/MobileLayout';
import { getPatients, getAppointments, getTreatments } from '@/lib/store';
import { Patient, Appointment } from '@/types/clinic';
import { Users, Calendar, Stethoscope, Clock, ChevronRight } from 'lucide-react';
import { format, isToday, parseISO } from 'date-fns';

export default function Dashboard() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [treatmentCount, setTreatmentCount] = useState(0);

  useEffect(() => {
    setPatients(getPatients());
    setAppointments(getAppointments());
    setTreatmentCount(getTreatments().length);
  }, []);

  const todayAppts = appointments
    .filter(a => {
      try { return isToday(parseISO(a.date)) && a.status === 'scheduled'; } catch { return false; }
    })
    .sort((a, b) => a.time.localeCompare(b.time));

  const stats = [
    { icon: Users, label: 'Patients', value: patients.length, color: 'text-primary', bg: 'bg-primary/10' },
    { icon: Calendar, label: 'Today', value: todayAppts.length, color: 'text-accent', bg: 'bg-accent/10' },
    { icon: Stethoscope, label: 'Treatments', value: treatmentCount, color: 'text-success', bg: 'bg-success/10' },
  ];

  return (
    <MobileLayout title="Leorio Clinic" showFab={false}>
      <div className="space-y-5 animate-fade-in">
        {/* Greeting */}
        <div>
          <h2 className="text-2xl font-bold text-foreground">Good {getGreeting()} 👋</h2>
          <p className="text-sm text-muted-foreground mt-1">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {stats.map(s => (
            <div key={s.label} className="bg-card rounded-xl p-3 shadow-sm border">
              <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center mb-2`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <p className="text-xl font-bold text-foreground">{s.value}</p>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Today's Appointments */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground">Today's Appointments</h3>
            <button onClick={() => navigate('/appointments')} className="text-xs text-primary font-medium">View all</button>
          </div>
          {todayAppts.length === 0 ? (
            <div className="bg-card rounded-xl p-6 border text-center">
              <Calendar className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No appointments today</p>
            </div>
          ) : (
            <div className="space-y-2">
              {todayAppts.slice(0, 5).map(appt => {
                const patient = patients.find(p => p.id === appt.patientId);
                return (
                  <button
                    key={appt.id}
                    onClick={() => navigate('/appointments')}
                    className="w-full bg-card rounded-xl p-3 border flex items-center gap-3 active:bg-muted/50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4 text-primary" />
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{patient?.fullName || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground">{appt.time} · {appt.reason}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Patients */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-foreground">Recent Patients</h3>
            <button onClick={() => navigate('/patients')} className="text-xs text-primary font-medium">View all</button>
          </div>
          {patients.length === 0 ? (
            <div className="bg-card rounded-xl p-6 border text-center">
              <Users className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">No patients yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {patients.slice(-3).reverse().map(p => (
                <button
                  key={p.id}
                  onClick={() => navigate(`/patients/${p.id}`)}
                  className="w-full bg-card rounded-xl p-3 border flex items-center gap-3 active:bg-muted/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center shrink-0">
                    <span className="text-sm font-semibold text-secondary-foreground">{p.fullName.charAt(0)}</span>
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{p.fullName}</p>
                    <p className="text-xs text-muted-foreground">{p.age}y · {p.gender} · {p.phone}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </MobileLayout>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
