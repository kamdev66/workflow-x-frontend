import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { api, Request, RequestStatus, RequestType } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  Plus,
  Loader2,
  Search,
  FileText,
  Calendar,
  DollarSign,
  Key,
  Eye,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { format, isValid } from 'date-fns';

export default function MyRequests() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const itemsPerPage = 10;

  useEffect(() => {
    fetchRequests();
  }, [currentPage, searchQuery]);

  const fetchRequests = async () => {
    setIsLoading(true);

    const response = await api.getMyRequests({
      currentPage: currentPage,
      limit: itemsPerPage,
      search: searchQuery,
    });

    if (response.code === 200 && response.data) {
      setRequests(response.data.list);
      setTotalPages(response.data.pagination.totalPage);
    }

    setIsLoading(false);
  };

  const renderDate = (value?: string) => {
    if (!value) return '--';
    const date = new Date(value);
    return isValid(date) ? format(date, 'MMM dd, yyyy') : '--';
  };

  const getStatusBadgeColor = (status: RequestStatus) => {
    switch (status) {
      case 'DRAFT':
        return 'bg-secondary text-secondary-foreground';
      case 'SUBMITTED':
        return 'bg-info/20 text-info border-info/30';
      case 'APPROVED':
        return 'bg-success/20 text-success border-success/30';
      case 'REJECTED':
        return 'bg-destructive/20 text-destructive border-destructive/30';
      default:
        return 'bg-muted text-muted-foreground';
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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between">
          <div>
            <h1 className="text-2xl font-bold">My Requests</h1>
            <p className="text-muted-foreground">
              View and manage your requests
            </p>
          </div>
          <Link to="/employee/requests/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              New Request
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between gap-4">
              <CardTitle>All Requests</CardTitle>
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by reason..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => {
                    setCurrentPage(1);
                    setSearchQuery(e.target.value);
                  }}
                />
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : requests.length === 0 ? (
              <div className="text-center text-muted-foreground py-10">
                No requests found
              </div>
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Reason</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map((request) => {
                      const Icon = getTypeIcon(request.requestType);
                      return (
                        <TableRow key={request._id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Icon className="h-4 w-4 text-primary" />
                              {request.requestType}
                            </div>
                          </TableCell>
                          <TableCell className="max-w-xs truncate">
                            {request.reason}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={getStatusBadgeColor(
                                request.requestStatus
                              )}
                            >
                              {request.requestStatus}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {renderDate(request.addedDate)}
                          </TableCell>
                          <TableCell>
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>

                {/* Pagination */}
                <div className="flex justify-between mt-4">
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
      </div>
    </DashboardLayout>
  );
}
