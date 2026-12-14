import argparse, csv, json, re, time, logging
from datetime import datetime, timezone
from urllib.parse import urljoin
from pathlib import Path
import requests
from bs4 import BeautifulSoup
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry

ROOT = 'https://books.toscrape.com/'
RATINGS = dict(One=1, Two=2, Three=3, Four=4, Five=5)

def parse_catalog(html, url):
    soup = BeautifulSoup(html, 'html.parser')
    links = [urljoin(url, a['href']) for a in soup.select('article.product_pod h3 a[href]')]
    nxt = soup.select_one('li.next a')
    return links, urljoin(url, nxt['href']) if nxt else None

def parse_product(html, url):
    s = BeautifulSoup(html, 'html.parser')
    meta = {r.th.get_text(strip=True): r.td.get_text(strip=True) for r in s.select('table.table-striped tr') if r.th and r.td}
    price = s.select_one('.product_main .price_color').get_text(strip=True)
    stock = meta['Availability']; qty = re.search(r'(\d+) available', stock)
    rating = next(RATINGS[c] for c in s.select_one('.product_main .star-rating')['class'] if c in RATINGS)
    categories = s.select('ul.breadcrumb li a')
    desc = s.select_one('#product_description + p')
    row = dict(upc=meta['UPC'], title=s.select_one('.product_main h1').get_text(strip=True), category=categories[-1].get_text(strip=True), price=float(re.sub(r'[^0-9.]','',price)), currency='GBP', rating=rating, availability=stock, quantity=int(qty.group(1)) if qty else None, description=desc.get_text(strip=True) if desc else '', product_url=url, image_url=urljoin(url,s.select_one('#product_gallery img')['src']), extraction_date=datetime.now(timezone.utc).date().isoformat())
    if not row['upc'] or not row['title'] or row['price'] < 0: raise ValueError('Invalid product')
    return row

def main():
    p=argparse.ArgumentParser(); p.add_argument('--pages',type=int,default=50); p.add_argument('--output',default='output'); p.add_argument('--delay',type=float,default=0.5); args=p.parse_args()
    if args.pages<1 or args.delay<0.25: p.error('Use positive pages and delay >= 0.25 seconds')
    out=Path(args.output); out.mkdir(parents=True,exist_ok=True)
    logging.basicConfig(filename=out/'run.log', level=logging.INFO, format='%(asctime)s %(levelname)s %(message)s')
    session=requests.Session(); session.headers['User-Agent']='PortfolioLearningScraper/1.0'; session.mount('https://',HTTPAdapter(max_retries=Retry(total=2,backoff_factor=1,status_forcelist=[429,500,502,503,504],allowed_methods=['GET'])))
    def get(url):
        time.sleep(args.delay); r=session.get(url,timeout=20); r.raise_for_status(); r.encoding='utf-8'; return r.text
    rows=[]; errors=[]; seen=set(); visited=set(); url=ROOT; pages=0
    try:
        while url and pages<args.pages:
            if url in visited: raise ValueError('Pagination loop')
            visited.add(url); links,nxt=parse_catalog(get(url),url)
            if not links: raise ValueError('Empty catalog page')
            pages+=1
            for link in links:
                try:
                    row=parse_product(get(link),link)
                    if row['upc'] in seen: raise ValueError('Duplicate UPC')
                    seen.add(row['upc']); rows.append(row)
                except Exception as e: errors.append({'url':link,'error':str(e)}); logging.error('%s %s',link,e)
            logging.info('Page %s: cumulative %s rows',pages,len(rows)); url=nxt
    except Exception as e: errors.append({'url':url,'error':str(e)}); logging.error('%s',e)
    (out/'products.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
    if rows:
        with (out/'products.csv').open('w',newline='',encoding='utf-8-sig') as f:
            w=csv.DictWriter(f,fieldnames=rows[0]); w.writeheader(); w.writerows(rows)
    report=dict(pages=pages,records=len(rows),unique_upcs=len(seen),errors=errors,complete=not errors and (pages==args.pages or not url))
    (out/'validation.json').write_text(json.dumps(report,indent=2)); print(json.dumps(report,indent=2)); return 0 if report['complete'] else 1
if __name__=='__main__': raise SystemExit(main())
