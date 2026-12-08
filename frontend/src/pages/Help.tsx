import { Search, ChevronDown, ChevronUp, Link as LinkIcon, Github, Twitter, Mail, BookOpen, Code, Zap, Shield } from 'lucide-react';
import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@components/ui';

const FAQ_CATEGORIES = [
  { id: 'getting-started', label: 'Getting Started', icon: BookOpen },
  { id: 'features', label: 'Features', icon: Zap },
  { id: 'account', label: 'Account & Billing', icon: Shield },
  { id: 'integrations', label: 'Integrations', icon: LinkIcon },
];

const FAQ_DATA = {
  'getting-started': [
    {
      q: 'How do I create my first board?',
      a: 'Click the "New Board" button on the Boards page. Give it a name, optional description, and choose a color. You can then start adding tasks to it immediately.',
    },
    {
      q: 'Can I import tasks from other tools?',
      a: 'Yes! We support importing from Trello, Asana, Jira, and CSV files. Go to Settings → Integrations to connect your accounts and start an import.',
    },
    {
      q: 'How do I invite team members?',
      a: 'Open a board, click "Share" in the top right, and enter their email addresses. They will receive an invitation to join your workspace.',
    },
  ],
  features: [
    {
      q: 'What are task priorities and how do they work?',
      a: 'Tasks have four priority levels: Low, Medium, High, and Urgent. Urgent tasks appear at the top of columns and show a red indicator. You can filter and sort by priority.',
    },
    {
      q: 'Can I create custom statuses?',
      a: 'Currently we support four fixed statuses: To Do, In Progress, In Review, and Done. Custom workflows are on our roadmap for Q2 2025.',
    },
    {
      q: 'How does the due date reminder work?',
      a: 'Enable "Push: Due dates" in Settings → Notifications. You will receive a notification 24 hours before a task is due, and again on the due date.',
    },
    {
      q: 'Is there a calendar view?',
      a: 'Yes! Click the "Calendar" tab on any board to see tasks with due dates in a monthly calendar view. You can drag tasks to reschedule them.',
    },
  ],
  account: [
    {
      q: 'How do I change my plan?',
      a: 'Go to Settings → Account → Billing. You can upgrade, downgrade, or cancel your subscription at any time. Changes take effect immediately.',
    },
    {
      q: 'What payment methods do you accept?',
      a: 'We accept all major credit cards (Visa, Mastercard, Amex), PayPal, and bank transfers for annual plans over $500.',
    },
    {
      q: 'Can I delete my account?',
      a: 'Yes, go to Settings → Account → Danger Zone. This action is irreversible and will delete all your data within 30 days.',
    },
  ],
  integrations: [
    {
      q: 'Which GitHub features are supported?',
      a: 'You can link pull requests to tasks, auto-close tasks when PRs are merged, and see commit history on task cards. Configure in Settings → Integrations → GitHub.',
    },
    {
      q: 'How does the Slack integration work?',
      a: 'Connect a Slack workspace, then choose which channels receive notifications for task assignments, comments, due dates, and status changes.',
    },
    {
      q: 'Can I use webhooks for custom integrations?',
      a: 'Yes, on Pro and Enterprise plans. Go to Settings → Integrations → Webhooks to configure endpoints for task events.',
    },
  ],
};

export function Help() {
  const [activeCategory, setActiveCategory] = useState('getting-started');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});

  const filteredFAQ = Object.entries(FAQ_DATA).flatMap(([category, items]) =>
    items
      .filter((item) =>
        item.q.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.a.toLowerCase().includes(searchQuery.toLowerCase())
      )
      .map((item) => ({ ...item, category }))
  );

  const toggleItem = (question: string) => {
    setExpandedItems((prev) => ({ ...prev, [question]: !prev[question] }));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in">
      <div>
        <h1 className="text-2xl font-bold text-surface-900">Help Center</h1>
        <p className="text-surface-500 mt-1">Find answers to common questions</p>
      </div>

      <Card>
        <CardContent className="p-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-surface-400" />
            <input
              type="text"
              placeholder="Search help articles..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <nav className="space-y-1" aria-label="Help categories">
              {FAQ_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                    activeCategory === cat.id
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-surface-600 hover:bg-surface-100 hover:text-surface-900'
                  }`}
                >
                  <cat.icon className="w-5 h-5 flex-shrink-0" />
                  <span>{cat.label}</span>
                </button>
              ))}
            </nav>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-4">
          {(searchQuery.trim()
            ? filteredFAQ
            : FAQ_DATA[activeCategory as keyof typeof FAQ_DATA]
          ).map((item) => {
            const isExpanded = expandedItems[item.q];
            return (
              <Card key={item.q} className="card-hover">
                <CardContent className="p-0">
                  <button
                    onClick={() => toggleItem(item.q)}
                    className="w-full p-5 flex items-center justify-between text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
                  >
                    <div className="flex-1 pr-4">
                      <p className="font-medium text-surface-900">{item.q}</p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-surface-500 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-surface-500 flex-shrink-0" />
                    )}
                  </button>
                  {isExpanded && (
                    <div className="px-5 pb-5 border-t border-surface-100 animate-slide-down">
                      <p className="text-surface-600 leading-relaxed">{item.a}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="border-primary-200 bg-primary-50">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Code className="w-6 h-6 text-primary-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-surface-900">Still need help?</h3>
              <p className="text-surface-600 mt-1 mb-4">
                Can't find what you're looking for? Our team is here to help.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button variant="primary">
                  <Mail className="w-4 h-4" />
                  Contact Support
                </Button>
                <Button variant="secondary">
                  <Github className="w-4 h-4" />
                  GitHub Issues
                </Button>
                <Button variant="secondary">
                  <Twitter className="w-4 h-4" />
                  Twitter
                </Button>
                <Button variant="ghost">
                  <BookOpen className="w-4 h-4" />
                  Documentation
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}