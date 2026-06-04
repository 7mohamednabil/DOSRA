import { Building2 } from 'lucide-react';

export default function GenericAdminView({ title, description }: { title: string, description: string }) {
  return (
    <div className="flex flex-col min-h-screen bg-neutral-100 dark:bg-neutral-900">
      <div className="bg-white dark:bg-neutral-800 px-8 pt-8 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-neutral-500 mt-1">{description}</p>
      </div>

      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center max-w-md">
           <div className="w-20 h-20 bg-neutral-200 dark:bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
             <Building2 className="w-10 h-10 text-neutral-400" />
           </div>
           <h2 className="text-2xl font-bold mb-2">Coming Soon</h2>
           <p className="text-neutral-500">The {title} module is currently being provisioned as part of the phase 2 platform rollout.</p>
        </div>
      </div>
    </div>
  );
}
