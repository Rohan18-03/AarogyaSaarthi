import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface AddRecordModalProps {
  open: boolean;
  onClose: () => void;
  onSaved?: () => void;
}

const AddRecordModal: React.FC<AddRecordModalProps> = ({ open, onClose, onSaved }) => {
  const { toast } = useToast();
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [type, setType] = useState('lab_report');
  const [provider, setProvider] = useState('');
  const [notes, setNotes] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFiles(e.target.files);
  };

  const uploadFiles = async (recordId: string) => {
    if (!files || files.length === 0) return [];
    const uploaded: any[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      const ext = f.name.split('.').pop();
      const key = `${recordId}/${Date.now()}-${i}.${ext}`;
      try {
        const { data, error } = await supabase.storage
          .from('records')
          .upload(key, f, { cacheControl: '3600', upsert: false });

        if (error) {
          // If bucket not found or other storage error, inform user and stop uploading further files
          // @ts-ignore - error_description may exist at runtime for storage errors
          const msg = (error && (error.message || error.error_description || JSON.stringify(error))) || 'Storage error';
          if (/bucket|not found|404/i.test(msg)) {
            toast({ title: 'Storage bucket missing', description: 'File upload skipped — storage bucket not found. Record saved without files.', variant: 'destructive' });
            return uploaded;
          }
          // For other errors, show message and continue to next file
          toast({ title: 'Upload failed', description: msg, variant: 'destructive' });
          continue;
        }

        const urlRes = supabase.storage.from('records').getPublicUrl(key);
        const publicURL = (urlRes as any)?.data?.publicUrl ?? (urlRes as any)?.data?.publicURL ?? '';
        uploaded.push({ url: publicURL, name: f.name, key });
      } catch (err: any) {
        const msg = err?.message ?? String(err);
        if (/bucket|not found|404/i.test(msg)) {
          toast({ title: 'Storage bucket missing', description: 'File upload skipped — storage bucket not found. Record saved without files.', variant: 'destructive' });
          return uploaded;
        }
        toast({ title: 'Upload error', description: msg || 'Unknown error', variant: 'destructive' });
        continue;
      }
    }
    return uploaded;
  };

  const { user } = useAuth();

  const handleSave = async () => {
    console.log('AddRecordModal: handleSave start');
    toast({ title: 'Saving', description: 'Uploading record...', duration: 2000 });
    if (!title) {
      toast({ title: 'Title required', description: 'Please enter a record title', variant: 'destructive' });
      return;
    }
    setLoading(true);
    try {
      const record = {
        title,
        patient_id: user?.id ?? null,
        date: date ? date : new Date().toISOString().split('T')[0],
        type,
        doctor_name: provider || null,
        description: notes || null,
        data: {},
        is_public: isPublic,
        created_at: new Date().toISOString(),
      } as any;

      const { data, error } = await supabase.from('health_records').insert([record]).select().single();
      if (error || !data) throw error || new Error('Insert failed');

      let uploaded: any[] = [];
      try {
        uploaded = await uploadFiles(data.id);
      } catch (err: any) {
        // uploadFiles now returns gracefully, but in case of unforeseen error, notify and continue
        console.error('uploadFiles error', err);
        toast({ title: 'Upload error', description: err?.message || 'Files could not be uploaded. Record saved without files.', variant: 'destructive' });
      }

      if (uploaded.length) {
        // Note: health_record_files table may not exist in schema; skipping insert
        console.log('Files uploaded (not inserted to DB):', uploaded);
      }

      toast({ title: 'Record saved', description: 'Your health record was uploaded.' });
      setLoading(false);
      onSaved && onSaved();
      onClose();
    } catch (err: any) {
      setLoading(false);
      toast({ title: 'Save failed', description: err?.message || 'Unable to save record', variant: 'destructive' });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-background rounded-2xl shadow-lg">
        <Card>
          <CardContent className="p-6">
            <h2 className="text-lg font-bold mb-3">Add Health Record</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="text-sm">Title</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Blood Test Report" />
              </div>
              <div>
                <label className="text-sm">Date</label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <label className="text-sm">Type</label>
                <select className="w-full p-2 border rounded" value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="lab_report">Lab Report</option>
                  <option value="vaccination">Vaccination</option>
                  <option value="prescription">Prescription</option>
                  <option value="imaging">Imaging</option>
                </select>
              </div>
              <div>
                <label className="text-sm">Hospital / Lab</label>
                <Input value={provider} onChange={(e) => setProvider(e.target.value)} placeholder="Hospital or lab name" />
              </div>
              <div className="md:col-span-2">
                <label className="text-sm">Notes</label>
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any additional details" />
              </div>
              <div className="flex items-center gap-3 md:col-span-2">
                <Switch checked={isPublic} onCheckedChange={(v) => setIsPublic(Boolean(v))} />
                <div>
                  <div className="text-sm font-medium">Make record public</div>
                  <div className="text-xs text-muted-foreground">If public, selected fields may be shared with providers</div>
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="text-sm">Upload files (images / pdf)</label>
                <input type="file" accept="image/*,.pdf" multiple onChange={handleFileChange} />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="button" onClick={handleSave} disabled={loading}>{loading ? 'Saving...' : 'Save Record'}</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddRecordModal;
