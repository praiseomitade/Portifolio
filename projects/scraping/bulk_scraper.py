import time
from pathlib import Path
from datetime import date
from urllib.parse import urljoin
import requests
import pandas as pd
from bs4 import BeautifulSoup

url = 'https://books.toscrape.com/'
products = []
visited = set()
ratings = dict(zip(['One','Two','Three','Four','Five'], range(1,6)))
with requests.Session() as session:
    while url and url not in visited:
        visited.add(url)
        response = session.get(url, timeout=30)
        response.raise_for_status()
        soup = BeautifulSoup(response.content, 'html.parser')
        books = soup.select('article.product_pod')
        if not books:
            raise RuntimeError(f'No products found on {url}')
        for book in books:
            products.append({
                'Product_ID': f'BK{len(products)+1:04d}',
                'Product_Name': book.h3.a['title'],
                'Price': float(book.select_one('.price_color').get_text(strip=True).lstrip('£')),
                'Currency': 'GBP',
                'Rating': next((ratings[c] for c in book.select_one('.star-rating')['class'] if c in ratings), None),
                'Availability': book.select_one('.availability').get_text(strip=True),
                'Product_URL': urljoin(url, book.h3.a['href']),
                'Image_URL': urljoin(url, book.img['src']),
                'Extraction_Date': date.today().isoformat(),
            })
        print(f'Page {len(visited)}: {len(books)} products | Total: {len(products)}', flush=True)
        next_page = soup.select_one('li.next a')
        url = urljoin(url, next_page['href']) if next_page else None
        if url:
            time.sleep(1)

output = Path(__file__).resolve().parent.parent / 'data'
output.mkdir(exist_ok=True)
df = pd.DataFrame(products)
df.to_csv(output / 'raw_books.csv', index=False, encoding='utf-8-sig')
df.to_excel(output / 'raw_books.xlsx', index=False)
print('EXTRACTION COMPLETE')
print(f'Total products: {len(df)}')
print(f"Duplicate URLs: {df['Product_URL'].duplicated().sum()}")
print(f'Missing values: {df.isna().sum().sum()}')
print(f'Files saved to: {output}')
