import { useState, useEffect } from 'react';
import MobileLayout from '@/components/MobileLayout';
import { getTreatments, getPatients, addTreatment, updateTreatment, deleteTreatment } from '@/lib/store';
import { Treatment, Patient } from '@/types/clinic';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, parseISO } from 'date-fns';
import { Stethoscope, Trash2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function Treatments() {
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<'all' | 'ongoing' | 'completed'>('all');

  const reload = () => {
    setTreatments(getTreatments().sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setPatients(getPatients());
  };
  useEffect(reload, []);

  const filtered = treatments.filter(t => filter === 'all' || t.status === filter);

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const patientId = fd.get('patientId') as string;
    const diagnosis = (fd.get('diagnosis') as string).trim();
    if (!patientId || !diagnosis) { toast.error('Fill required fields'); return; }
    addTreatment({
      patientId,
      diagnosis,
      prescription: (fd.get('prescription') as string) || '',
      notes: (fd.get('notes') as string) || '',
      followUpDate: (fd.get('followUpDate') as string) || '',
      status: 'ongoing',
    });
    toast.success('Treatment added');
    setShowForm(false);
    reload();
  };

  const tabs = [
    { key: 'all' as const, label: 'All' },
    { key: 'ongoing' as const, label: 'Ongoing' },
    { key: 'completed' as const, label: 'Completed' },
  ];

  return (
    <MobileLayout title="Treatments" onFabClick={() => setShowForm(true)}>
      <div className="space-y-4 animate-fade-in">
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

        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <Stethoscope className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No treatments found</p>
          </div>
        ) : (
          <div className="relative border-l-2 border-primary/20 ml-2 space-y-3 pl-4">
            {filtered.map(t => {
              const patient = patients.find(p => p.id === t.patientId);
              return (
                <div key={t.id} className="relative">
                  <div className={`absolute -left-[21px] top-3 w-3 h-3 rounded-full border-2 border-background ${t.status === 'completed' ? 'bg-success' : 'bg-primary'}`} />
                  <div className="bg-card rounded-xl border p-3">
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs text-muted-foreground">{patient?.fullName || 'Unknown'}</p>
                        <p className="text-sm font-medium text-foreground mt-0.5">{t.diagnosis}</p>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${
                        t.status === 'completed' ? 'bg-success/10 text-success' : 'bg-warning/10 text-warning'
                      }`}>{t.status}</span>
                    </div>
                    {t.prescription && <p className="text-xs text-muted-foreground mt-2">💊 {t.prescription}</p>}
                    {t.notes && <p className="text-xs text-muted-foreground mt-1">{t.notes}</p>}
                    {t.followUpDate && (
                      <p className="text-[10px] text-muted-foreground mt-2">
                        Follow-up: {(() => { try { return format(parseISO(t.followUpDate), 'MMM d, yyyy'); } catch { return t.followUpDate; } })()}
                      </p>
                    )}
                    <div className="flex gap-2 mt-2 border-t pt-2">
                      {t.status === 'ongoing' && (
                        <Button size="sm" variant="ghost" className="h-7 text-xs text-success" onClick={() => { updateTreatment(t.id, { status: 'completed' }); reload(); toast.success('Marked complete'); }}>
                          <CheckCircle className="w-3 h-3 mr-1" /> Complete
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive ml-auto" onClick={() => { deleteTreatment(t.id); reload(); toast.success('Deleted'); }}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {(() => { try { return format(parseISO(t.createdAt), 'MMM d, yyyy'); } catch { return ''; } })()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[85vh] overflow-y-auto">
          <SheetHeader><SheetTitle>New Treatment</SheetTitle></SheetHeader>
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
            <div>
              <Label>Diagnosis *</Label>
              <Input name="diagnosis" required maxLength={200} />
            </div>
            <div>
              <Label>Prescription</Label>
              <Textarea name="prescription" rows={2} maxLength={1000} />
            </div>
            <div>
              <Label>Notes</Label>
              <Textarea name="notes" rows={2} maxLength={1000} />
            </div>
            <div>
              <Label>Follow-up Date</Label>
              <Input name="followUpDate" type="date" />
            </div>
            <Button type="submit" className="w-full">Add Treatment</Button>
          </form>
        </SheetContent>
      </Sheet>
    </MobileLayout>
  );
}
