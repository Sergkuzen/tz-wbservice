import axios from 'axios';
import { Exception } from "#exceptions/exception.js";
import env from "#config/env/env.js";

export class WbApiService {
    constructor(
        private readonly baseURL: string = 'https://common-api.wildberries.ru/api/v1/tariffs/box',
        private readonly apiKey: string = env.WB_API_KEY
    ) {}

    async getTariffRates() {
        try {
            const currentDate = new Date().toISOString().split('T')[0];
            const response = await axios.get(this.baseURL, {
                headers: {
                    'Authorization': this.apiKey,
                },
                params: {
                    date: currentDate
                }
            });

            return this.transformResponse(response.data);
        } catch (error: any) {
            throw new Exception('Ошибка при выборе тарифных ставок WB:', error);
        }
    }

    transformResponse(data: any) {
        const { dtNextBox, dtTillMax, warehouseList } = data.response.data;

        return warehouseList.map((warehouse: any) => ({
            date: new Date().toISOString().split('T')[0], // текущая дата
            warehouse_name: warehouse.warehouseName,
            geo_name: warehouse.geoName,
            box_delivery_base: this.parseDecimal(warehouse.boxDeliveryBase),
            box_delivery_coef_expr: this.parseDecimal(warehouse.boxDeliveryCoefExpr),
            box_delivery_liter: this.parseDecimal(warehouse.boxDeliveryLiter),
            box_delivery_marketplace_base: this.parseDecimal(warehouse.boxDeliveryMarketplaceBase),
            box_delivery_marketplace_coef_expr: this.parseDecimal(warehouse.boxDeliveryMarketplaceCoefExpr),
            box_delivery_marketplace_liter: this.parseDecimal(warehouse.boxDeliveryMarketplaceLiter),
            box_storage_base: this.parseDecimal(warehouse.boxStorageBase),
            box_storage_coef_expr: this.parseDecimal(warehouse.boxStorageCoefExpr),
            box_storage_liter: this.parseDecimal(warehouse.boxStorageLiter),
            dt_next_box: dtNextBox,
            dt_till_max: dtTillMax
        }));
    }

    parseDecimal(value: number) {
        if (!value) return null;
        return parseFloat(value.toString().replace(',', '.'));
    }
}
