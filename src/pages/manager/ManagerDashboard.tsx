import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { Users, CheckSquare, Clock, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ManagerDashboard() {
  const { user } = useAuth();

  const stats = [
    { label: 'Team Members', value: '--', icon: Users, color: 'text-info' },
    { label: 'Pending Approvals', value: '--', icon: Clock, color: 'text-warning' },
    { label: 'Approved Today', value: '--', icon: CheckSquare, color: 'text-success' },
    { label: 'Needs Attention', value: '--', icon: AlertCircle, color: 'text-destructive' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Welcome Section */}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold">Welcome back, {user?.name}</h1>
          <p className="text-muted-foreground">Manage your team's requests and approvals.</p>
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

        {/* Quick Actions */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="glass">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common manager tasks</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Link
                to="/manager/requests"
                className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors group"
              >
                <div className="h-10 w-10 rounded-lg bg-warning/20 flex items-center justify-center group-hover:bg-warning/30 transition-colors">
                  <Clock className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="font-medium">Review Pending Requests</p>
                  <p className="text-sm text-muted-foreground">Approve or reject team requests</p>
                </div>
              </Link>
              <Link
                to="/manager/team"
                className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors group"
              >
                <div className="h-10 w-10 rounded-lg bg-info/20 flex items-center justify-center group-hover:bg-info/30 transition-colors">
                  <Users className="h-5 w-5 text-info" />
                </div>
                <div>
                  <p className="font-medium">View Team Members</p>
                  <p className="text-sm text-muted-foreground">See your assigned employees</p>
                </div>
              </Link>
            </CardContent>
          </Card>

          <Card className="glass">
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>Requests waiting for your review</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <CheckSquare className="h-12 w-12 mb-4" />
                <p className="text-sm">Connect to backend to see pending requests</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
