# Web Scraping and Data Extraction

A 40-listing sample and three offline tests show how to check a book catalog extraction workflow before scaling it.

**Methods** · Python · BeautifulSoup · Requests · Offline testing

## Establishing a baseline

The pilot recorded prices and availability by hand from the first two catalog pages. All 40 books were in stock. Prices ranged from £12.84 to £57.25 and averaged £34.96. These are demonstration prices.

## Testing the parser

The test log records three passing checks using offline HTML fixtures for a catalog, an empty catalog and a product. The pilot report describes pagination, product identifiers and CSV and JSON exports.

## What the evidence supports

The pilot documents a DNS failure. A separate report describes a full run across 50 pages, but the raw export, script and validation log are unavailable. The figures here use the pilot only.

## Files

- [Case study](index.html)
- [Pilot report · PDF](case-study.pdf)
- [Offline test log · TXT](offline-tests.txt)

Source — https://books.toscrape.com/
