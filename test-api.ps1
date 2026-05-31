# Script untuk test REST API

# Test 1: GET all products
Write-Host "=== TEST 1: GET All Products ===" -ForegroundColor Cyan
Invoke-WebRequest -Uri "http://localhost:3000/api/products" -UseBasicParsing | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json

# Test 2: POST - Add product
Write-Host "`n=== TEST 2: POST - Add Product ===" -ForegroundColor Cyan
$body = @{
    name = "Nasi Goreng"
    price = 25000
    stock = 50
    category = "Makanan"
} | ConvertTo-Json

$response = Invoke-WebRequest -Uri "http://localhost:3000/api/products" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body `
    -UseBasicParsing
$response.Content | ConvertFrom-Json | ConvertTo-Json

# Test 3: POST - Add another product
Write-Host "`n=== TEST 3: POST - Add Another Product ===" -ForegroundColor Cyan
$body2 = @{
    name = "Es Teh Manis"
    price = 5000
    stock = 100
    category = "Minuman"
} | ConvertTo-Json

$response2 = Invoke-WebRequest -Uri "http://localhost:3000/api/products" `
    -Method POST `
    -ContentType "application/json" `
    -Body $body2 `
    -UseBasicParsing
$response2.Content | ConvertFrom-Json | ConvertTo-Json

# Test 4: GET - Get all products (verify)
Write-Host "`n=== TEST 4: GET All Products (Verify) ===" -ForegroundColor Cyan
$allProducts = Invoke-WebRequest -Uri "http://localhost:3000/api/products" -UseBasicParsing | Select-Object -ExpandProperty Content | ConvertFrom-Json
$allProducts | ConvertTo-Json

# Test 5: GET - Get product by ID
Write-Host "`n=== TEST 5: GET Product by ID ===" -ForegroundColor Cyan
Invoke-WebRequest -Uri "http://localhost:3000/api/products/1" -UseBasicParsing | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json

# Test 6: PUT - Update product
Write-Host "`n=== TEST 6: PUT - Update Product ===" -ForegroundColor Cyan
$updateBody = @{
    price = 30000
    stock = 40
} | ConvertTo-Json

$response3 = Invoke-WebRequest -Uri "http://localhost:3000/api/products/1" `
    -Method PUT `
    -ContentType "application/json" `
    -Body $updateBody `
    -UseBasicParsing
$response3.Content | ConvertFrom-Json | ConvertTo-Json

# Test 7: DELETE - Delete product
Write-Host "`n=== TEST 7: DELETE - Delete Product ===" -ForegroundColor Cyan
$response4 = Invoke-WebRequest -Uri "http://localhost:3000/api/products/2" `
    -Method DELETE `
    -UseBasicParsing
$response4.Content | ConvertFrom-Json | ConvertTo-Json

# Test 8: GET - Final verification
Write-Host "`n=== TEST 8: GET All Products (Final Verification) ===" -ForegroundColor Cyan
Invoke-WebRequest -Uri "http://localhost:3000/api/products" -UseBasicParsing | Select-Object -ExpandProperty Content | ConvertFrom-Json | ConvertTo-Json

Write-Host "`n✅ All tests completed!" -ForegroundColor Green
