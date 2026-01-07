import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { api, Request, RequestStatus, RequestType } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Loader2,
  CheckSquare,
  Search,
  Check,
  X,
  FileText,
  Calendar,
  DollarSign,
  Key,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { format } from 'date-fns';

// Debounce hook for search
function useDebounce<T>(value: T, delay = 500) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debounced;
}

export default function TeamRequests() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 500);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const [isApproveDialogOpen, setIsApproveDialogOpen] = useState(false);
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [comments, setComments] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, [currentPage, debouncedSearch]);

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const response = await api.getTeamRequests({
        search: debouncedSearch || undefined,
        currentPage,
        limit: itemsPerPage,
      });

      if (response.code === 200 && response.data) {
        console.log('setRequests',response);
        setRequests(response?.data?.list || []);
        setTotalPages(response?.data?.totalPage || 1);
      } else {
        toast.error('Failed to fetch requestssss');
      }
    } catch (err) {
      console.log('errrrr',err);
      toast.error('Failed to fetch requests',err);
    }
    setIsLoading(false);
  };

  const openApproveDialog = (request: Request) => {
    setSelectedRequest(request);
    setIsApproveDialogOpen(true);
  };

  const openRejectDialog = (request: Request) => {
    setSelectedRequest(request);
    setIsRejectDialogOpen(true);
  };

  const handleApprove = async () => {
    if (!selectedRequest) return;
    setIsSubmitting(true);
    const response = await api.approveRequest(selectedRequest._id, comments);
    setIsSubmitting(false);

    if (response.success) {
      toast.success('Request approved successfully');
      setIsApproveDialogOpen(false);
      setComments('');
      setSelectedRequest(null);
      fetchRequests();
    } else {
      toast.error(response.error || 'Failed to approve request');
    }
  };

  const handleReject = async () => {
    if (!selectedRequest || !rejectReason.trim()) {
      toast.error('Please provide a reason for rejection');
      return;
    }

    setIsSubmitting(true);
    const response = await api.rejectRequest(selectedRequest._id, rejectReason);
    setIsSubmitting(false);

    if (response.success) {
      toast.success('Request rejected');
      setIsRejectDialogOpen(false);
      setRejectReason('');
      setSelectedRequest(null);
      fetchRequests();
    } else {
      toast.error(response.error || 'Failed to reject request');
    }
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

  const getCreatorName = (request: any) =>
    request.employee?.name || 'Unknown';

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Team Requests</h1>
          <p className="text-muted-foreground">Review and approve your team's requests</p>
        </div>

        <Card className="glass">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <CheckSquare className="h-5 w-5" />
                  Pending Approvals
                </CardTitle>
                <CardDescription>
                  Page {currentPage} of {totalPages}
                </CardDescription>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search requests..."
                  value={searchQuery}
                  onChange={(e) => {
                    setCurrentPage(1);
                    setSearchQuery(e.target.value);
                  }}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : requests.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <CheckSquare className="h-12 w-12 mb-4" />
                <p className="text-lg font-medium">No pending requests</p>
                <p className="text-sm">All caught up!</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Requested By</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {requests.map((request) => {
                        {console.log('req12345',request)as any} 
                        const TypeIcon = getTypeIcon(request.requestType);
                        return (
                          <TableRow key={request._id}>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                                  <TypeIcon className="h-4 w-4 text-primary" />
                                </div>
                                <span className="font-medium">{request.requestType}</span>
                              </div>
                            </TableCell>
                            <TableCell>{getCreatorName(request)}</TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className={getStatusBadgeColor(request?.requestStatus)}
                              >
                                {request?.requestStatus?.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(request.addedDate), 'MMM dd, yyyy')}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-success hover:text-success hover:bg-success/10"
                                  onClick={() => openApproveDialog(request)}
                                >
                                  <Check className="h-4 w-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                  onClick={() => openRejectDialog(request)}
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  Reject
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => p - 1)}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => p + 1)}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Approve Dialog */}
        <Dialog open={isApproveDialogOpen} onOpenChange={setIsApproveDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Approve Request</DialogTitle>
              <DialogDescription>
                Confirm approval for "{selectedRequest?.requestType}"
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="text-sm text-muted-foreground">Request Reason:</p>
                <p className="font-medium mt-1">{selectedRequest?.reason}</p>
                {selectedRequest?.amount && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Amount: ₹{selectedRequest.amount}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Comments (optional)</Label>
                <Textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder="Add any comments..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsApproveDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleApprove}
                disabled={isSubmitting}
                className="bg-success hover:bg-success/90"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Approve Request
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Reject Dialog */}
        <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Request</DialogTitle>
              <DialogDescription>
                Provide a reason for rejecting "{selectedRequest?.requestType}"
              </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-4">
              <div className="p-4 rounded-lg bg-secondary/50">
                <p className="text-sm text-muted-foreground">Request Reason:</p>
                <p className="font-medium mt-1">{selectedRequest?.reason}</p>
              </div>
              <div className="space-y-2">
                <Label>Reason for Rejection *</Label>
                <Textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="Please provide a reason..."
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleReject}
                disabled={isSubmitting || !rejectReason.trim()}
                variant="destructive"
              >
                {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Reject Request
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
