const prefixMap = {
  trip: "TRP",
  driver: "DRV"
};

const generateCode = (type) => {
  const prefix = prefixMap[type] || "GEN";
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const random = Math.floor(Math.random() * 9000) + 1000;
  return `${prefix}-${date}-${random}`;
};

module.exports = {
  generateCode
};
