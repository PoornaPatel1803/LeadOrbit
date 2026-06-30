import bcrypt from "bcryptjs";
import { DataTypes } from "sequelize";
import { sequelize } from "../config/database.js";

export const User = sequelize.define("user", {
  name: { type: DataTypes.STRING(120), allowNull: false },
  email: { type: DataTypes.STRING(255), allowNull: false, unique: true, validate: { isEmail: true } },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false, field: "password_hash" },
  role: { type: DataTypes.ENUM("owner", "manager", "freelancer", "caller", "viewer"), defaultValue: "owner" },
  subscriptionPlan: { type: DataTypes.ENUM("basic", "go", "pro", "max"), defaultValue: "basic", field: "subscription_plan" }
});

User.prototype.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

export const Team = sequelize.define("team", {
  name: { type: DataTypes.STRING(160), allowNull: false }
});

export const TeamMember = sequelize.define("team_member", {
  role: { type: DataTypes.ENUM("owner", "manager", "freelancer", "caller", "viewer"), allowNull: false }
});

export const Business = sequelize.define("business", {
  googlePlaceId: { type: DataTypes.STRING(255), unique: true, field: "google_place_id" },
  name: { type: DataTypes.STRING(255), allowNull: false },
  phone: DataTypes.STRING(32),
  website: DataTypes.STRING(255),
  address: DataTypes.TEXT,
  rating: DataTypes.DECIMAL(2, 1),
  lat: DataTypes.DECIMAL(10, 7),
  lng: DataTypes.DECIMAL(10, 7),
  category: DataTypes.STRING(120),
  rawPayload: { type: DataTypes.JSON, field: "raw_payload" },
  cacheExpiresAt: { type: DataTypes.DATE, field: "cache_expires_at" }
});

export const Lead = sequelize.define("lead", {
  stage: { type: DataTypes.ENUM("new", "contacted", "qualified", "proposal", "won", "lost"), defaultValue: "new" },
  verifiedEmail: { type: DataTypes.BOOLEAN, defaultValue: false, field: "verified_email" },
  verifiedPhone: { type: DataTypes.BOOLEAN, defaultValue: false, field: "verified_phone" },
  verificationStatus: { type: DataTypes.STRING(80), defaultValue: "pending", field: "verification_status" },
  email: DataTypes.STRING(255),
  contactName: { type: DataTypes.STRING(160), field: "contact_name" },
  value: { type: DataTypes.DECIMAL(12, 2), defaultValue: 0 }
});

export const Campaign = sequelize.define("campaign", {
  name: { type: DataTypes.STRING(255), allowNull: false },
  type: { type: DataTypes.ENUM("email", "sms", "whatsapp", "call"), defaultValue: "email" },
  status: { type: DataTypes.ENUM("draft", "running", "paused", "done"), defaultValue: "draft" },
  subject: DataTypes.STRING(255),
  body: DataTypes.TEXT
});

export const Call = sequelize.define("call", {
  durationSeconds: { type: DataTypes.INTEGER, defaultValue: 0, field: "duration_seconds" },
  recordingUrl: { type: DataTypes.STRING(512), field: "recording_url" },
  status: { type: DataTypes.ENUM("completed", "no_answer", "voicemail", "failed"), defaultValue: "completed" },
  notes: DataTypes.TEXT
});

export const Message = sequelize.define("message", {
  context: { type: DataTypes.ENUM("internal", "outreach"), defaultValue: "internal" },
  channel: { type: DataTypes.ENUM("chat", "email", "sms", "whatsapp"), defaultValue: "chat" },
  body: { type: DataTypes.TEXT, allowNull: false },
  status: { type: DataTypes.STRING(80), defaultValue: "sent" }
});

export const Template = sequelize.define("template", {
  name: { type: DataTypes.STRING(160), allowNull: false },
  channel: { type: DataTypes.ENUM("email", "sms", "whatsapp"), defaultValue: "email" },
  subject: DataTypes.STRING(255),
  body: { type: DataTypes.TEXT, allowNull: false }
});

export const Task = sequelize.define("task", {
  title: { type: DataTypes.STRING(255), allowNull: false },
  dueAt: { type: DataTypes.DATE, field: "due_at" },
  status: { type: DataTypes.ENUM("open", "done"), defaultValue: "open" }
});

export const Note = sequelize.define("note", {
  body: { type: DataTypes.TEXT, allowNull: false }
});

export const ActivityLog = sequelize.define("activity_log", {
  action: { type: DataTypes.STRING(120), allowNull: false },
  targetType: { type: DataTypes.STRING(120), field: "target_type" },
  targetId: { type: DataTypes.BIGINT, field: "target_id" },
  ip: DataTypes.STRING(80),
  metadata: DataTypes.JSON
});

export const SessionError = sequelize.define("session_error", {
  route: { type: DataTypes.STRING(255), allowNull: false },
  method: { type: DataTypes.STRING(10), allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: false },
  statusCode: { type: DataTypes.INTEGER, field: "status_code" },
  details: DataTypes.JSON,
  stack: DataTypes.TEXT,
  ip: DataTypes.STRING(80)
});

User.belongsTo(Team);
Team.hasMany(User);
Team.hasMany(TeamMember);
TeamMember.belongsTo(Team);
TeamMember.belongsTo(User);

Business.hasMany(Lead);
Lead.belongsTo(Business);
Lead.belongsTo(User, { as: "owner", foreignKey: { name: "ownerId", field: "owner_id" } });
Lead.belongsTo(User, { as: "assignee", foreignKey: { name: "assignedTo", field: "assigned_to" } });
Lead.hasMany(Note);
Lead.hasMany(Task);
Lead.hasMany(Call);
Lead.hasMany(Message);

Campaign.belongsTo(User, { as: "creator", foreignKey: { name: "createdBy", field: "created_by" } });
Campaign.belongsToMany(Lead, { through: "campaign_leads" });
Lead.belongsToMany(Campaign, { through: "campaign_leads" });

Call.belongsTo(Lead);
Call.belongsTo(User, { as: "caller", foreignKey: { name: "callerId", field: "caller_id" } });
Message.belongsTo(User, { as: "sender", foreignKey: { name: "senderId", field: "sender_id" } });
Message.belongsTo(User, { as: "receiver", foreignKey: { name: "receiverId", field: "receiver_id" } });
Message.belongsTo(Lead);
Note.belongsTo(Lead);
Note.belongsTo(User, { as: "author", foreignKey: { name: "authorId", field: "author_id" } });
Task.belongsTo(Lead);
Task.belongsTo(User, { as: "assignee", foreignKey: { name: "assignedTo", field: "assigned_to" } });
ActivityLog.belongsTo(User);
SessionError.belongsTo(User);

export const models = {
  User,
  Team,
  TeamMember,
  Business,
  Lead,
  Campaign,
  Call,
  Message,
  Template,
  Task,
  Note,
  ActivityLog,
  SessionError
};
