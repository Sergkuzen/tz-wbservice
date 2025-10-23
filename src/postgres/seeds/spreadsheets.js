/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function seed(knex) {
    await knex("spreadsheets")
        .insert([{ spreadsheet_id: "1LnXE9kRggRn5B5VVbWULQn39oEK8gy3yGM75X0MPpag" }])
        .onConflict(["spreadsheet_id"])
        .ignore();
}
