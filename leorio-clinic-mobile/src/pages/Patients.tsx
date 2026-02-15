import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MobileLayout from '@/components/MobileLayout';
import { getPatients, addPatient, deletePatient } from '@/lib/store';
import { Patient } from '@/types/clinic';
import { Search, Phone, Trash2, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

export default function Patients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);

  const reload = () => setPatients(getPatients());
  useEffect(reload, []);

  const filtered = patients.filter(p =>
    p.fullName.toLowerCase().includes(search.toLowerCase()) ||
    p.phone.includes(search)
  );

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const name = (fd.get('fullName') as string).trim();
    const age = parseInt(fd.get('age') as string);
    if (!name || isNaN(age)) { toast.error('Please fill required fields'); return; }
    addPatient({
      fullName: name,
      age,
      gender: (fd.get('gender') as Patient['gender']) || 'other',
      phone: (fd.get('phone') as string) || '',
      address: (fd.get('address') as string) || '',
      medicalHistory: (fd.get('medicalHistory') as string) || '',
    });
    toast.success('Patient added');
    setShowForm(false);
    reload();
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Delete ${name}?`)) {
      deletePatient(id);
      toast.success('Patient deleted');
      reload();
    }
  };

  return (
    <MobileLayout title="Patients" onFabClick={() => setShowForm(true)}>
      <div className="space-y-4 animate-fade-in">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or phone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 bg-card"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="w-4 h-4 text-muted-foreground" />
            </button>
          )}
        </div>

        {/* List */}
        <p className="text-xs text-muted-foreground">{filtered.length} patient{filtered.length !== 1 ? 's' : ''}</p>
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-sm">No patients found</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filtered.map(p => (
              <div key={p.id} className="bg-card rounded-xl border flex items-center overflow-hidden">
                <button
                  onClick={() => navigate(`/patients/${p.id}`)}
                  className="flex-1 flex items-center gap-3 p-3 active:bg-muted/50 transition-colors min-w-0"
                >
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-sm font-bold text-primary">{p.fullName.charAt(0)}</span>
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{p.fullName}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      {p.age}y · {p.gender}
                      {p.phone && <><Phone className="w-3 h-3 ml-1" />{p.phone}</>}
                    </p>
                  </div>
                </button>
                <button onClick={() => handleDelete(p.id, p.fullName)} className="p-3 text-destructive/60 hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Patient Sheet */}
      <Sheet open={showForm} onOpenChange={setShowForm}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[85vh] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>New Patient</SheetTitle>
          </SheetHeader>
          <form onSubmit={handleAdd} className="space-y-4 mt-4">
            <div>
              <Label htmlFor="fullName">Full Name *</Label>
              <Input id="fullName" name="fullName" required maxLength={100} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="age">Age *</Label>
                <Input id="age" name="age" type="number" min={0} max={150} required />
              </div>
              <div>
                <Label htmlFor="gender">Gender</Label>
                <Select name="gender" defaultValue="other">
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input id="phone" name="phone" type="tel" maxLength={20} />
            </div>
            <div>
              <Label htmlFor="address">Address</Label>
              <Input id="address" name="address" maxLength={200} />
            </div>
            <div>
              <Label htmlFor="medicalHistory">Medical History</Label>
              <Textarea id="medicalHistory" name="medicalHistory" rows={3} maxLength={2000} />
            </div>
            <Button type="submit" className="w-full">Add Patient</Button>
          </form>
        </SheetContent>
      </Sheet>
    </MobileLayout>
  );
}
