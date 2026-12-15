type Level = "info" | "error";

type Fields = Record<string, string | undefined>;

function log(level: Level, fields: Fields) {
  console.log(JSON.stringify({ time: new Date().toISOString(), level, ...fields }));
}

export { log };
