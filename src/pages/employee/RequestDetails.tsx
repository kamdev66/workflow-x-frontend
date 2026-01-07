import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { api, RequestWithHistory, RequestStatus, RequestType } from '@/lib/api';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Loader2,
  ArrowLeft,
  Calendar,
  DollarSign,
  Key,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  User,
} from 'lucide-react';
import { format } from 'date-fns';

export default function RequestDetails() {
  const { requestId } = useParams<{ requestId: string }>();
  const [request, setRequest] = useState<RequestWithHistory | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (requestId) {
      fetchRequest();
    }
  }, [requestId]);

  const fetchRequest = async () => {
    setIsLoading(true);
    const response = await api.getRequestDetails(requestId!);
    if (response.success && response.data) {
      setRequest(response.data);
    }
    setIsLoading(false);
  };

  const getStatusBadgeColor = (status: RequestStatus) => {
    switch (status) {
      case 'DRAFT':
        return 'bg-secondary text-secondary-foreground';
      case 'SUBMITTED':
        return 'bg-info/20 text-info border-info/30';
      case 'PENDING_APPROVAL':
        return 'bg-warning/20 text-warning border-warning/30';
      case 'APPROVED':
        return 'bg-success/20 text-success border-success/30';
      case 'REJECTED':
        return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'CANCELLED':
        return 'bg-muted text-muted-foreground';
      default:
        return '';
    }
  };

  const getTypeIcon = (type: RequestType) => {
    switch (type) {
      case 'LEAVE':
        return Calendar;
      case 'EXPENSE':
        return DollarSign;
      case 'ACCESS':
        return Key;
      default:
        return FileText;
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  if (!request) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-lg font-medium">Request not found</p>
          <Link to="/employee/requests" className="mt-4">
            <Button variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Requests
            </Button>
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const TypeIcon = getTypeIcon(request.type);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <Link to="/employee/requests">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-2xl font-bold">{request.title}</h1>
            <p className="text-muted-foreground">Request #{request._id.slice(-8)}</p>
          </div>
          <Badge variant="outline" className={getStatusBadgeColor(request.status)}>
            {request.status.replace('_', ' ')}
          </Badge>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TypeIcon className="h-5 w-5 text-primary" />
                  {request.type} Request
                </CardTitle>
                <CardDescription>
                  Created on {format(new Date(request.createdAt), 'MMMM dd, yyyy')}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-muted-foreground">Description</Label>
                  <p className="mt-1">{request.description}</p>
                </div>

                {request.amount && (
                  <div>
                    <Label className="text-muted-foreground">Amount</Label>
                    <p className="mt-1 text-lg font-semibold">₹{request.amount}</p>
                  </div>
                )}

                {(request.startDate || request.endDate) && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {request.startDate && (
                      <div>
                        <Label className="text-muted-foreground">Start Date</Label>
                        <p className="mt-1">{format(new Date(request.startDate), 'MMMM dd, yyyy')}</p>
                      </div>
                    )}
                    {request.endDate && (
                      <div>
                        <Label className="text-muted-foreground">End Date</Label>
                        <p className="mt-1">{format(new Date(request.endDate), 'MMMM dd, yyyy')}</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Approval History */}
            <Card className="glass">
              <CardHeader>
                <CardTitle>Approval History</CardTitle>
                <CardDescription>Track the progress of your request</CardDescription>
              </CardHeader>
              <CardContent>
                {request.history && request.history.length > 0 ? (
                  <div className="space-y-4">
                    {request.history.map((action, index) => (
                      <div key={action._id} className="flex items-start gap-4">
                        <div
                          className={`h-10 w-10 rounded-full flex items-center justify-center ${
                            action.action === 'APPROVED'
                              ? 'bg-success/20'
                              : 'bg-destructive/20'
                          }`}
                        >
                          {action.action === 'APPROVED' ? (
                            <CheckCircle className="h-5 w-5 text-success" />
                          ) : (
                            <XCircle className="h-5 w-5 text-destructive" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-medium">
                              {action.action} by {action.performedBy?.name || 'Unknown'}
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(action.createdAt), 'MMM dd, HH:mm')}
                            </span>
                          </div>
                          {action.comments && (
                            <p className="text-sm text-muted-foreground mt-1">
                              "{action.comments}"
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {action.previousStatus} → {action.newStatus}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                    <Clock className="h-10 w-10 mb-2" />
                    <p>No approval actions yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-lg">Status Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <TimelineItem
                    status="Created"
                    date={format(new Date(request.createdAt), 'MMM dd, HH:mm')}
                    isCompleted
                  />
                  <TimelineItem
                    status="Submitted"
                    isCompleted={request.status !== 'DRAFT'}
                    isActive={request.status === 'SUBMITTED'}
                  />
                  <TimelineItem
                    status="Under Review"
                    isCompleted={['APPROVED', 'REJECTED'].includes(request.status)}
                    isActive={request.status === 'PENDING_APPROVAL'}
                  />
                  <TimelineItem
                    status={request.status === 'REJECTED' ? 'Rejected' : 'Approved'}
                    isCompleted={['APPROVED', 'REJECTED'].includes(request.status)}
                    isFinal
                    isRejected={request.status === 'REJECTED'}
                  />
                </div>
              </CardContent>
            </Card>

            {request.currentApprover && (
              <Card className="glass">
                <CardHeader>
                  <CardTitle className="text-lg">Current Approver</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <User className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">
                        {typeof request.currentApprover === 'object'
                          ? request.currentApprover.name
                          : 'Manager'}
                      </p>
                      <p className="text-xs text-muted-foreground">Awaiting action</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`text-sm font-medium ${className || ''}`}>{children}</p>
  );
}

function TimelineItem({
  status,
  date,
  isCompleted = false,
  isActive = false,
  isFinal = false,
  isRejected = false,
}: {
  status: string;
  date?: string;
  isCompleted?: boolean;
  isActive?: boolean;
  isFinal?: boolean;
  isRejected?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <div
        className={`h-3 w-3 rounded-full ${
          isCompleted
            ? isRejected
              ? 'bg-destructive'
              : 'bg-success'
            : isActive
            ? 'bg-warning animate-pulse'
            : 'bg-muted'
        }`}
      />
      <div className="flex-1">
        <p
          className={`text-sm ${
            isCompleted || isActive ? 'text-foreground' : 'text-muted-foreground'
          }`}
        >
          {status}
        </p>
        {date && <p className="text-xs text-muted-foreground">{date}</p>}
      </div>
    </div>
  );
}
