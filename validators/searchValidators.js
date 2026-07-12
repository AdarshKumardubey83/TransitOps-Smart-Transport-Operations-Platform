const { query } = require("./commonValidators");

const globalSearchValidator = [
  query("term").trim().notEmpty().withMessage("term is required")
];

module.exports = {
  globalSearchValidator
};
