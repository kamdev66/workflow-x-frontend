import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { api, AuditLog } from '@/lib/api';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  Loader2,
  ScrollText,
  Search,
  ChevronLeft,
  ChevronRight,
  Clock,
} from 'lucide-react';
import { format, isValid } from 'date-fns';

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const itemsPerPage = 15;

  useEffect(() => {
    fetchLogs();
  }, [currentPage]);

  const fetchLogs = async () => {
    setIsLoading(true);

    const response = await api.getAuditLogs(currentPage, itemsPerPage);

    if (response.code === 200 && response.data) {
      setLogs(response.data.data);
      setTotalPages(response.data.totalPage);
    }

    setIsLoading(false);
  };

  const filteredLogs = logs.filter(
    (log) =>
      log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.entityType.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getActionBadgeColor = (action: string) => {
    if (action.includes('CREATE') || action.includes('ADD')) {
      return 'bg-success/20 text-success border-success/30';
    }
    if (action.includes('DELETE') || action.includes('REMOVE')) {
      return 'bg-destructive/20 text-destructive border-destructive/30';
    }
    if (action.includes('UPDATE') || action.includes('EDIT')) {
      return 'bg-info/20 text-info border-info/30';
    }
    if (action.includes('APPROVE')) {
      return 'bg-success/20 text-success border-success/30';
    }
    if (action.includes('REJECT')) {
      return 'bg-destructive/20 text-destructive border-destructive/30';
    }
    return 'bg-secondary text-secondary-foreground';
  };

  const getPerformerName = (log: AuditLog) => {
    if (typeof log.performedBy === 'object' && log.performedBy !== null) {
      return log.performedBy.name || log.performedBy.email || 'Unknown';
    }
    return 'System';
  };

  const renderDate = (dateValue?: string) => {
    if (!dateValue) return '--';

    const date = new Date(dateValue);
    if (!isValid(date)) return '--';

    return format(date, 'MMM dd, yyyy HH:mm');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-2xl font-bold">Audit Logs</h1>
          <p className="text-muted-foreground">
            Track all system activities and changes
          </p>
        </div>

        <Card className="glass">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ScrollText className="h-5 w-5" />
                  Activity Log
                </CardTitle>
                <CardDescription>
                  Complete history of system actions
                </CardDescription>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search logs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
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
            ) : filteredLogs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
                <ScrollText className="h-12 w-12 mb-4" />
                <p>No audit logs found</p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Timestamp</TableHead>
                        <TableHead>Action</TableHead>
                        <TableHead>Entity</TableHead>
                        <TableHead>Performed By</TableHead>
                        <TableHead>Details</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLogs.map((log) => (
                        <TableRow key={log._id}>
                          <TableCell className="whitespace-nowrap">
                            <div className="flex items-center gap-2 text-sm">
                              <Clock className="h-3 w-3 text-muted-foreground" />
                              {renderDate(log.addedDate)}
                            </div>
                          </TableCell>

                          <TableCell>
                            <Badge
                              variant="outline"
                              className={getActionBadgeColor(log.action)}
                            >
                              {log.action}
                            </Badge>
                          </TableCell>

                          <TableCell>
                            <span className="font-medium">
                              {log.entityType}
                            </span>
                            <span className="text-xs text-muted-foreground block">
                              {log.entityId}
                            </span>
                          </TableCell>

                          <TableCell>
                            {getPerformerName(log)}
                          </TableCell>

                          <TableCell className="max-w-xs truncate text-sm text-muted-foreground">
                            {log.previousState && log.newState
                              ? 'State changed'
                              : '--'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
                  <p className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </p>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((p) => Math.max(1, p - 1))
                      }
                      disabled={currentPage === 1}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setCurrentPage((p) =>
                          Math.min(totalPages, p + 1)
                        )
                      }
                      disabled={currentPage === totalPages}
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
