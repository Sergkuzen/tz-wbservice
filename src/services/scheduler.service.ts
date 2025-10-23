import { GoogleSheetsService } from "#services/google-sheets.service.js";
import { DatabaseService } from "#services/database.service.js";
import { WbApiService } from "#services/wb-api.service.js";
import cron from 'node-cron'
import { Exception } from "#exceptions/exception.js";

export class Scheduler {
    constructor(
        private wbService: WbApiService = new WbApiService(),
        private dbService: DatabaseService = new DatabaseService(),
        private sheetsService: GoogleSheetsService = new GoogleSheetsService(),
    ) {}

    start() {
        // Ежечасное получение данных от WB
        cron.schedule('0 * * * *', () => this.fetchAndStoreTariffs());

        // Ежедневное обновление Google Sheets в 6:00
        cron.schedule('0 6 * * *', () => this.updateAllSheets());

        setTimeout(() => {
            this.fetchAndStoreTariffs();
            this.updateAllSheets();
        }, 10000);
    }

    async fetchAndStoreTariffs() {
        try {
            const rates = await this.wbService.getTariffRates();
            const processedTariffs = rates.map((tariff: any) => ({
                ...tariff,
                dt_next_box: tariff.dt_next_box || null,
                dt_till_max: tariff.dt_till_max || null,
                date: tariff.date || new Date().toISOString().split('T')[0]
            }));
            await this.dbService.saveTariffRates(processedTariffs);
            console.log(`Успешно сохраненные ${rates.length} тарифные ставки`);
        } catch (error) {
            throw new Exception('Ошибка в fetchAndStoreTariffs:', error);
        }
    }

    async updateAllSheets() {
        try {
            const spreadsheets = await this.dbService.getSpreadSheetsIds()
            const data = await this.dbService.getTariffRatesForSheets();
            for (const sheetId of spreadsheets) {
                try {
                    await this.sheetsService.exportToSheet(sheetId, data);
                    console.log(`Обновленный лист: ${sheetId}`);
                } catch (error) {
                    console.error(`Не удалось обновить лист ${sheetId}:`, error);
                }
            }
        } catch (error) {
            throw new Exception('Ошибка в updateAllSheets:', error);
        }
    }
}
