import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { Users, FileText, GitBranch, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();

  const stats = [
    { label: 'Total Users', value: '--', icon: Users, color: 'text-info' },
    { label: 'Active Requests', value: '--', icon: FileText, color: 'text-warning' },
    { label: 'Approval Flows', value: '--', icon: GitBranch, color: 'text-primary' },
    { label: 'Processed Today', value: '--', icon: TrendingUp, color: 'text-success' },
  ];

  const recentActivity = [
    { action: 'User created', user: 'John Doe', time: '2 hours ago', type: 'create' },
    { action: 'Request approved', user: 'Jane Smith', time: '3 hours ago', type: 'approve' },
    { action: 'Request rejected', user: 'Mike Johnson', time: '5 hours ago', type: 'reject' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Welcome Section */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">Welcome back, {user?.name}</h1>
          <p className="text-muted-foreground">Here's what's happening in your system today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card 
                key={stat.label} 
                className="glass animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {stat.label}
                  </CardTitle>
                  <Icon className={`h-4 w-4 ${stat.color}`} />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Quick Actions & Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Quick Actions */}
          <Card className="glass">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Frequently used admin functions</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <QuickAction
                href="/admin/users"
                icon={Users}
                title="Manage Users"
                description="Add, edit, or remove users"
              />
              <QuickAction
                href="/admin/approval-flows"
                icon={GitBranch}
                title="Approval Flows"
                description="Configure approval workflows"
              />
              <QuickAction
                href="/admin/audit-logs"
                icon={FileText}
                title="View Audit Logs"
                description="Track system activities"
              />
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="glass">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest actions in the system</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className={`h-8 w-8 rounded-full flex items-center justify-center ${
                      activity.type === 'create' ? 'bg-info/20' :
                      activity.type === 'approve' ? 'bg-success/20' : 'bg-destructive/20'
                    }`}>
                      {activity.type === 'create' && <Users className="h-4 w-4 text-info" />}
                      {activity.type === 'approve' && <CheckCircle className="h-4 w-4 text-success" />}
                      {activity.type === 'reject' && <XCircle className="h-4 w-4 text-destructive" />}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">{activity.user}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {activity.time}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

function QuickAction({ 
  href, 
  icon: Icon, 
  title, 
  description 
}: { 
  href: string; 
  icon: React.ElementType; 
  title: string; 
  description: string; 
}) {
  return (
    <a
      href={href}
      className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors group"
    >
      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </a>
  );
}
