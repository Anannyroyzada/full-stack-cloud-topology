import { User, Bell, Palette, Globe, Save, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Input, Badge } from '@components/ui';

export function Settings() {
  const [activeTab, setActiveTab] = useState<'profile' | 'notifications' | 'appearance' | 'integrations'>('profile');
  const [saving, setSaving] = useState(false);

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'integrations', label: 'Integrations', icon: Globe },
  ];

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSaving(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Settings</h1>
        <p className="text-surface-500 mt-1">Manage your account and preferences</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <Card className="lg:w-64 flex-shrink-0">
          <CardContent className="p-2">
            <nav className="space-y-1" aria-label="Settings categories">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
                  }`}
                >
                  <tab.icon className="w-5 h-5 flex-shrink-0" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </CardContent>
        </Card>

        <div className="flex-1">
          {activeTab === 'profile' && <ProfileTab onSave={handleSave} saving={saving} />}
          {activeTab === 'notifications' && <NotificationsTab onSave={handleSave} saving={saving} />}
          {activeTab === 'appearance' && <AppearanceTab onSave={handleSave} saving={saving} />}
          {activeTab === 'integrations' && <IntegrationsTab />}
        </div>
      </div>
    </div>
  );
}

function ProfileTab({ onSave, saving }: { onSave: () => void; saving: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>Manage your personal information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-10 h-10 text-primary-600" />
          </div>
          <div>
            <Button variant="secondary">Change Avatar</Button>
            <p className="text-sm text-surface-500 mt-1">JPG, PNG or GIF. Max 2MB.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input label="Full Name" defaultValue="Alex Chen" />
          <Input label="Email" type="email" defaultValue="alex@example.com" />
          <Input label="Username" defaultValue="alexchen" />
          <Input label="Role" defaultValue="Admin" disabled />
        </div>
        <div className="pt-4 border-t border-surface-200 flex justify-end">
          <Button onClick={onSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function NotificationsTab({ onSave, saving }: { onSave: () => void; saving: boolean }) {
  const notifications = [
    { id: 'email_tasks', label: 'Task assignments', description: 'Get notified when tasks are assigned to you', enabled: true },
    { id: 'email_comments', label: 'Comments', description: 'Get notified when someone comments on your tasks', enabled: true },
    { id: 'email_mentions', label: 'Mentions', description: 'Get notified when you are mentioned', enabled: true },
    { id: 'email_daily', label: 'Daily summary', description: 'Receive a daily digest of your tasks', enabled: false },
    { id: 'push_tasks', label: 'Push: Task updates', description: 'Receive push notifications for task changes', enabled: true },
    { id: 'push_due', label: 'Push: Due dates', description: 'Get reminded about upcoming due dates', enabled: true },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Configure how you want to be notified</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {notifications.map((n) => (
          <div key={n.id} className="flex items-center justify-between p-4 bg-surface-50 rounded-lg">
            <div className="flex-1">
              <p className="font-medium text-surface-900">{n.label}</p>
              <p className="text-sm text-surface-500">{n.description}</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                defaultChecked={n.enabled}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600" />
            </label>
          </div>
        ))}
        <div className="pt-4 border-t border-surface-200 flex justify-end">
          <Button onClick={onSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function AppearanceTab({ onSave, saving }: { onSave: () => void; saving: boolean }) {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Appearance</CardTitle>
        <CardDescription>Customize how TaskFlow looks</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <label className="label">Theme</label>
          <div className="grid grid-cols-3 gap-3">
            {(['light', 'dark', 'system'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={`p-4 rounded-lg border-2 transition-all flex flex-col items-center gap-2 ${
                  theme === t
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-surface-200 hover:border-surface-300'
                }`}
              >
                <span className="text-lg">
                  {t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '💻'}
                </span>
                <span className="font-medium capitalize">{t}</span>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label">Density</label>
          <div className="grid grid-cols-2 gap-3">
            {(['comfortable', 'compact'] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDensity(d)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  density === d
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-surface-200 hover:border-surface-300'
                }`}
              >
                <span className="font-medium capitalize">{d}</span>
                <span className="text-sm text-surface-500">
                  {d === 'comfortable' ? 'More spacing' : 'Less spacing'}
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="pt-4 border-t border-surface-200 flex justify-end">
          <Button onClick={onSave} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function IntegrationsTab() {
  const integrations = [
    { name: 'GitHub', description: 'Connect repositories for task references', status: 'connected', icon: '🐙' },
    { name: 'Slack', description: 'Receive notifications in Slack channels', status: 'disconnected', icon: '💬' },
    { name: 'Jira', description: 'Sync tasks with Jira projects', status: 'disconnected', icon: '📋' },
    { name: 'Google Calendar', description: 'Sync due dates with your calendar', status: 'connected', icon: '📅' },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Integrations</CardTitle>
        <CardDescription>Connect TaskFlow with your favorite tools</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {integrations.map((integration) => (
          <div key={integration.name} className="flex items-center justify-between p-4 bg-surface-50 rounded-lg">
            <div className="flex items-center gap-4">
              <span className="text-2xl">{integration.icon}</span>
              <div>
                <p className="font-medium text-surface-900">{integration.name}</p>
                <p className="text-sm text-surface-500">{integration.description}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant={integration.status === 'connected' ? 'success' : 'gray'}>
                {integration.status === 'connected' ? 'Connected' : 'Disconnected'}
              </Badge>
              <Button
                variant={integration.status === 'connected' ? 'secondary' : 'primary'}
                size="sm"
              >
                {integration.status === 'connected' ? 'Manage' : 'Connect'}
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}