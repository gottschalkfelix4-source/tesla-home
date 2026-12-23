export function formatKm(value: number) {
  return `${value.toLocaleString("de-DE", { maximumFractionDigits: 1 })} km`;
}

export function formatKwh(value: number) {
  return `${value.toLocaleString("de-DE", { maximumFractionDigits: 1 })} kWh`;
}

export function formatTemp(value: number) {
  return `${value.toLocaleString("de-DE", { maximumFractionDigits: 1 })} °C`;
}

export function formatDate(value: string) {
  return new Date(value).toLocaleString("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
