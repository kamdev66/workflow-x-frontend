import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { FileText, Clock, CheckCircle, XCircle, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function EmployeeDashboard() {
  const { user } = useAuth();

  const stats = [
    { label: 'Total Requests', value: '--', icon: FileText, color: 'text-info' },
    { label: 'Pending', value: '--', icon: Clock, color: 'text-warning' },
    { label: 'Approved', value: '--', icon: CheckCircle, color: 'text-success' },
    { label: 'Rejected', value: '--', icon: XCircle, color: 'text-destructive' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Welcome back, {user?.name}</h1>
            <p className="text-muted-foreground">Create and track your requests.</p>
          </div>
          <Link to="/employee/requests/new">
            <Button className="gradient-primary">
              <PlusCircle className="h-4 w-4 mr-2" />
              New Request
            </Button>
          </Link>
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

        {/* Quick Actions & Request Types */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="glass">
            <CardHeader>
              <CardTitle>Create New Request</CardTitle>
              <CardDescription>Choose a request type to get started</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <RequestTypeCard
                href="/employee/requests/new?type=LEAVE"
                icon="🏖️"
                title="Leave Request"
                description="Request time off from work"
              />
              <RequestTypeCard
                href="/employee/requests/new?type=EXPENSE"
                icon="💰"
                title="Expense Claim"
                description="Submit expense reimbursement"
              />
              <RequestTypeCard
                href="/employee/requests/new?type=ACCESS"
                icon="🔑"
                title="Access Request"
                description="Request system or resource access"
              />
            </CardContent>
          </Card>

          <Card className="glass">
            <CardHeader>
              <CardTitle>Recent Requests</CardTitle>
              <CardDescription>Your latest submissions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                <FileText className="h-12 w-12 mb-4" />
                <p className="text-sm">Connect to backend to see your requests</p>
                <Link to="/employee/requests" className="mt-4">
                  <Button variant="outline" size="sm">
                    View All Requests
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

function RequestTypeCard({
  href,
  icon,
  title,
  description,
}: {
  href: string;
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      to={href}
      className="flex items-center gap-4 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors group"
    >
      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-xl group-hover:bg-primary/20 transition-colors">
        {icon}
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </Link>
  );
}
