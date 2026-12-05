export type OperationType = "income" | "outcome";
export type BusinessType = "B2B" | "B2C";
export type Category =
  | "suppliers"
  | "sales"
  | "operational"
  | "administrative"
  | "others";

export interface FacetsResponse {
  /**
   * Operation types available in the dataset.
   * Valid values: "income", "outcome".
   * @see GET /api/metrics/facets
   */
  operation_types: OperationType[];

  /**
   * Business lines available in the dataset.
   * Valid values: "B2B", "B2C".
   * @see GET /api/metrics/facets
   */
  business_types: BusinessType[];

  /**
   * Categories available in the dataset.
   * Valid values: "suppliers", "sales", "operational", "administrative", "others".
   * @see GET /api/metrics/facets
   */
  categories: Category[];

  /**
   * Earliest date in the dataset.
   * Valid format: YYYY-MM-DD.
   * @see GET /api/metrics/facets
   */
  min_date: string;

  /**
   * Latest date in the dataset.
   * Valid format: YYYY-MM-DD.
   * @see GET /api/metrics/facets
   */
  max_date: string;
}

export interface AlertEntry {
  /**
   * Period in which the outcome increase was detected.
   * Valid values: no enumeration declared; observed values use YYYY-MM.
   * @see GET /api/metrics/alerts
   */
  period: string;

  /**
   * Total outcome amount recorded for the period.
   * Valid values: any number; no range declared.
   * @see GET /api/metrics/alerts
   */
  outcome_total: number;

  /**
   * Average outcome amount used as the comparison baseline.
   * Valid values: any number; no range declared.
   * @see GET /api/metrics/alerts
   */
  baseline_average: number;

  /**
   * Relative increase over the baseline average.
   * Valid values: any number; observed values include 0.4685, 0.335, and 0.3118.
   * @see GET /api/metrics/alerts
   */
  increase_ratio: number;
}

/**
 * Array response containing detected outcome alerts.
 * @see GET /api/metrics/alerts
 */
export interface AlertsResponse extends Array<AlertEntry> {
  /**
   * Alert entry at this response-array index.
   * Valid values: an AlertEntry object.
   * @see GET /api/metrics/alerts
   */
  [index: number]: AlertEntry;
}

export interface CategoryEntry {
  /**
   * Category represented by this ranked entry.
   * Valid values: "suppliers", "sales", "operational", "administrative", "others".
   * @see GET /api/metrics/categories/top
   */
  category: Category;

  /**
   * Operation type used to calculate the category total.
   * Valid values: "income", "outcome".
   * @see GET /api/metrics/categories/top
   */
  operation_type: OperationType;

  /**
   * Total amount for this category and operation type.
   * Valid values: any number; no range declared.
   * @see GET /api/metrics/categories/top
   */
  total_amount: number;
}

export interface TopCategoriesResponse {
  /**
   * Ranked category rows for the selected operation type and business type.
   * At most `limit` rows are returned; fewer rows are returned if there are fewer categories.
   * @see GET /api/metrics/categories/top
   */
  categories: CategoryEntry[];

  /**
   * Total income of the whole business group in the selected date range.
   * This is the denominator for category percentages and the value used by the comparison chart.
   * Must be 0 if the group has no income; it must never be a default or estimated value.
   * @see GET /api/metrics/categories/top
   */
  group_income_total: number;
}
