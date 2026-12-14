import unittest
from scraper import parse_catalog,parse_product
class Tests(unittest.TestCase):
    def test_catalog(self):
        html='<article class="product_pod"><h3><a href="book/index.html">Book</a></h3></article><li class="next"><a href="page-2.html">Next</a></li>'
        self.assertEqual(parse_catalog(html,'https://books.toscrape.com/catalogue/page-1.html'),(['https://books.toscrape.com/catalogue/book/index.html'],'https://books.toscrape.com/catalogue/page-2.html'))
    def test_product(self):
        html='''<ul class="breadcrumb"><li><a>Home</a></li><li><a>Books</a></li><li><a>Travel</a></li></ul><div class="product_main"><h1>Fixture book</h1><p class="price_color">£12.34</p><p class="star-rating Three"></p></div><table class="table-striped"><tr><th>UPC</th><td>fixture01</td></tr><tr><th>Availability</th><td>In stock (7 available)</td></tr></table><div id="product_description"></div><p>Fixture text</p><div id="product_gallery"><img src="cover.jpg"></div>'''
        r=parse_product(html,'https://books.toscrape.com/catalogue/test/index.html'); self.assertEqual((r['upc'],r['price'],r['quantity'],r['rating'],r['category']),('fixture01',12.34,7,3,'Travel'))
    def test_empty_catalog(self):
        self.assertEqual(parse_catalog('<html></html>','https://books.toscrape.com/'),([],None))
if __name__=='__main__': unittest.main()
