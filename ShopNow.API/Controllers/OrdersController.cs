using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ShopNow.API.DTOs.Order;
using ShopNow.Core.Entities;
using ShopNow.Infrastructure.Data;
using System.Security.Claims;

namespace ShopNow.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrdersController(AppDbContext context)
        {
            _context = context;
        }

        // ── Place Order ───────────────────────
        [HttpPost]
        public async Task<IActionResult> PlaceOrder(
            [FromBody] CreateOrderDto dto)
        {
            var userId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            decimal total = 0;
            var orderItems = new List<OrderItem>();

            foreach (var item in dto.Items)
            {
                var product = await _context.Products
                    .FindAsync(item.ProductId);

                if (product == null)
                    return BadRequest(new
                    {
                        message =
                        $"Product {item.ProductId} not found."
                    });

                if (product.Stock < item.Quantity)
                    return BadRequest(new
                    {
                        message =
                        $"Insufficient stock for {product.Name}."
                    });

                product.Stock -= item.Quantity;
                total += product.Price * item.Quantity;

                orderItems.Add(new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    UnitPrice = product.Price
                });
            }

            var order = new Order
            {
                UserId = userId,
                TotalAmount = total,
                ShippingAddress = dto.ShippingAddress,
                OrderItems = orderItems,
                Status = "Pending"
            };

            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                "Order placed successfully.",
                orderId = order.Id
            });
        }

        // ── Get My Orders ─────────────────────
        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders()
        {
            var userId = User.FindFirstValue(
                ClaimTypes.NameIdentifier);

            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .Where(o => o.UserId == userId)
                .OrderByDescending(o => o.OrderDate)
                .Select(o => new OrderResponseDto
                {
                    Id = o.Id,
                    UserId = o.UserId,
                    OrderDate = o.OrderDate,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status,
                    ShippingAddress = o.ShippingAddress,
                    Items = o.OrderItems.Select(oi =>
                        new OrderItemResponseDto
                        {
                            ProductId = oi.ProductId,
                            ProductName = oi.Product!.Name,
                            ImageUrl = oi.Product.ImageUrl,
                            Quantity = oi.Quantity,
                            UnitPrice = oi.UnitPrice,
                            Total = oi.UnitPrice * oi.Quantity
                        }).ToList()
                })
                .ToListAsync();

            return Ok(orders);
        }

        // ── Get All Orders (Admin) ────────────
        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAllOrders(
            [FromQuery] string? status,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            var query = _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .AsQueryable();

            if (!string.IsNullOrEmpty(status))
                query = query.Where(o => o.Status == status);

            var total = await query.CountAsync();

            var orders = await query
                .OrderByDescending(o => o.OrderDate)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(o => new OrderResponseDto
                {
                    Id = o.Id,
                    UserId = o.UserId,
                    OrderDate = o.OrderDate,
                    TotalAmount = o.TotalAmount,
                    Status = o.Status,
                    ShippingAddress = o.ShippingAddress,
                    Items = o.OrderItems.Select(oi =>
                        new OrderItemResponseDto
                        {
                            ProductId = oi.ProductId,
                            ProductName = oi.Product!.Name,
                            ImageUrl = oi.Product.ImageUrl,
                            Quantity = oi.Quantity,
                            UnitPrice = oi.UnitPrice,
                            Total = oi.UnitPrice * oi.Quantity
                        }).ToList()
                })
                .ToListAsync();

            return Ok(new { orders, total, page, pageSize });
        }

        // ── Update Order Status (Admin) ───────
        [HttpPut("{id}/status")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStatus(
            int id, [FromBody] string status)
        {
            var order = await _context.Orders.FindAsync(id);

            if (order == null)
                return NotFound(new
                {
                    message =
                    "Order not found."
                });

            var validStatuses = new[]
            {
                "Pending", "Processing",
                "Shipped", "Delivered", "Cancelled"
            };

            if (!validStatuses.Contains(status))
                return BadRequest(new
                {
                    message =
                    "Invalid status."
                });

            order.Status = status;
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message =
                "Order status updated."
            });
        }
    }
}