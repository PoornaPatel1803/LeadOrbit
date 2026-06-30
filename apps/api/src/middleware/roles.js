const permissions = {
  owner: ["search", "save", "outreach", "assign", "team", "billing", "view"],
  manager: ["search", "save", "outreach", "assign", "team:partial", "view"],
  freelancer: ["search", "save", "outreach", "view"],
  caller: ["call", "view"],
  viewer: ["view"]
};

export function requirePermission(permission) {
  return (req, res, next) => {
    const allowed = permissions[req.user?.role] || [];
    if (!allowed.includes(permission)) {
      return res.status(403).json({ message: "Your role cannot perform this action" });
    }
    next();
  };
}

export const planRadiusKm = {
  basic: 10,
  go: 20,
  pro: 100,
  max: 50000
};
