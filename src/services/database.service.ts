import knex from "#postgres/knex.js";

export class DatabaseService {
    async saveTariffRates(rates: any[]) {
        const today = new Date().toISOString().split('T')[0];
        for (const rate of rates) {
            // Проверяем существующую запись
            const existing = await knex('tariff_rates')
                .where({
                    date: today,
                    warehouse_name: rate.warehouse_name
                })
                .first();

            if (existing) {
                await knex('tariff_rates')
                    .where('id', existing.id)
                    .update({
                        ...rate,
                        updated_at: new Date()
                    });
            } else {
                await knex('tariff_rates').insert(rate);
            }
        }
    }

    async getTariffRatesForSheets(date = null) {
        const targetDate = date || new Date().toISOString().split('T')[0];

        return knex('tariff_rates')
            .where('date', targetDate)
            .select('*')
            .orderBy('box_delivery_coef_expr', 'asc');
    }

    async getSpreadSheetsIds() {
        const result = await knex('spreadsheets')
            .where('is_active', true)
            .select('spreadsheet_id');

        return result.map(row => row.spreadsheet_id);
    }
}