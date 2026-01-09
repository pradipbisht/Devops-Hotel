import promClient from "prom-client";

// Collect default Node.js metrics
promClient.collectDefaultMetrics();

// ==================
// CUSTOM METRICS
// ==================

// Counter: Total bookings created
export const bookingsCreatedTotal = new promClient.Counter({
  name: "bookings_created_total",
  help: "Total number of bookings created",
  labelNames: ["status"],
});

// Counter: Total payments processed
export const paymentsProcessedTotal = new promClient.Counter({
  name: "payments_processed_total",
  help: "Total number of payments processed",
  labelNames: ["status"],
});

// Gauge: Room occupancy rate
export const roomOccupancyRate = new promClient.Gauge({
  name: "room_occupancy_rate",
  help: "Current room occupancy rate in percentage",
});

// Gauge: Total active bookings
export const activeBookings = new promClient.Gauge({
  name: "active_bookings",
  help: "Total number of active bookings",
});

// Gauge: Total revenue
export const totalRevenue = new promClient.Gauge({
  name: "total_revenue",
  help: "Total revenue from bookings",
});

// Histogram: HTTP request duration
export const httpRequestDuration = new promClient.Histogram({
  name: "http_request_duration_ms",
  help: "HTTP request latency in milliseconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [10, 50, 100, 500, 1000, 5000],
});

// Counter: HTTP requests total
export const httpRequestsTotal = new promClient.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
});

// Counter: User registrations
export const userRegistrationsTotal = new promClient.Counter({
  name: "user_registrations_total",
  help: "Total number of user registrations",
});

// Counter: Failed logins
export const failedLoginsTotal = new promClient.Counter({
  name: "failed_logins_total",
  help: "Total number of failed login attempts",
});

// Gauge: Active users online
export const activeUsersOnline = new promClient.Gauge({
  name: "active_users_online",
  help: "Number of active users online",
});

// ==================
// MIDDLEWARE
// ==================

export const metricsMiddleware = (req, res, next) => {
  const start = Date.now();

  res.on("finish", () => {
    const duration = Date.now() - start;

    // Record HTTP metrics
    httpRequestDuration
      .labels(req.method, req.path, res.statusCode)
      .observe(duration);

    httpRequestsTotal.labels(req.method, req.path, res.statusCode).inc();
  });

  next();
};

// ==================
// METRICS ENDPOINT
// ==================

export const getMetrics = (req, res) => {
  res.set("Content-Type", promClient.register.contentType);
  res.end(promClient.register.metrics());
};

// ==================
// HELPER FUNCTIONS
// ==================

export const recordBookingCreated = (status) => {
  bookingsCreatedTotal.labels(status).inc();
};

export const recordPaymentProcessed = (status) => {
  paymentsProcessedTotal.labels(status).inc();
};

export const setRoomOccupancy = (rate) => {
  roomOccupancyRate.set(rate);
};

export const setActiveBookings = (count) => {
  activeBookings.set(count);
};

export const setTotalRevenue = (amount) => {
  totalRevenue.set(amount);
};

export const recordUserRegistration = () => {
  userRegistrationsTotal.inc();
};

export const recordFailedLogin = () => {
  failedLoginsTotal.inc();
};

export const setActiveUsers = (count) => {
  activeUsersOnline.set(count);
};
