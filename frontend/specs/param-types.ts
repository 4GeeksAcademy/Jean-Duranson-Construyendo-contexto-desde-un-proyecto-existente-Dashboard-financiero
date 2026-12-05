import type { BusinessType, OperationType } from "./api-types";

export interface DateRangeFilter {
  /**
   * Optional inclusive start date for filtering results.
   * Valid format: YYYY-MM-DD.
   * If both dates are present, start_date must be less than or equal to end_date.
   * Invalid values, impossible dates, and inverted ranges are rejected by the UI
   * and must not be sent to the API.
   * @see GET /api/metrics
   * @see GET /api/metrics/alerts
   * @see GET /api/metrics/categories/top
   */
  start_date?: string;

  /**
   * Optional inclusive end date for filtering results.
   * Valid format: YYYY-MM-DD.
   * If both dates are present, end_date must be greater than or equal to start_date.
   * Invalid values, impossible dates, and inverted ranges are rejected by the UI
   * and must not be sent to the API.
   * @see GET /api/metrics
   * @see GET /api/metrics/alerts
   * @see GET /api/metrics/categories/top
   */
  end_date?: string;
}

export interface AlertsParams extends DateRangeFilter {
  /**
   * Minimum relative outcome increase that triggers an alert.
   * Valid values: 0.01–1.0 inclusive. Default is 0.3.
   * UI input step: 0.01. NaN and Infinity are invalid.
   * @see GET /api/metrics/alerts
   */
  threshold?: number;

  /**
   * Time grouping used to calculate alert periods.
   * Valid values: "day", "week", "month".
   * The UI of this feature sends "month"; no UI selector is defined.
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
