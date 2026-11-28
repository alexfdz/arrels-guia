-- Anonymous usage log (guia_bot.d1_stats): what was searched, never who asked or what they wrote.
CREATE TABLE IF NOT EXISTS stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    dia TEXT NOT NULL,
    canal TEXT NOT NULL,
    idioma TEXT NOT NULL,
    tipo TEXT NOT NULL,
    busquedas TEXT NOT NULL, -- JSON array of the search filters
    servicios_mostrados INTEGER NOT NULL
);
