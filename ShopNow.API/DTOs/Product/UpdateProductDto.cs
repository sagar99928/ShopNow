namespace ShopNow.API.DTOs.Product
{
    public class UpdateProductDto
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public decimal OriginalPrice { get; set; }
        public int Stock { get; set; }
        public int CategoryId { get; set; }
        public bool IsNew { get; set; }
        public bool IsFeatured { get; set; }
    }
}