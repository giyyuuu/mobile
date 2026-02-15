import { useState, useEffect } from 'react';
import MobileLayout from '@/components/MobileLayout';
import { getAppointments, getPatients, addAppointment, updateAppointment, deleteAppointment } from '@/lib/store';
import { Appointment, Patient } from '@/types/clinic';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, parseISO, isToday, isFuture, isPast } from 'date-fns';
import { Clock, Trash2, Check, X } from 'lucide-react';
import { toast } from 'sonner';

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'today' | 'upcoming' | 'past'>('today');

  const reload = () => {
    setAppointments(getAppointments().sort((a, b) => {
      const dc = a.date.localeCompare(b.date);
      return dc !== 0 ? dc : a.time.localeCompare(b.time);
    }));
    setPatients(getPatients());
  };
  useEffect(reload, []);

  const filtered = appointments.filter(a => {
    try {
      const d = parseISO(a.date);
      if (filter === 'today') return isToday(d);
      if (filter === 'upcoming') return isFuture(d) && !isToday(d);
      return isPast(d) && !isToday(d);
    } catch { return false; }
  });

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const patientId = fd.get('patientId') as string;
    const date = fd.get('date') as string;
    const time = fd.get('time') as string;
    const reason = (fd.get('reason') as string).trim();
    if (!patientId || !date || !time || !reason) { toast.error('Fill all fields'); return; }
    addAppointment({ patientId, date, time, reason, status: 'scheduled' });
    toast.success('Appointment created');
    setShowForm(false);
    reload();
  };

  const statusColor = (s: string) => {
    if (s === 'completed') return 'bg-success/10 text-success';
    if (s === 'cancelled') return 'bg-destructive/10 text-destructive';
    return 'bg-primary/10 text-primary';
  };

  const tabs = [
    { key: 'today' as const, label: 'Today' },
    { key: 'upcoming' as const, label: 'Upcoming' },
    { key: 'past' as const, label: 'Past' },
  ];

  return (
    <MobileLayout title="Appointments" onFabClick={() => setShowForm(true)}>
      <div className="space-y-4 animate-fade-in">
        {/* Tabs */}
        <div className="flex bg-muted rounded-lg p-1">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setFilter(t.key)}
              className={`flex-1 text-xs font-medium py-2 rounded-md transition-colors ${
                filter === t.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* List */}
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No {filter} appointments</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(a => {
              const patient = patients.find(p => p.id === a.patientId);
              return (
                <div key={a.id} className="bg-card rounded-xl border p-3">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground truncate">{patient?.fullName || 'Unknown'}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{a.reason}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {(() => { try { return format(parseISO(a.date), 'MMM d'); } catch { return a.date; } })()} at {a.time}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${statusColor(a.status)}`}>{a.status}</span>
                    </div>
                  </div>
                  {a.status === 'scheduled' && (
                    <div className="flex gap-2 mt-3 border-t pt-2">
                      <Button size="sm" variant="ghost" className="flex-1 h-8 text-xs text-success" onClick={() => { updateAppointment(a.id, { status: 'completed' }); reload(); toast.success('Marked complete'); }}>
                        <Check className="w-3 h-3 mr-1" /> Complete
                      </Button>
                      <Button size="sm" variant="ghost" className="flex-1 h-8 text-xs text-destructive" onClick={() => { updateAppointment(a.id, { status: 'cancelled' }); reload(); toast.success('Cancelled'); }}>
                        <X className="w-3 h-3 mr-1" /> Cancel
                      </Button>
                      <Button size="sm" variant="ghost" className="h-8 text-xs text-muted-foreground" onClick={() => { deleteAppointment(a.id); reload(); toast.success('Deleted'); }}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Sheet */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[85vh] overflow-y-auto">
          <SheetHeader><SheetTitle>New Appointment</SheetTitle></SheetHeader>
          <form onSubmit={handleAdd} className="space-y-4 mt-4">
            <div>
              <Label>Patient *</Label>
              <Select name="patientId">
                <SelectTrigger><SelectValue placeholder="Select patient" /></SelectTrigger>
                <SelectContent>
                  {patients.map(p => <SelectItem key={p.id} value={p.id}>{p.fullName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Date *</Label>
                <Input name="date" type="date" required />
              </div>
              <div>
                <Label>Time *</Label>
                <Input name="time" type="time" required />
              </div>
            </div>
            <div>
              <Label>Reason *</Label>
              <Input name="reason" required maxLength={200} placeholder="Reason for visit" />
            </div>
            <Button type="submit" className="w-full">Create Appointment</Button>
          </form>
        </SheetContent>
      </Sheet>
    </MobileLayout>
  );
}
