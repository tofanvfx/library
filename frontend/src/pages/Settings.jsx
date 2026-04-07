import { Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
  return (
    <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
        <SettingsIcon className="w-8 h-8 text-gray-400" />
      </div>
      <h2 className="text-lg font-medium text-gray-800 mb-2">Settings</h2>
      <p className="text-sm text-gray-400 text-center max-w-xs">
        Account settings and preferences will be available here soon.
      </p>
    </div>
  );
}
