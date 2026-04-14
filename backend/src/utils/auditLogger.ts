import AuditLog from '../models/AuditLog';

export const createAuditLog = async (params: {
  userId?: string;
  userEmail?: string;
  userRole?: string;
  action: string;
  entityType: string;
  entityId: string;
  oldValue?: object | string;
  newValue?: object | string;
}) => {
  try {
    await AuditLog.create({
      userId: params.userId,
      userEmail: params.userEmail,
      userRole: params.userRole,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      oldValue: params.oldValue ? JSON.stringify(params.oldValue) : undefined,
      newValue: params.newValue ? JSON.stringify(params.newValue) : undefined,
    });
  } catch (err) {
    console.error('Audit log failed:', err);
  }
};
