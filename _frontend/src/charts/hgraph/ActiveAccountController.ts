// SPDX-License-Identifier: Apache-2.0

import {ThemeController} from "@/components/ThemeController.ts";
import {RouteManager} from "@/utils/RouteManager.ts";
import {GenericMetricController} from "@/charts/hgraph/GenericMetricController.ts";
import {EcosystemMetric} from "@/charts/hgraph/EcosystemMetric.ts";
import {ChartGranularity, ChartRange, computeGranularityForRange} from "@/charts/core/ChartRange.ts";
import {ChartConfiguration} from "chart.js/auto";

export class ActiveAccountController extends GenericMetricController {

    //
    // Public
    //

    public constructor(themeController: ThemeController, routeManager: RouteManager) {
        super("Active Accounts", "active_accounts", themeController, routeManager,
            [ChartRange.month, ChartRange.all, ChartRange.year, ChartRange.day])
    }

    //
    // GenericMetricController
    //

    protected queryPeriod(range: ChartRange): ChartGranularity {
        // active_accounts is a distinct count: hourly values cannot be summed into days or months
        return computeGranularityForRange(range)
    }

    //
    // ChartController
    //

    protected makeChartConfig(metrics: EcosystemMetric[],
                              range: ChartRange/*,
                              context: CanvasRenderingContext2D*/): ChartConfiguration {
        return this.makeBarChartConfig(metrics, range, false, "# of accounts")
    }
}
