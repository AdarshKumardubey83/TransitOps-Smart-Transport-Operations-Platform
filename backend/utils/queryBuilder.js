const buildListQuery = ({
  allowedSortFields,
  defaultSortField,
  defaultSortOrder = "DESC",
  searchColumns = [],
  filters = {},
  query = {}
}) => {
  const whereParts = [];
  const params = [];

  if (query.search && searchColumns.length > 0) {
    const searchClause = searchColumns
      .map((column) => `${column} LIKE ?`)
      .join(" OR ");

    whereParts.push(`(${searchClause})`);
    searchColumns.forEach(() => params.push(`%${query.search.trim()}%`));
  }

  Object.entries(filters).forEach(([key, config]) => {
    const value = query[key];

    if (value === undefined || value === null || value === "") {
      return;
    }

    const normalizedValue =
      value === "true" ? 1 : value === "false" ? 0 : value;

    if (config.operator === "date_range" && query[config.from] && query[config.to]) {
      whereParts.push(`${config.column} BETWEEN ? AND ?`);
      params.push(query[config.from], query[config.to]);
      return;
    }

    whereParts.push(`${config.column} ${config.operator || "="} ?`);
    params.push(normalizedValue);
  });

  const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(" AND ")}` : "";
  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : defaultSortField;
  const sortOrder = String(query.sortOrder || defaultSortOrder).toUpperCase() === "ASC" ? "ASC" : "DESC";

  return {
    whereClause,
    params,
    orderClause: `ORDER BY ${sortBy} ${sortOrder}`
  };
};

module.exports = {
  buildListQuery
};
