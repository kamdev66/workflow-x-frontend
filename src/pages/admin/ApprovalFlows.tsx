import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { api, ApprovalFlow, CreateApprovalFlowData, RequestType, UserRole } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle
} from '@/components/ui/card';
import {
  Dialog, DialogContent, DialogDescription, DialogHeader,
  DialogTitle, DialogTrigger, DialogFooter
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Loader2, GitBranch, ArrowRight, Trash2, Pencil } from 'lucide-react';

export default function ApprovalFlows() {
  const [flows, setFlows] = useState<ApprovalFlow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingFlow, setEditingFlow] = useState<ApprovalFlow | null>(null);

  const [formData, setFormData] = useState<CreateApprovalFlowData>({
    requestType: 'LEAVE',
    minAmount: null,
    maxAmount: null,
    approvers: [],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchFlows();
  }, []);

  const fetchFlows = async () => {
    setIsLoading(true);
    const response = await api.getApprovalFlows();
    console.log('getApproval',response);
    if (response.code==200 && response.data.data) setFlows(response.data.data);

    // if (response.code==200 && response.data.data) setFlows(response.data);
    setIsLoading(false);
  };

  const handleSaveFlow = async () => {
    if (formData.approvers.length === 0) {
      toast.error('Please add at least one approver');
      return;
    }

    setIsSubmitting(true);

    let response;
    if (editingFlow) {
      response = await api.updateApprovalFlow(editingFlow._id, formData);
    } else {
      response = await api.createApprovalFlow(formData);
    }
    // console.log('response123', response);
    setIsSubmitting(false);

    if (response?.data?.flow) {
      toast.success(editingFlow ? "Flow updated" : "Flow created");
      setIsDialogOpen(false);
      resetForm();
      fetchFlows();
    } else {
      toast.error("Failed to save flow");
    }
  };

  const openEditDialog = (flow: ApprovalFlow) => {
    setEditingFlow(flow);
    setFormData({
      requestType: flow.requestType,
      minAmount: flow.minAmount ?? null,
      maxAmount: flow.maxAmount ?? null,
      approvers: flow.approvers,
    });
    setIsDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      requestType: 'LEAVE',
      minAmount: null,
      maxAmount: null,
      approvers: [],
    });
    setEditingFlow(null);
  };

  const addApprover = () => {
    setFormData(prev => ({
      ...prev,
      approvers: [
        ...prev.approvers,
        { role: 'MANAGER', order: prev.approvers.length + 1 }
      ],
    }));
  };

  const removeApprover = (index: number) => {
    setFormData(prev => ({
      ...prev,
      approvers: prev.approvers
        .filter((_, i) => i !== index)
        .map((a, i) => ({ ...a, order: i + 1 })),
    }));
  };

  // const updateApprover = (index: number, role: UserRole) => {
  //   setFormData(prev => ({
  //     ...prev,
  //     approvers: prev.approvers.map((a, i) =>
  //       i === index ? { ...a, role } : a
  //     ),
  //   }));
  // };

  const getTypeBadgeColor = (type: RequestType) => {
    switch (type) {
      case 'LEAVE': return 'bg-info/20 text-info border-info/30';
      case 'EXPENSE': return 'bg-success/20 text-success border-success/30';
      case 'ACCESS': return 'bg-warning/20 text-warning border-warning/30';
      default: return '';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">

        {/* Header + Create */}
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Approval Flows</h1>
            <p className="text-muted-foreground">
              Configure dynamic approval workflows
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="gradient-primary">
                <Plus className="h-4 w-4 mr-2" />
                Create Flow
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingFlow ? 'Edit Approval Flow' : 'Create Approval Flow'}
                </DialogTitle>
                <DialogDescription>
                  Define rules and approval chain
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 py-4">

                {/* Request Type */}
                <div className="space-y-2">
                  <Label>Request Type *</Label>
                  <Select
                    value={formData.requestType}
                    onValueChange={(value: RequestType) =>
                      setFormData(prev => ({ ...prev, requestType: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="LEAVE">Leave</SelectItem>
                      <SelectItem value="EXPENSE">Expense</SelectItem>
                      <SelectItem value="ACCESS">Access</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Amount Rules */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Min Amount</Label>
                    <Input
                      type="number"
                      value={formData.minAmount ?? ""}
                      onChange={(e) =>
                        setFormData(prev => ({
                          ...prev,
                          minAmount: e.target.value ? Number(e.target.value) : null
                        }))
                      }
                    />
                  </div>

                  <div>
                    <Label>Max Amount</Label>
                    <Input
                      type="number"
                      value={formData.maxAmount ?? ""}
                      onChange={(e) =>
                        setFormData(prev => ({
                          ...prev,
                          maxAmount: e.target.value ? Number(e.target.value) : null
                        }))
                      }
                    />
                  </div>
                </div>

                {/* Approvers */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <Label>Approval Chain *</Label>
                    <Button variant="outline" size="sm" onClick={addApprover}>
                      <Plus className="h-3 w-3 mr-1" />
                      Add
                    </Button>
                  </div>

                  {formData.approvers.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Add approvers to define workflow
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {formData.approvers.map((a, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 rounded-lg bg-secondary/50">
                          <span className="text-xs text-muted-foreground w-6">#{a.order}</span>

                          <Select
                            value={a.role}
                          // onValueChange={(value: UserRole) =>
                          //   updateApprover(index, value)
                          // }
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="MANAGER">Manager</SelectItem>
                              <SelectItem value="FINANCE">Finance</SelectItem>
                              <SelectItem value="ADMIN">Admin</SelectItem>
                            </SelectContent>
                          </Select>

                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeApprover(index)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>

                          {index < formData.approvers.length - 1 && (
                            <ArrowRight className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSaveFlow} disabled={isSubmitting} className="gradient-primary">
                  {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingFlow ? 'Update Flow' : 'Create Flow'}
                </Button>
              </DialogFooter>

            </DialogContent>
          </Dialog>
        </div>

        {/* LIST */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : flows.length === 0 ? (
          <Card className="glass">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <GitBranch className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-lg font-medium">No approval flows yet</p>
              <p className="text-muted-foreground mb-4">
                Create your first approval workflow
              </p>
              <Button onClick={() => setIsDialogOpen(true)} className="gradient-primary">
                <Plus className="h-4 w-4 mr-2" />
                Create Flow
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {flows.map((flow, i) => (
              <Card key={flow._id} className="glass animate-slide-up">
                <CardHeader>
                  <div className="flex justify-between">
                    <div>
                      <CardTitle className="text-lg">{flow.requestType} Flow</CardTitle>
                      <CardDescription>
                        <Badge variant="outline" className={getTypeBadgeColor(flow.requestType)}>
                          {flow.requestType}
                        </Badge>
                      </CardDescription>

                      {flow.minAmount !== null || flow.maxAmount !== null ? (
                        <p className="text-xs mt-2 text-muted-foreground">
                          Range: {flow.minAmount ?? 'Any'} – {flow.maxAmount ?? 'Any'}
                        </p>
                      ) : null}
                    </div>

                    <Button variant="ghost" size="icon" onClick={() => openEditDialog(flow)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>

                <CardContent>
                  <p className="text-xs text-muted-foreground mb-2">Approval Chain</p>
                  <div className="flex items-center flex-wrap gap-1">
                    {flow.approvers.map((a, idx) => (
                      <div key={idx} className="flex items-center gap-1">
                        <Badge variant="outline" className="text-xs">{a.role}</Badge>
                        {idx < flow.approvers.length - 1 && (
                          <ArrowRight className="h-3 w-3 text-muted-foreground" />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
