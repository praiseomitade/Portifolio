# Web Scraping and Data Extraction

A Python scraper collected a 1,000-book catalog. The export contains 1,000 distinct product URLs, with an average price of £35.07 and a mean rating of 2.92 out of five.

## Collect the catalog

The bulk script follows the next-page link and reads product cards for titles, prices, ratings, availability and URLs. It writes a CSV and an Excel file. The supplied CSV is the source for the downloadable workbook.

## Check the results

All 1,000 URLs are unique and all nine fields are populated in every row. The demo prices range from £10.00 to £59.99. These figures describe the sandbox catalog only.

## Separate the pilot

The earlier 40-item sample was recorded manually. Its three offline tests exercise a separate parser. The full-catalog figures come from the supplied export, not from those tests.

The scripts folder contains bulk_scraper.py and a separate scraper.py pilot with test_scraper.py. Dependencies include requests, beautifulsoup4, pandas, urllib3 and openpyxl. Run the bulk script in a fresh directory to avoid replacing prior exports.

## Downloads

- [Case study](case-study.pdf)
- [Book catalog](scraping.xlsx) — new Excel edition based on project evidence.
- Project images are included as PNG files.
