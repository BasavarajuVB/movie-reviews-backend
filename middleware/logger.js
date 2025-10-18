const logger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const logMessage = `${timestamp} - ${req.method} ${req.url} - IP: ${req.ip}`;
  
  console.log(logMessage);
  next();
};

module.exports = logger;
