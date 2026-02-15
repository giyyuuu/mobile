import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import MobileLayout from '@/components/MobileLayout';
import { getPatient, updatePatient, getAppointments, getTreatments } from '@/lib/store';
import { Patient, Appointment, Treatment } from '@/types/clinic';
import { ArrowLeft, Edit2, Save, Phone, MapPin, FileText, Calendar, Stethoscope } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';

export default function PatientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<Partial<Patient>>({});

  useEffect(() => {
    if (!id) return;
    const p = getPatient(id);
    if (!p) { navigate('/patients'); return; }
    setPatient(p);
    setForm(p);
    setAppointments(getAppointments().filter(a => a.patientId === id).sort((a, b) => b.date.localeCompare(a.date)));
    setTreatments(getTreatments().filter(t => t.patientId === id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
  }, [id, navigate]);

  if (!patient) return null;

  const handleSave = () => {
    if (!form.fullName?.trim()) { toast.error('Name is required'); return; }
    updatePatient(patient.id, form);
    setPatient({ ...patient, ...form } as Patient);
    setEditing(false);
    toast.success('Patient updated');
  };

  const statusColor = (s: string) => {
    if (s === 'completed') return 'bg-success/10 text-success';
    if (s === 'cancelled') return 'bg-destructive/10 text-destructive';
    return 'bg-primary/10 text-primary';
  };

  return (
    <MobileLayout showFab={false}>
      <div className="space-y-5 animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-3">
          <button onClick={() => navigate('/patients')} className="p-1">
            <ArrowLeft className="w-5 h-5 text-foreground" />
          </button>
          <div className="flex-1">
            <h2 className="text-lg font-bold text-foreground">{patient.fullName}</h2>
            <p className="text-xs text-muted-foreground">{patient.age}y · {patient.gender}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => editing ? handleSave() : setEditing(true)}>
            {editing ? <Save className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
          </Button>
        </div>

        {/* Info Card */}
        <div className="bg-card rounded-xl border p-4 space-y-3">
          {editing ? (
            <>
              <Input value={form.fullName || ''} onChange={e => setForm({...form, fullName: e.target.value})} placeholder="Full Name" />
              <div className="grid grid-cols-2 gap-2">
                <Input type="number" value={form.age || ''} onChange={e => setForm({...form, age: parseInt(e.target.value)})} placeholder="Age" />
                <Input value={form.phone || ''} onChange={e => setForm({...form, phone: e.target.value})} placeholder="Phone" />
              </div>
              <Input value={form.address || ''} onChange={e => setForm({...form, address: e.target.value})} placeholder="Address" />
              <Textarea value={form.medicalHistory || ''} onChange={e => setForm({...form, medicalHistory: e.target.value})} placeholder="Medical History" rows={3} />
            </>
          ) : (
            <>
              {patient.phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span className="text-foreground">{patient.phone}</span>
                </div>
              )}
              {patient.address && (
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground" />
                  <span className="text-foreground">{patient.address}</span>
                </div>
              )}
              {patient.medicalHistory && (
                <div className="flex items-start gap-2 text-sm">
                  <FileText className="w-4 h-4 text-muted-foreground mt-0.5" />
                  <span className="text-foreground">{patient.medicalHistory}</span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Appointments */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Calendar className="w-4 h-4" /> Appointments ({appointments.length})
          </h3>
          {appointments.length === 0 ? (
            <p className="text-xs text-muted-foreground">No appointments</p>
          ) : (
            <div className="space-y-2">
              {appointments.map(a => (
                <div key={a.id} className="bg-card rounded-lg border p-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-foreground">{a.reason}</p>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColor(a.status)}`}>{a.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {(() => { try { return format(parseISO(a.date), 'MMM d, yyyy'); } catch { return a.date; } })()} at {a.time}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Treatments */}
        <div>
          <h3 className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
            <Stethoscope className="w-4 h-4" /> Treatments ({treatments.length})
          </h3>
          {treatments.length === 0 ? (
            <p className="text-xs text-muted-foreground">No treatments</p>
          ) : (
            <div className="relative border-l-2 border-primary/20 ml-2 space-y-4 pl-4">
              {treatments.map(t => (
                <div key={t.id} className="relative">
                  <div className="absolute -left-[21px] top-1 w-3 h-3 rounded-full bg-primary border-2 border-background" />
                  <div className="bg-card rounded-lg border p-3">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-foreground">{t.diagnosis}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${t.status === 'completed' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'}`}>
                        {t.status}
                      </span>
                    </div>
                    {t.prescription && <p className="text-xs text-muted-foreground mt-1">💊 {t.prescription}</p>}
                    {t.notes && <p className="text-xs text-muted-foreground mt-1">{t.notes}</p>}
                    <p className="text-[10px] text-muted-foreground mt-2">
                      {(() => { try { return format(parseISO(t.createdAt), 'MMM d, yyyy'); } catch { return ''; } })()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </MobileLayout>
  );
}
