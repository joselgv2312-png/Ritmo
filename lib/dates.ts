/** Data local no formato AAAA-MM-DD (sem conversão para UTC). */
export const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Soma dias a uma data. */
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
/** Sete datas da semana atual, começando na segunda. */
export const weekDays = (today = new Date()) => Array.from({ length: 7 }, (_, i) => addDays(today, i - ((today.getDay() + 6) % 7)));
/** Formata uma data em português. */
export const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("pt-BR", o);
/** Tempo relativo curto para publicações. */
export const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  return m < 1 ? "agora" : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.floor(m / 60)} h` : `há ${Math.floor(m / 1440)} d`;
};
