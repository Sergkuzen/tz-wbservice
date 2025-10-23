import knex, { migrate, seed } from "#postgres/knex.js";
import { Scheduler } from "#services/scheduler.service.js";
import { join } from "path";
import { access } from 'node:fs/promises'
import { constants } from 'node:fs'
import env from "#config/env/env.js";

function validateGoogleConfig(fileName: string): void {
    if (!fileName.endsWith(".json")) {
        throw new Error("Некорректное имя файла конфигурации Google. В json формате");
    }
}

async function checkFileExists(filePath: string): Promise<void> {
    try {
        await access(filePath, constants.F_OK);
    } catch (err) {
        throw new Error(`Файл не был найден: ${filePath}`);
    }
}

async function main() {
    try {
        const fileName = env.GOOGLE_CONFIG_FILENAME;

        validateGoogleConfig(fileName);

        const configDir = join(process.cwd(), fileName);
        await checkFileExists(configDir);

        await migrate.latest();
        await seed.run();

        const scheduler = new Scheduler();

        await knex.raw('SELECT 1');
        console.log('База данных успешно подключена');

        scheduler.start();

        console.log("Все миграции и seed были запущены");
    } catch (error) {
        console.error('Не удалось запустить приложение:', error);
        process.exit(1);
    }
}

main()

