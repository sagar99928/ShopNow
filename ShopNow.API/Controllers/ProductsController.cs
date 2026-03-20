using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopNow.API.DTOs.Product;
using ShopNow.Core.Entities;
using ShopNow.Infrastructure.Data;

namespace ShopNow.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IWebHostEnvironment _env;

        public ProductsController(
            AppDbContext context,
            IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        // ── GET All Products ──────────────────
        [HttpGet]
        public async Task<IActionResult> GetAll(
            [FromQuery] string? category,
            [FromQuery] string? search,
            [FromQuery] decimal? minPrice,
            [FromQuery] decimal? maxPrice,
            [FromQuery] string? sort,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 12)
        {
            var query = _context.Products
                .Include(p => p.Category)
                .AsQueryable();

            // Filters
            if (!string.IsNullOrEmpty(category))
                query = query.Where(p =>
                    p.Category!.Name == category);

            if (!string.IsNullOrEmpty(search))
                query = query.Where(p =>
                    p.Name.Contains(search) ||
                    p.Description.Contains(search));

            if (minPrice.HasValue)
                query = query.Where(p =>
                    p.Price >= minPrice.Value);

            if (maxPrice.HasValue)
                query = query.Where(p =>
                    p.Price <= maxPrice.Value);

            // Sort
            query = sort switch
            {
                "price-low" => query.OrderBy(p => p.Price),
                "price-high" => query.OrderByDescending(p => p.Price),
                "rating" => query.OrderByDescending(p => p.Rating),
                "newest" => query.OrderByDescending(p => p.CreatedAt),
                _ => query.OrderByDescending(p => p.IsFeatured)
            };

            var total = await query.CountAsync();

            var products = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(p => new ProductDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Price = p.Price,
                    OriginalPrice = p.OriginalPrice,
                    ImageUrl = p.ImageUrl,
                    Stock = p.Stock,
                    CategoryId = p.CategoryId,
                    CategoryName = p.Category!.Name,
                    Rating = p.Rating,
                    Reviews = p.Reviews,
                    IsNew = p.IsNew,
                    IsFeatured = p.IsFeatured,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();

            return Ok(new
            {
                products,
                total,
                page,
                pageSize,
                totalPages = (int)Math.Ceiling(
                    total / (double)pageSize)
            });
        }

        // ── GET Single Product ────────────────
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var product = await _context.Products
                .Include(p => p.Category)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null)
                return NotFound(new
                {
                    message =
                    "Product not found."
                });

            return Ok(new ProductDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
                OriginalPrice = product.OriginalPrice,
                ImageUrl = product.ImageUrl,
                Stock = product.Stock,
                CategoryId = product.CategoryId,
                CategoryName = product.Category!.Name,
                Rating = product.Rating,
                Reviews = product.Reviews,
                IsNew = product.IsNew,
                IsFeatured = product.IsFeatured,
                CreatedAt = product.CreatedAt
            });
        }

        // ── GET Categories ────────────────────
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories()
        {
            var categories = await _context.Categories
                .Select(c => new
                {
                    c.Id,
                    c.Name,
                    ProductCount = c.Products.Count
                })
                .ToListAsync();

            return Ok(categories);
        }

        // ── CREATE Product (Admin only) ───────
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create(
            [FromBody] CreateProductDto dto)
        {
            var product = new Product
            {
                Name = dto.Name,
                Description = dto.Description,
                Price = dto.Price,
                OriginalPrice = dto.OriginalPrice,
                Stock = dto.Stock,
                CategoryId = dto.CategoryId,
                IsNew = dto.IsNew,
                IsFeatured = dto.IsFeatured,
                ImageUrl = "/images/placeholder.jpg"
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetById),
                new { id = product.Id },
                new
                {
                    message = "Product created.",
                    id = product.Id
                });
        }

        // ── UPLOAD Image (Admin only) ─────────
        [HttpPost("{id}/upload-image")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UploadImage(
            int id, IFormFile file)
        {
            var product = await _context.Products
                .FindAsync(id);

            if (product == null)
                return NotFound();

            if (file == null || file.Length == 0)
                return BadRequest(new
                {
                    message =
                    "No file uploaded."
                });

            // Validate file type
            var allowedTypes = new[]
            {
                "image/jpeg", "image/png",
                "image/webp", "image/gif"
            };

            if (!allowedTypes.Contains(file.ContentType))
                return BadRequest(new
                {
                    message =
                    "Only image files are allowed."
                });

            // Save to wwwroot/images
            var uploadsFolder = Path.Combine(
                _env.WebRootPath ?? "wwwroot", "images");

            Directory.CreateDirectory(uploadsFolder);

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var filePath = Path.Combine(uploadsFolder, fileName);

            using (var stream = new FileStream(
                filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            product.ImageUrl = $"/images/{fileName}";
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Image uploaded.",
                imageUrl = product.ImageUrl
            });
        }

        // ── UPDATE Product (Admin only) ───────
        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(
            int id, [FromBody] UpdateProductDto dto)
        {
            var product = await _context.Products
                .FindAsync(id);

            if (product == null)
                return NotFound(new
                {
                    message =
                    "Product not found."
                });

            product.Name = dto.Name;
            product.Description = dto.Description;
            product.Price = dto.Price;
            product.OriginalPrice = dto.OriginalPrice;
            product.Stock = dto.Stock;
            product.CategoryId = dto.CategoryId;
            product.IsNew = dto.IsNew;
            product.IsFeatured = dto.IsFeatured;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                "Product updated successfully."
            });
        }

        // ── DELETE Product (Admin only) ───────
        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var product = await _context.Products
                .FindAsync(id);

            if (product == null)
                return NotFound(new
                {
                    message =
                    "Product not found."
                });

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                "Product deleted successfully."
            });
        }
    }
}