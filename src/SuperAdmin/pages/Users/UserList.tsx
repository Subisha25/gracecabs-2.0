import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../../../components/PageLayout';
import axiosInstance from '../../../utils/axiosInstance';
import { DataTable, Column } from '../../../components/DataTable';
import InputBox from '../../../components/InputBox';
import SearchBar from '../../../components/SearchBar';
import { FileText } from 'lucide-react';
import { showToast, ActionModal } from "../../../components/AlertBox";

type User = {
  userId: string;
  username: string;
  email: string;
  mobile: string;
  country: string;
  city: string;
  createdAt: string;
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  isConfirmed: boolean;
  companyId: string;
  isDeleted?: boolean;
};

type ModalType =
  | "confirm-delete"
  | "confirm-restore"
  | "confirm-permanent-delete";

export default function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showTrashed, setShowTrashed] = useState(false);

  /* 🔹 Modal State */
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<ModalType>("confirm-delete");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const navigate = useNavigate();

  /* Filters */
  const [formKeyword, setFormKeyword] = useState('');
  const [formStatus, setFormStatus] = useState('');
  const [formConfirm, setFormConfirm] = useState('');
  const [formOrderBy, setFormOrderBy] = useState('');

  const [appliedKeyword, setAppliedKeyword] = useState('');
  const [appliedStatus, setAppliedStatus] = useState('');
  const [appliedConfirm, setAppliedConfirm] = useState('');
  const [appliedOrderBy, setAppliedOrderBy] = useState('');

  /* Fetch users */
  const fetchUsers = async () => {
    try {
      const res = await axiosInstance.get(
        `/user/getAllUsers${showTrashed ? '?includeDeleted=1' : ''}`
      );

      const list = showTrashed
        ? res.data.data.filter((u: User) => u.isDeleted)
        : res.data.data;

      setUsers(list);
    } catch {
      showToast("Failed to fetch users", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [showTrashed]);

  const handleSearch = () => {
    setAppliedKeyword(formKeyword);
    setAppliedStatus(formStatus);
    setAppliedConfirm(formConfirm);
    setAppliedOrderBy(formOrderBy);
  };

  /* 🔹 Modal Open Helpers */
  const openDeleteModal = (user: User) => {
    setSelectedUser(user);
    setModalType("confirm-delete");
    setModalOpen(true);
  };

  const openRestoreModal = (user: User) => {
    setSelectedUser(user);
    setModalType("confirm-restore");
    setModalOpen(true);
  };

  const openPermanentDeleteModal = (user: User) => {
    setSelectedUser(user);
    setModalType("confirm-permanent-delete");
    setModalOpen(true);
  };

  /* 🔹 Modal Confirm Action */
  const handleConfirm = async () => {
    if (!selectedUser) return;

    try {
      if (modalType === "confirm-delete") {
        await axiosInstance.delete(`/user/deleteUser/${selectedUser.userId}`);
        showToast("Deleted successfully", "success");
      }

      if (modalType === "confirm-restore") {
        await axiosInstance.put(`/user/restoreUser/${selectedUser.userId}`);
        showToast("Restored successfully", "success");
      }

      if (modalType === "confirm-permanent-delete") {
        await axiosInstance.delete(`/user/permanentDeleteUser/${selectedUser.userId}`);
        showToast("Permanently deleted", "success");
      }

      fetchUsers();
    } catch {
      showToast("Action failed", "error");
    }
  };

  /* Filtering + sorting */
  const filteredUsers = users
    .filter((user) =>
      appliedKeyword
        ? user.username.toLowerCase().includes(appliedKeyword.toLowerCase()) ||
          user.email.toLowerCase().includes(appliedKeyword.toLowerCase())
        : true
    )
    .filter((user) => (appliedStatus ? user.status === appliedStatus : true))
    .filter((user) =>
      appliedConfirm
        ? appliedConfirm === 'Yes'
          ? user.isConfirmed
          : !user.isConfirmed
        : true
    )
    .sort((a, b) => {
      if (appliedOrderBy === 'name') {
        return a.username.localeCompare(b.username);
      } else if (appliedOrderBy === 'date') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return 0;
    });

  /* Columns */
  const columns: Column<User>[] = [
    {
      header: 'User Name',
      accessor: 'username',
      render: (row) => (
        <div>
          <div className="font-medium text-gray-800">{row.username}</div>
          <div className="text-sm text-gray-500">{row.email}</div>
        </div>
      ),
    },
    {
      header: 'Register Date',
      accessor: 'createdAt',
      render: (row) => new Date(row.createdAt).toLocaleDateString(),
    },
    {
      header: 'Is Confirmed',
      accessor: 'isConfirmed',
      render: (row) => (row.isConfirmed ? 'Yes' : 'No'),
    },
    { header: 'Country', accessor: 'country' },
    { header: 'City', accessor: 'city' },
    {
      header: 'Status',
      accessor: 'status',
      render: (row) => (
        <span
          className={`px-2 py-1 text-xs rounded-full capitalize ${
            row.status === 'active'
              ? 'bg-green-100 text-green-800'
              : 'bg-gray-200 text-gray-700'
          }`}
        >
          {row.status}
        </span>
      ),
    },
  ];

  return (
    <PageLayout>
      <div className="py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">User List</h1>

          <button
            onClick={() => {   setLoading(true);        // 🔹 IMPORTANT
    setShowTrashed(!showTrashed);
  }}
            className={`px-4 py-2 rounded text-white ${
              showTrashed ? "bg-green-600" : "bg-red-600"
            }`}
          >
            {showTrashed ? "Show Active" : "Trashed Entries"}
          </button>
        </div>

        {/* Filters */}
        <div className="mb-6 bg-white rounded shadow-sm p-4">
          <div className="flex flex-wrap gap-4 mb-4">
            <div className="w-72">
              <InputBox
                name="keyword"
                placeholder="Search (Username or Email)"
                value={formKeyword}
                onValueChange={(v) => setFormKeyword(String(v))}
                onEnterPress={handleSearch} 
              />
            </div>

            <div className="w-72">
              <InputBox
                name="status"
                type="select"
                options={[
                  { value: '', label: '-- Select Status --' },
                  { value: 'active', label: 'Active' },
                  { value: 'inactive', label: 'Inactive' },
                  { value: 'suspended', label: 'Suspended' },
                  { value: 'pending', label: 'Pending' },
                ]}
                value={formStatus}
                onValueChange={(v) => setFormStatus(String(v))}
                onEnterPress={handleSearch} 
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-4 items-end">
            <div className="w-72">
              <InputBox
                name="confirm"
                type="select"
                options={[
                  { value: '', label: '-- Select Confirm Status --' },
                  { value: 'Yes', label: 'Yes' },
                  { value: 'No', label: 'No' },
                ]}
                value={formConfirm}
                onValueChange={(v) => setFormConfirm(String(v))}
                onEnterPress={handleSearch} 
              />
            </div>

            <div className="w-72">
              <InputBox
                name="orderBy"
                type="select"
                options={[
                  { value: '', label: '-- Select Order By --' },
                  { value: 'name', label: 'Name' },
                  { value: 'date', label: 'Register Date' },
                ]}
                value={formOrderBy}
                onValueChange={(v) => setFormOrderBy(String(v))}
                onEnterPress={handleSearch} 
              />
            </div>

            <div className="flex-shrink-0 mb-4">
              <SearchBar onlyButton onSearch={handleSearch} />
            </div>
          </div>
        </div>

        {/* Table */}
      <DataTable<User>
  columns={columns}
  data={filteredUsers}
  loading={loading}
  rowsPerPage={10}
  emptyMessage="No users found."

  onView={!showTrashed ? (row) =>
    navigate(`/users/userdetails/${row.userId}`)
  : undefined}

onInvoice={!showTrashed ? (row: any) => {
  const r = row?.original ?? row;

  const resolvedUserId = r?.userId ?? r?.id ?? "";
  const resolvedUsername = r?.username ?? r?.userName ?? r?.name ?? "";
  const resolvedCompanyId =
    r?.companyId ??
    r?.company_id ??
    r?.company?.companyId ??
    r?.company?.id ??
    "";

  // ✅ must-have check
  if (!resolvedUserId || !resolvedCompanyId) {
    showToast("UserId / CompanyId missing in row data", "error");
    return;
  }

  // ✅ 1) keep token and other important keys, remove ONLY user-context keys
  const preserveKeys = new Set([
    "token",
    "accessToken",
    "refreshToken",
    "authToken",
    "permissions",
    "role",
    "menu",
    "theme",
    "rememberMe",
  ]);

  // remove everything except preserved keys
  for (let i = localStorage.length - 1; i >= 0; i--) {
    const k = localStorage.key(i);
    if (!k) continue;
    if (!preserveKeys.has(k)) localStorage.removeItem(k);
  }

  // ✅ 2) store clicked user details in SAME key names
  localStorage.setItem("userId", String(resolvedUserId));
  localStorage.setItem("username", String(resolvedUsername));
  localStorage.setItem("companyId", String(resolvedCompanyId));

  // ✅ 3) store user object too (if app reads it)
  const userObj = {
    userId: resolvedUserId,
    username: resolvedUsername,
    companyId: resolvedCompanyId,
    email: r?.email ?? "",
  };
  localStorage.setItem("user", JSON.stringify(userObj));

  // ✅ 4) navigate (companyId url also)
  navigate(`/users/userinvoice/${resolvedUserId}?companyId=${resolvedCompanyId}`, {
    state: { fromInvoiceClick: true },
  });
} : undefined}




  onDelete={!showTrashed ? (row) => openDeleteModal(row) : undefined}
  onRestore={showTrashed ? (row) => openRestoreModal(row) : undefined}
  onPermanentDelete={showTrashed ? (row) => openPermanentDeleteModal(row) : undefined}

  invoiceIcon={<FileText size={16} />}
  invoiceLabel="Invoice"
/>




        {/* ✅ Action Modal */}
        <ActionModal
          isOpen={modalOpen}
          type={modalType}
          itemName={selectedUser?.username}
          onClose={() => setModalOpen(false)}
          onConfirm={handleConfirm}
        />
      </div>
    </PageLayout>
  );
}