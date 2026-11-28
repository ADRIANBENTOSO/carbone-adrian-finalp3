import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Flex, Input, Popconfirm, Select, Space, Table, Tag } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { CrownOutlined, UserOutlined } from '@ant-design/icons';
import { adminApi, type AdminUser, type AdminUsersFilters } from '../../api/admin';
import { getErrorMessage } from '../../api/client';
import { PageHeader } from '../../components/PageHeader';
import { UserAvatar } from '../../components/UserAvatar';
import type { AssignableRole, Paginated, UserRole } from '../../types';
import { ROLE_COLORS, ROLE_LABELS } from '../../utils/constants';
import { formatShortDateTime } from '../../utils/format';
import { feedback } from '../../utils/feedback';

const ROLE_FILTER_OPTIONS = (['participant', 'organizer', 'admin'] as UserRole[]).map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

/**
 * Página /admin/users: módulo de ROLES (solo administrador).
 * El admin es el único que puede convertir a un participante en organizador (y viceversa).
 */
export function UserRolesPage() {
  const [filters, setFilters] = useState<AdminUsersFilters>({ page: 1, limit: 10 });
  const [data, setData] = useState<Paginated<AdminUser> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    adminApi
      .listUsers(filters)
      .then(setData)
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(load, [load]);

  const changeRole = async (user: AdminUser, role: AssignableRole) => {
    setUpdatingId(user._id);
    try {
      await adminApi.updateRole(user._id, role);
      feedback.success(`${user.name} ahora es ${ROLE_LABELS[role].toLowerCase()}`);
      load();
    } catch {
      /* el cliente de la API ya muestra el error */
    } finally {
      setUpdatingId(null);
    }
  };

  const columns: ColumnsType<AdminUser> = [
    {
      title: 'Usuario',
      key: 'user',
      render: (_, user) => (
        <Space>
          <UserAvatar name={user.name} avatarUrl={user.avatarUrl} />
          <Flex vertical style={{ lineHeight: 1.3 }}>
            <strong>{user.name}</strong>
            <small style={{ opacity: 0.7 }}>{user.email}</small>
          </Flex>
        </Space>
      ),
    },
    {
      title: 'Empresa',
      key: 'company',
      responsive: ['md'],
      render: (_, user) =>
        [user.company, user.position].filter(Boolean).join(' · ') || <span>—</span>,
    },
    {
      title: 'Rol',
      dataIndex: 'role',
      key: 'role',
      render: (role: UserRole) => <Tag color={ROLE_COLORS[role]}>{ROLE_LABELS[role]}</Tag>,
    },
    {
      title: 'Eventos',
      dataIndex: 'eventsCount',
      key: 'eventsCount',
      align: 'center',
      responsive: ['sm'],
    },
    {
      title: 'Alta',
      dataIndex: 'createdAt',
      key: 'createdAt',
      responsive: ['lg'],
      render: (value?: string) => (value ? formatShortDateTime(value) : '—'),
    },
    {
      title: 'Acción',
      key: 'action',
      align: 'right',
      render: (_, user) => {
        if (user.role === 'admin') return <Tag icon={<CrownOutlined />}>Administrador</Tag>;
        if (user.role === 'participant') {
          return (
            <Popconfirm
              title={`¿Dar rol de organizador a ${user.name}?`}
              description="Podrá crear y gestionar eventos."
              okText="Sí, asignar"
              cancelText="Cancelar"
              onConfirm={() => changeRole(user, 'organizer')}
            >
              <Button type="primary" icon={<CrownOutlined />} loading={updatingId === user._id}>
                Hacer organizador
              </Button>
            </Popconfirm>
          );
        }
        return (
          <Popconfirm
            title={`¿Quitar el rol de organizador a ${user.name}?`}
            description={
              user.eventsCount > 0
                ? `Tiene ${user.eventsCount} evento(s): no podrá seguir gestionándolos.`
                : 'Volverá a ser participante.'
            }
            okText="Sí, quitar"
            okButtonProps={{ danger: true }}
            cancelText="Cancelar"
            onConfirm={() => changeRole(user, 'participant')}
          >
            <Button danger icon={<UserOutlined />} loading={updatingId === user._id}>
              Pasar a participante
            </Button>
          </Popconfirm>
        );
      },
    },
  ];

  const handleTableChange = (pagination: TablePaginationConfig) =>
    setFilters((prev) => ({
      ...prev,
      page: pagination.current ?? 1,
      limit: pagination.pageSize ?? prev.limit,
    }));

  return (
    <>
      <PageHeader
        title="Gestión de roles"
        subtitle="Solo el administrador puede asignar el rol de organizador a un participante."
      />

      <Card>
        <Flex gap={12} wrap="wrap" style={{ marginBottom: 16 }}>
          <Input.Search
            allowClear
            placeholder="Buscar por nombre, email o empresa"
            style={{ flex: 1, minWidth: 220 }}
            onSearch={(search) => setFilters((prev) => ({ ...prev, search, page: 1 }))}
          />
          <Select
            allowClear
            placeholder="Todos los roles"
            style={{ width: 200 }}
            options={ROLE_FILTER_OPTIONS}
            onChange={(role?: UserRole) => setFilters((prev) => ({ ...prev, role, page: 1 }))}
          />
        </Flex>

        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}

        <Table
          rowKey="_id"
          columns={columns}
          dataSource={data?.items ?? []}
          loading={loading}
          onChange={handleTableChange}
          scroll={{ x: 'max-content' }}
          pagination={{
            current: data?.page ?? filters.page,
            pageSize: data?.limit ?? filters.limit,
            total: data?.total ?? 0,
            showSizeChanger: true,
            pageSizeOptions: [10, 20, 50],
            showTotal: (total) => `${total} usuario(s)`,
          }}
        />
      </Card>
    </>
  );
}
