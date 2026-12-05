import type { BusinessType, OperationType } from "./api-types";

export interface DateRangeFilter {
  /**
   * Optional inclusive start date for filtering results.
   * Valid format: YYYY-MM-DD.
   * @see GET /api/metrics
   * @see GET /api/metrics/alerts
   * @see GET /api/metrics/categories/top
   */
  start_date?: string;

  /**
   * Optional inclusive end date for filtering results.
   * Valid format: YYYY-MM-DD.
   * @see GET /api/metrics
   * @see GET /api/metrics/alerts
   * @see GET /api/metrics/categories/top
   */
  end_date?: string;
}

export interface AlertsParams extends DateRangeFilter {
  /**
   * Minimum relative outcome increase that triggers an alert.
   * Valid values: non-negative per the API declaration; the recorded decision specifies 0.01–1.0. Default is 0.3.
   * @see GET /api/metrics/alerts
   */
  threshold?: number;

  /**
   * Time grouping used to calculate alert periods.
   * Valid values: "day", "week", "month".
   * @see GET /api/metrics/alerts
   */
  group_by?: "day" | "week" | "month";

  /**
   * Optional business line used to filter alert calculations.
   * Valid values: "B2B", "B2C".
   * @see GET /api/metrics/alerts
   */
  business_type?: BusinessType;
}

export interface TopCategoriesParams extends DateRangeFilter {
  /**
   * Operation type used to rank categories.
   * Valid values: "income", "outcome"; API default is "outcome".
   * @see GET /api/metrics/categories/top
   */
  operation_type?: OperationType;

  /**
   * Maximum number of ranked categories to return.
   * Valid values: integer from 1 to 20; API default is 5.
   * @see GET /api/metrics/categories/top
   */
  limit?: number;

  /**
   * Optional business line used to filter category totals.
   * Valid values: "B2B", "B2C".
   * @see GET /api/metrics/categories/top
   */
  business_type?: BusinessType;
}

/**
 * Date filters accepted by the existing metrics endpoint.
 * @see GET /api/metrics
 */
export interface MetricsParams extends DateRangeFilter {
  /**
   * Optional inclusive start date for filtering metrics.
   * Valid format: YYYY-MM-DD.
   * @see GET /api/metrics
   */
  start_date?: string;

  /**
   * Optional inclusive end date for filtering metrics.
   * Valid format: YYYY-MM-DD.
   * @see GET /api/metrics
   */
  end_date?: string;
}
