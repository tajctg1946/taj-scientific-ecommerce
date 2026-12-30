import AdminActivityLog from '../models/AdminActivityLog.js';

export async function logAdminActivity(req, { action, entityType, entityId = '', summary, metadata = {} }) {
  try {
    if (!req.user) return;
    await AdminActivityLog.create({
      admin: req.user._id,
      adminEmail: req.user.email,
      action,
      entityType,
      entityId: String(entityId || ''),
      summary,
      metadata,
      ipAddress: req.ip || req.headers['x-forwarded-for'] || '',
    });
  } catch (err) {
    console.warn('[AuditLog] Failed to record admin activity:', err.message);
  }
}
