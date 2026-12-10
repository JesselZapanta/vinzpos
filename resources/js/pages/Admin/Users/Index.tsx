import { Head } from '@inertiajs/react';
import axios from 'axios';
import { Plus, ShieldCheck, UserCheck, UserX, Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { users as adminUsers } from '@/routes/admin';
import type { Role, User } from '@/types';

import UserFormDialog from './UserFormDialog';
import UserTable, { type StatusFilter } from './UserTable';

type UserStats = {
    total: number;
    active: number;
    inactive: number;
    roles: number;
};

const emptyStats: UserStats = {
    total: 0,
    active: 0,
    inactive: 0,
    roles: 0,
};

export default function Index() {
    const [users, setUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [stats, setStats] = useState<UserStats>(emptyStats);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [roleFilter, setRoleFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);

    const [formOpen, setFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    const fetchUsers = useCallback(
        async (pageNumber = 1) => {
            setLoading(true);

            try {
                const response = await axios.get('/admin/users/getdata', {
                    params: {
                        page: pageNumber,
                        search: search || undefined,
                        role_id: roleFilter === 'all' ? undefined : roleFilter,
                        status:
                            statusFilter === 'all'
                                ? undefined
                                : statusFilter === 'active'
                                  ? '1'
                                  : '0',
                    },
                });

                setRoles(response.data.roles);
                setStats(response.data.stats ?? emptyStats);
                setUsers(response.data.users.data);
                setPage(response.data.users.current_page);
                setLastPage(response.data.users.last_page);
                setTotal(response.data.users.total);
                setFrom(response.data.users.from ?? null);
                setTo(response.data.users.to ?? null);
            } catch (error: any) {
                toast.error(
                    error.response?.data?.message ??
                        'Failed to load users. Please try again.',
                );
            } finally {
                setLoading(false);
            }
        },
        [search, roleFilter, statusFilter],
    );

    useEffect(() => {
        const timer = setTimeout(() => {
            void fetchUsers(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [fetchUsers]);

    const openCreate = () => {
        setEditingUser(null);
        setFormOpen(true);
    };

    const openEdit = (user: User) => {
        setEditingUser(user);
        setFormOpen(true);
    };

    const handleSaved = () => {
        void fetchUsers(editingUser ? page : 1);
    };

    const handleDeleted = () => {
        void fetchUsers(users.length === 1 && page > 1 ? page - 1 : page);
    };

    const clearFilters = () => {
        setSearch('');
        setRoleFilter('all');
        setStatusFilter('all');
    };

    const statCards = [
        {
            label: 'Total staff',
            value: stats.total,
            icon: Users,
            tone: 'bg-[#EDF3FF] text-[#0B4EA2] dark:bg-[#93C5FD]/10 dark:text-[#93C5FD]',
        },
        {
            label: 'Active',
            value: stats.active,
            icon: UserCheck,
            tone: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300',
        },
        {
            label: 'Inactive',
            value: stats.inactive,
            icon: UserX,
            tone: 'bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400',
        },
        {
            label: 'Roles',
            value: stats.roles,
            icon: ShieldCheck,
            tone: 'bg-[#FFF4C2] text-[#0B1220] dark:bg-[#FFD400]/15 dark:text-[#FFD400]',
        },
    ];

    return (
        <>
            <Head title="Users">
                <meta name="robots" content="noindex, nofollow" />
            </Head>

            <div className="flex flex-1 flex-col gap-5 p-4 sm:p-5 lg:p-6">
                <section className="relative overflow-hidden rounded-2xl border border-black/5 bg-linear-to-br from-[#F7FAFF] via-white to-[#FFFBEB] shadow-sm dark:border-white/5 dark:bg-card dark:bg-none">
                    <div
                        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#FFD400]/15"
                        aria-hidden="true"
                    />
                    <div
                        className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-[#0B4EA2]/10 dark:bg-[#93C5FD]/10"
                        aria-hidden="true"
                    />

                    <div className="relative flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
                        <div className="max-w-xl">
                            <p className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.18em] text-[#0B4EA2] uppercase dark:text-[#93C5FD]">
                                <span
                                    className="h-1.5 w-1.5 rounded-full bg-[#FFD400]"
                                    aria-hidden="true"
                                />
                                Administration
                            </p>
                            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                                Users &amp; access
                            </h1>
                            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                                Manage staff accounts, roles, and sign-in
                                access.
                            </p>
                        </div>

                        <Button
                            onClick={openCreate}
                            className="h-10 rounded-lg"
                        >
                            <Plus className="mr-2 h-4 w-4" />
                            Add user
                        </Button>
                    </div>

                    <dl className="relative grid grid-cols-2 gap-px border-t border-black/5 bg-border sm:grid-cols-4 dark:border-white/5">
                        {statCards.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className="flex items-center gap-3 bg-card p-4 sm:p-5"
                                >
                                    <span
                                        className={cn(
                                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg',
                                            stat.tone,
                                        )}
                                    >
                                        <Icon
                                            className="h-4 w-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <div>
                                        <dt className="text-[10px] font-medium tracking-[0.14em] text-slate-500 uppercase dark:text-slate-400">
                                            {stat.label}
                                        </dt>
                                        <dd className="mt-0.5 text-lg font-semibold tabular-nums">
                                            {stat.value}
                                        </dd>
                                    </div>
                                </div>
                            );
                        })}
                    </dl>
                </section>

                <UserTable
                    users={users}
                    roles={roles}
                    loading={loading}
                    search={search}
                    roleFilter={roleFilter}
                    statusFilter={statusFilter}
                    page={page}
                    lastPage={lastPage}
                    total={total}
                    from={from}
                    to={to}
                    onSearchChange={setSearch}
                    onRoleFilterChange={setRoleFilter}
                    onStatusFilterChange={setStatusFilter}
                    onClearFilters={clearFilters}
                    onPageChange={(pageNumber) => void fetchUsers(pageNumber)}
                    onEdit={openEdit}
                    onDeleted={handleDeleted}
                />
            </div>

            <UserFormDialog
                open={formOpen}
                onOpenChange={setFormOpen}
                editingUser={editingUser}
                roles={roles}
                onSaved={handleSaved}
            />
        </>
    );
}

Index.layout = {
    breadcrumbs: [
        {
            title: 'Users',
            href: adminUsers(),
        },
    ],
};
