import jwt from "jsonwebtoken";

export const fetchUser = (req, res, next) => {
  const authHeader = req.header("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : null;
  const token = req.header("auth-token") || bearerToken;

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "Please authenticate using a valid token",
    });
  }

  try {
    const data = jwt.verify(token, process.env.JWT_SECRET);
    req.user = data.user;
    next();
  } catch {
    return res.status(401).json({
      success: false,
      error: "Invalid or expired token",
    });
  }
};

export const verifyAdmin = (req, res, next) => {
  fetchUser(req, res, () => {
    if (req.user?.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin access required",
      });
    }
    next();
  });
};
