import { useState, useEffect } from 'react';
import { DashboardLayout } from '@/components/Layout/DashboardLayout';
import { api, User, UserRole, CreateUserData } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  Plus,
  MoreHorizontal,
  Pencil,
  Trash2,
  ShieldOff,
  Shield,
  Loader2,
  Search,
  Users,
} from 'lucide-react';
import { useDebounce } from '@/hooks/use-debounce';

export default function UserManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [managers, setManagers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<CreateUserData>({
    name: '',
    email: '',
    password: '',
    role: 'EMPLOYEE',
    managerId: undefined,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const debouncedSearch = useDebounce(searchQuery, 500);
const [pageLimit, setPageLimit] = useState(10); // items per page


  useEffect(() => {
  setCurrentPage(1); // reset page when limit changes
  fetchUsers();
}, [debouncedSearch, currentPage, pageLimit]);

  const fetchUsers = async () => {
  setIsLoading(true);
  try {
    const response = await api.getUsers({
      search: debouncedSearch || undefined,
      currentPage,
      limit: pageLimit, // use dynamic limit
    });
    if (response.code === 200 && response.data) {
      setUsers(response.data.list);
      setManagers(response.data.list.filter((u) => u.role === "MANAGER"));
      setTotalPages(response.data.pagination.totalPage);
    }
  } catch (err) {
    toast.error("Failed to fetch users");
  }
  setIsLoading(false);
};

  const handleAddUser = async () => {
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Please fill all required fields');
      return;
    }

    setIsSubmitting(true);
    const response = await api.createUser(formData);
    setIsSubmitting(false);

    if (response.code === 201) {
      toast.success('User created successfully');
      setIsAddDialogOpen(false);
      resetForm();
      fetchUsers();
    } else {
      toast.error(response.error || 'Failed to create user');
    }
  };

  const handleEditUser = async () => {
    if (!selectedUser) return;

    setIsSubmitting(true);
    const updateData: Partial<CreateUserData> = {
      name: formData.name,
      email: formData.email,
      role: formData.role,
      managerId: formData.managerId,
    };
    if (formData.password) updateData.password = formData.password;

    const response = await api.updateUser(selectedUser._id, updateData);
    setIsSubmitting(false);

    if (response.success) {
      toast.success('User updated successfully');
      setIsEditDialogOpen(false);
      resetForm();
      fetchUsers();
    } else {
      toast.error(response.error || 'Failed to update user');
    }
  };

  const handleBlockUser = async (user: User) => {
    const response = await api.blockUnblockUser(user._id);
    if (response.success) {
      toast.success(user.isBlocked ? 'User unblocked' : 'User blocked');
      fetchUsers();
    } else {
      toast.error(response.error || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (user: User) => {
    if (!confirm(`Are you sure you want to delete ${user.name}?`)) return;

    const response = await api.deleteUser(user._id);
    if (response.success) {
      toast.success('User deleted successfully');
      fetchUsers();
    } else {
      toast.error(response.error || 'Failed to delete user');
    }
  };

  const openEditDialog = (user: User) => {
    setSelectedUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      managerId: user.managerId,
    });
    setIsEditDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'EMPLOYEE',
      managerId: undefined,
    });
    setSelectedUser(null);
  };

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'MANAGER':
        return 'bg-warning/20 text-warning border-warning/30';
      case 'EMPLOYEE':
        return 'bg-info/20 text-info border-info/30';
      default:
        return '';
    }
  };

  const goToPrevPage = () => setCurrentPage((prev) => Math.max(prev - 1, 1));
  const goToNextPage = () => setCurrentPage((prev) => Math.min(prev + 1, totalPages));

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header and Add Dialog */}
        <div className="flex flex-col sm:flex-row justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">User Management</h1>
            <p className="text-muted-foreground">Manage system users and their roles</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-primary">
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>Create a new user account</DialogDescription>
              </DialogHeader>
              {console.log("managers" ,managers) as any}
              <UserForm
                formData={formData}
                setFormData={setFormData}
                managers={managers}
                isNew
              />
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddUser} disabled={isSubmitting} className="gradient-primary">
                  {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Create User
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Users Table */}
        <Card className="glass">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Users
                </CardTitle>
                <CardDescription>{users.length} users on this page</CardDescription>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => {
                    setCurrentPage(1); // reset page on search
                    setSearchQuery(e.target.value);
                  }}
                  className="pl-10 w-full sm:w-64"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : users.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No users found
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Manager</TableHead>
                        <TableHead className="w-12"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {users.map((user) => (
                        <TableRow key={user._id}>
                          <TableCell className="font-medium">{user.name}</TableCell>
                          <TableCell>{user.email}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getRoleBadgeColor(user.role)}>
                              {user.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className={
                                user.isBlocked
                                  ? 'bg-destructive/20 text-destructive'
                                  : 'bg-success/20 text-success'
                              }
                            >
                              {user.isBlocked ? 'Blocked' : 'Active'}
                            </Badge>
                          </TableCell>
                          <TableCell>{user.manager?.name || '--'}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openEditDialog(user)}>
                                  <Pencil className="h-4 w-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleBlockUser(user)}>
                                  {user.isBlocked ? (
                                    <>
                                      <Shield className="h-4 w-4 mr-2" />
                                      Unblock
                                    </>
                                  ) : (
                                    <>
                                      <ShieldOff className="h-4 w-4 mr-2" />
                                      Block
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteUser(user)}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination Controls */}
                <div className="flex justify-between items-center mt-4">
  <div className="flex items-center gap-2">
    <Button onClick={goToPrevPage} disabled={currentPage === 1} variant="outline">
      Previous
    </Button>
    <Button onClick={goToNextPage} disabled={currentPage === totalPages} variant="outline">
      Next
    </Button>
  </div>

  <div className="flex items-center gap-2">
    <span>Page {currentPage} of {totalPages}</span>
    <Select
      value={pageLimit.toString()}
      onValueChange={(val) => setPageLimit(Number(val))}
    >
      <SelectTrigger className="w-20">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="10">10</SelectItem>
        <SelectItem value="50">50</SelectItem>
        <SelectItem value="100">100</SelectItem>
      </SelectContent>
    </Select>
  </div>
</div>

              </>
            )}
          </CardContent>
        </Card>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit User</DialogTitle>
              <DialogDescription>Update user information</DialogDescription>
            </DialogHeader>
            <UserForm formData={formData} setFormData={setFormData} managers={managers} />
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleEditUser} disabled={isSubmitting} className="gradient-primary">
                {isSubmitting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Update User
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

function UserForm({
  formData,
  setFormData,
  managers,
  isNew = false,
}: {
  formData: CreateUserData;
  setFormData: React.Dispatch<React.SetStateAction<CreateUserData>>;
  managers: User[];
  isNew?: boolean;
}) {
  return (
    <div className="grid gap-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="John Doe"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email *</Label>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
          placeholder="john@company.com"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">{isNew ? 'Password *' : 'Password (leave empty to keep)'}</Label>
        <Input
          id="password"
          type="password"
          value={formData.password}
          onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
          placeholder="••••••••"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="role">Role *</Label>
        <Select
          value={formData.role}
          onValueChange={(value: UserRole) => setFormData((prev) => ({ ...prev, role: value }))}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ADMIN">Admin</SelectItem>
            <SelectItem value="MANAGER">Manager</SelectItem>
            <SelectItem value="EMPLOYEE">Employee</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {formData.role === 'EMPLOYEE' && (
        <div className="space-y-2">
          <Label htmlFor="manager">Assign Manager</Label>
          <Select
            value={formData.managerId || ''}
            onValueChange={(value) => setFormData((prev) => ({ ...prev, managerId: value || undefined }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a manager" />
            </SelectTrigger>
            <SelectContent>
              {managers.map((manager) => (
                <SelectItem key={manager._id} value={manager._id}>
                  {manager.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  );
}
