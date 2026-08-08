@echo off
echo Testing FitSense AI Upload Architecture...

echo.
echo 1. Creating dummy test files...
echo dummy image content > dummy_image.jpg
echo dummy tech pack content > dummy_techpack.pdf

echo.
echo 2. Testing complete upload...
curl -X POST "http://127.0.0.1:8000/upload-product" ^
  -F "product_name=Sample Floral Dress" ^
  -F "category=Dress" ^
  -F "brand=MyBrand" ^
  -F "composition=95%% Cotton, 5%% Elastane" ^
  -F "garment_images=@dummy_image.jpg" ^
  -F "tech_pack=@dummy_techpack.pdf"

echo.
echo.
echo 3. Testing minimal upload (no tech pack, no brand)...
curl -X POST "http://127.0.0.1:8000/upload-product" ^
  -F "product_name=Basic T-Shirt" ^
  -F "category=T-Shirt" ^
  -F "garment_images=@dummy_image.jpg"

echo.
echo.
echo Cleaning up dummy files...
del dummy_image.jpg
del dummy_techpack.pdf

echo Done!
