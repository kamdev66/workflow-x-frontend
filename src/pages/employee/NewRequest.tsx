import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { api, CreateRequestData, RequestType } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import {
  Loader2,
  Save,
  Send,
  ArrowLeft,
  Calendar,
  DollarSign,
  Key,
  FileText,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NewRequest() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialType = (searchParams.get('type') as RequestType) || 'LEAVE';

  const [formData, setFormData] = useState({
    requestType: initialType,
    reason: '',
    amount: undefined as number | undefined,
    startDate: '',
    endDate: '',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSaveAsDraft = async () => {
    if (!formData.reason) {
      toast.error('Please enter reason');
      return;
    }

    const payload = {
      requestType: formData.requestType,
      reason: formData.reason,
      amount:
        formData.requestType === 'EXPENSE'
          ? formData.amount
          : undefined,
    };

    setIsSaving(true);
    const response = await api.createRequest(payload);
    setIsSaving(false);

    if (response.success) {
      toast.success('Request saved as draft');
      navigate('/employee/requests');
    } else {
      toast.error(response.error || 'Failed to save request');
    }
  };


  const handleSaveAndSubmit = async () => {
    if (!formData.reason) {
      toast.error('Please enter reason');
      return;
    }

    const payload = {
      requestType: formData.requestType,
      reason: formData.reason,
      amount:
        formData.requestType === 'EXPENSE'
          ? formData.amount
          : undefined,
    };

    setIsSubmitting(true);

    const createResponse = await api.createRequest(payload);

    if (createResponse.success && createResponse.data) {
      const submitResponse = await api.submitRequest(createResponse.data._id);

      setIsSubmitting(false);

      if (submitResponse.success) {
        toast.success('Request submitted for approval');
        navigate('/employee/requests');
      } else {
        toast.error('Request saved but submit failed');
      }
    } else {
      setIsSubmitting(false);
      toast.error(createResponse.error || 'Failed to create request');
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

  const TypeIcon = getTypeIcon(formData.requestType);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center gap-4">
          <Link to="/employee/requests">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">New Request</h1>
            <p className="text-muted-foreground">Create a new request</p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Form */}
          <div className="lg:col-span-2">
            <Card className="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TypeIcon className="h-5 w-5 text-primary" />
                  Request Details
                </CardTitle>
                <CardDescription>Fill in the details of your request</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Request Type *</Label>
                    <Select
                      value={formData.requestType}
                      onValueChange={(value: RequestType) =>
                        setFormData((prev) => ({
                          ...prev,
                          requestType: value,

                          // ✅ Reset amount if not EXPENSE
                          amount: value === 'EXPENSE' ? prev.amount : undefined,

                          // ✅ Reset dates if not LEAVE (optional but recommended)
                          startDate: value === 'LEAVE' ? prev.startDate : undefined,
                          endDate: value === 'LEAVE' ? prev.endDate : undefined,
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select request type" />
                      </SelectTrigger>

                      <SelectContent>
                        <SelectItem value="LEAVE">🏖️ Leave Request</SelectItem>
                        <SelectItem value="EXPENSE">💰 Expense Claim</SelectItem>
                        <SelectItem value="ACCESS">🔑 Access Request</SelectItem>
                      </SelectContent>
                    </Select>

                  </div>

                  <div className="space-y-2">
                    <Label>Reason *</Label>
                    <Textarea
                      value={formData.reason}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, reason: e.target.value }))
                      }
                      placeholder="Explain your request..."
                      rows={4}
                    />
                  </div>
                </div>

                {/* Conditional Fields based on Type */}
                {formData.requestType === 'EXPENSE' && (
                  <div className="space-y-2">
                    <Label>Amount (₹)</Label>
                    <Input
                      type="number"
                      value={formData.amount || ''}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          amount: e.target.value ? parseFloat(e.target.value) : undefined,
                        }))
                      }
                      placeholder="Enter amount"
                    />
                  </div>
                )}

                {formData.requestType === 'LEAVE' && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Start Date (optional)</Label>
                      <Input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, startDate: e.target.value }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>End Date (optional)</Label>
                      <Input
                        type="date"
                        value={formData.endDate}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, endDate: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                )}


                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-border">
                  <Button
                    variant="outline"
                    onClick={handleSaveAsDraft}
                    disabled={isSaving || isSubmitting}
                    className="flex-1"
                  >
                    {isSaving ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Save as Draft
                  </Button>
                  <Button
                    onClick={handleSaveAndSubmit}
                    disabled={isSaving || isSubmitting}
                    className="flex-1 gradient-primary"
                  >
                    {isSubmitting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4 mr-2" />
                    )}
                    Submit for Approval
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Info */}
          <div className="space-y-4">
            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-lg">Request Workflow</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <WorkflowStep
                    step={1}
                    title="Draft"
                    description="Save and edit your request"
                    isActive
                  />
                  <WorkflowStep
                    step={2}
                    title="Submit"
                    description="Send for approval"
                  />
                  <WorkflowStep
                    step={3}
                    title="Review"
                    description="Manager reviews your request"
                  />
                  <WorkflowStep
                    step={4}
                    title="Decision"
                    description="Approved or Rejected"
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="glass">
              <CardHeader>
                <CardTitle className="text-lg">Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Be specific in your description</li>
                  <li>• Include all relevant details</li>
                  <li>• For expenses, attach receipts if needed</li>
                  <li>• Submit early for faster approval</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

function WorkflowStep({
  step,
  title,
  description,
  isActive = false,
}: {
  step: number;
  title: string;
  description: string;
  isActive?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${isActive
          ? 'gradient-primary text-primary-foreground'
          : 'bg-secondary text-secondary-foreground'
          }`}
      >
        {step}
      </div>
      <div>
        <p className={`font-medium ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
          {title}
        </p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}
