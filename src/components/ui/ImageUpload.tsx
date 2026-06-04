import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { supabase } from '@/src/lib/supabase';
import { UploadCloud, X, Link, ArrowLeftRight } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { toast } from 'react-toastify';
import { Input } from '@/src/components/ui/input';
import { Button } from '@/src/components/ui/button';

interface ImageUploadProps {
  bucketName: string;
  folderPath: string;
  maxFiles?: number;
  value: string[];
  onChange: (urls: string[]) => void;
  className?: string;
}

export function ImageUpload({ bucketName, folderPath, maxFiles = 5, value, onChange, className }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [pasteUrl, setPasteUrl] = useState('');

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (value.length + acceptedFiles.length > maxFiles) {
      toast.error(`You can only upload up to ${maxFiles} images.`);
      return;
    }

    setUploading(true);
    const newUrls: string[] = [];
    
    for (const file of acceptedFiles) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `${folderPath}/${fileName}`;

      const { error: uploadError, data } = await supabase.storage
        .from(bucketName)
        .upload(filePath, file);

      if (uploadError) {
        toast.error(`Error uploading ${file.name}: ${uploadError.message}`);
        console.error(uploadError);
        continue;
      }

      if (data) {
        const { data: publicUrlData } = supabase.storage
          .from(bucketName)
          .getPublicUrl(filePath);
        newUrls.push(publicUrlData.publicUrl);
      }
    }

    onChange([...value, ...newUrls]);
    setUploading(false);
  }, [bucketName, folderPath, maxFiles, value, onChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/jpeg': [],
      'image/png': [],
      'image/webp': []
    },
    disabled: uploading || value.length >= maxFiles
  } as any);

  const removeImage = (indexToRemove: number) => {
    onChange(value.filter((_, index) => index !== indexToRemove));
  };
  
  const moveImage = (index: number, direction: 'left' | 'right') => {
    if (direction === 'left' && index > 0) {
      const arr = [...value];
      [arr[index - 1], arr[index]] = [arr[index], arr[index - 1]];
      onChange(arr);
    } else if (direction === 'right' && index < value.length - 1) {
      const arr = [...value];
      [arr[index + 1], arr[index]] = [arr[index], arr[index + 1]];
      onChange(arr);
    }
  };

  const handleAddUrl = () => {
    if (!pasteUrl || !pasteUrl.startsWith('http')) {
      toast.error('Please enter a valid image URL');
      return;
    }
    if (value.length >= maxFiles) {
      toast.error(`Maximum ${maxFiles} images allowed`);
      return;
    }
    onChange([...value, pasteUrl]);
    setPasteUrl('');
  };

  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="flex gap-2 mb-2">
        <Input 
           placeholder="Paste image URL here..." 
           value={pasteUrl} 
           onChange={e => setPasteUrl(e.target.value)}
           className="flex-1"
           disabled={value.length >= maxFiles}
        />
        <Button 
          type="button" 
          variant="secondary" 
          onClick={handleAddUrl}
          disabled={value.length >= maxFiles || !pasteUrl}
        >
           <Link className="w-4 h-4 mr-2" /> Add URL
        </Button>
      </div>

      <div 
        {...getRootProps()} 
        className={cn(
          "border-2 border-dashed rounded-3xl p-8 transition-colors text-center cursor-pointer",
          isDragActive ? "border-primary bg-primary/5" : "border-neutral-300 dark:border-neutral-700 hover:border-primary/50",
          uploading || value.length >= maxFiles ? "opacity-50 cursor-not-allowed" : ""
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-14 h-14 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-500">
            {uploading ? (
               <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
            ) : (
               <UploadCloud className="w-6 h-6" />
            )}
          </div>
          <div>
            <p className="font-semibold text-neutral-900 dark:text-white">
              {isDragActive ? 'Drop your images here' : 'Drop images here or click to browse'}
            </p>
            <p className="text-sm text-neutral-500 mt-1">
              {value.length}/{maxFiles} images (JPEG, PNG, WEBP)
            </p>
          </div>
        </div>
      </div>
      
      {value.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {value.map((url, index) => (
            <div key={`${url}-${index}`} className="relative group aspect-square rounded-2xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 shadow-sm">
              <img src={url} alt={`Upload ${index}`} className="w-full h-full object-cover" />
              
              {/* Top Right Controls */}
              <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeImage(index); }}
                  className="w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-error"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

               {/* Bottom Controls */}
              <div className="absolute bottom-2 inset-x-2 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
                 <div className="flex gap-1 bg-black/50 backdrop-blur-md rounded-full p-1">
                    <button type="button" onClick={(e) => { e.stopPropagation(); moveImage(index, 'left'); }} disabled={index === 0} className="w-6 h-6 rounded-full flex items-center justify-center text-white disabled:opacity-30 hover:bg-white/20">
                      <ArrowLeftRight className="w-3 h-3" />
                    </button>
                 </div>
                 {index === 0 && (
                   <span className="px-2 py-1 bg-primary text-[10px] text-white font-medium rounded-full shadow-sm">
                     Cover image
                   </span>
                 )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
