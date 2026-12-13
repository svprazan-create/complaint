import { Sun, Moon } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';

const SettingsPage = () => {
  const { theme, toggleTheme, user } = useAuth();

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-1">Settings</h1>
        <p className="text-sm text-slate-400 mb-6">
          Customize your ResolveHub workspace preferences
        </p>

        <div className="bg-[#172033] border border-slate-800 rounded-2xl p-6 space-y-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium">Appearance Theme</h3>
              <p className="text-sm text-slate-400">
                Switch between Dark Navy and Light mode
              </p>
            </div>
            <button
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B1020] border border-slate-700 hover:border-violet-500 text-sm font-medium transition-colors"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-violet-400" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>
          </div>

          <div className="border-t border-slate-800 pt-5">
            <h3 className="font-medium mb-1">Account Role</h3>
            <p className="text-sm text-slate-400">
              You are currently signed in as{' '}
              <span className="text-violet-400 font-medium capitalize">
                {user?.role}
              </span>
              .
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
