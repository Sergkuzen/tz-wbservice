import { google, sheets_v4 } from "googleapis";
import { Exception } from "#exceptions/exception.js";
import { join } from 'path'
import env from "#config/env/env.js";

export class GoogleSheetsService {
    private sheets: sheets_v4.Sheets

    constructor() {
        const configDir = join(process.cwd(), env.GOOGLE_CONFIG_FILENAME);
        const auth = new google.auth.GoogleAuth({
            keyFile: configDir,
            scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });
        this.sheets = google.sheets({ version: 'v4', auth });
    }

    async exportToSheet(spreadsheetId: string, data: any, sheetName = 'stocks_coefs') {
        try {
            const sheetData = this.formatDataForSheets(data);
            await this.sheets.spreadsheets.values.clear({
                spreadsheetId,
                range: `${sheetName}!A:Z`
            });
            const result = await this.sheets.spreadsheets.values.update({
                spreadsheetId,
                range: `${sheetName}!A1`,
                valueInputOption: 'RAW',
                requestBody: {
                    values: sheetData,
                }
            });
            console.log(`Успешно экспортированы ${data.length} строки в лист ${sheetName}`);
            return result
        } catch (error) {
            throw new Exception('Ошибка при экспорте на лист:', error);
        }
    }

    formatDataForSheets(data: any[]) {
        if (data.length === 0) {
            return [['Нет доступных данных']];
        }

        // Заголовки
        const headers = [
            'Дата',
            'Склад',
            'Регион',
            'Коэффициент доставки',
            'Базовый тариф доставки',
            'Литер доставки',
            'Коэффициент маркетплейса',
            'Базовый тариф маркетплейса',
            'Литер маркетплейса',
            'Коэффициент хранения',
            'Базовый тариф хранения',
            'Литер хранения'
        ];

        const rows = [headers];

        // Данные
        data.forEach(item => {
            rows.push([
                item.date,
                item.warehouse_name,
                item.geo_name,
                item.box_delivery_coef_expr,
                item.box_delivery_base,
                item.box_delivery_liter,
                item.box_delivery_marketplace_coef_expr,
                item.box_delivery_marketplace_base,
                item.box_delivery_marketplace_liter,
                item.box_storage_coef_expr,
                item.box_storage_base,
                item.box_storage_liter
            ]);
        });

        return rows;
    }
}