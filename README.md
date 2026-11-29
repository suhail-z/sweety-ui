# Sweety UI

## Reports

- The selected report type and date live in the URL, for example `/reports?type=month-to-date&date=2026-11-04`.
- The client and server are assumed to use the same timezone so their local dates match.
- The picker disables future dates. The API rejects future dates supplied directly.
- Reports always refetch on page load so recent reading changes are included.
- The backend computes averages. The UI displays them with one decimal.
- Month to date and Previous month reports include a glucose trend chart with daily averages, daily low-to-high ranges, a by-slot view, and a data table.
- The chart shows the daily average, and days without readings are connected.
