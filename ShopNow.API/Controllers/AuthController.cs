using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using ShopNow.API.DTOs.Auth;
using ShopNow.API.Helpers;

namespace ShopNow.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<IdentityUser> _userManager;
        private readonly RoleManager<IdentityRole> _roleManager;
        private readonly JwtHelper _jwtHelper;

        public AuthController(
            UserManager<IdentityUser> userManager,
            RoleManager<IdentityRole> roleManager,
            JwtHelper jwtHelper)
        {
            _userManager = userManager;
            _roleManager = roleManager;
            _jwtHelper = jwtHelper;
        }

        // ── Register ──────────────────────────
        [HttpPost("register")]
        public async Task<IActionResult> Register(
            [FromBody] RegisterDto dto)
        {
            // Check if email exists
            var existingUser = await _userManager
                .FindByEmailAsync(dto.Email);

            if (existingUser != null)
                return BadRequest(new
                {
                    message =
                    "Email already registered."
                });

            var user = new IdentityUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                EmailConfirmed = true
            };

            var result = await _userManager
                .CreateAsync(user, dto.Password);

            if (!result.Succeeded)
                return BadRequest(new
                {
                    message = "Registration failed.",
                    errors = result.Errors
                        .Select(e => e.Description)
                });

            // Assign Customer role
            await EnsureRoleExists("Customer");
            await _userManager.AddToRoleAsync(user, "Customer");

            var roles = await _userManager.GetRolesAsync(user);
            var token = _jwtHelper.GenerateToken(user, roles);

            return Ok(new AuthResponseDto
            {
                Token = token,
                Email = user.Email,
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                Role = "Customer",
                Expiration = DateTime.UtcNow.AddDays(7)
            });
        }

        // ── Login ─────────────────────────────
        [HttpPost("login")]
        public async Task<IActionResult> Login(
            [FromBody] LoginDto dto)
        {
            var user = await _userManager
                .FindByEmailAsync(dto.Email);

            if (user == null)
                return Unauthorized(new
                {
                    message =
                    "Invalid email or password."
                });

            var passwordValid = await _userManager
                .CheckPasswordAsync(user, dto.Password);

            if (!passwordValid)
                return Unauthorized(new
                {
                    message =
                    "Invalid email or password."
                });

            var roles = await _userManager.GetRolesAsync(user);
            var token = _jwtHelper.GenerateToken(user, roles);

            // Get name from claims
            var firstName = user.UserName?.Split('@')[0] ?? "";

            return Ok(new AuthResponseDto
            {
                Token = token,
                Email = user.Email!,
                FirstName = firstName,
                LastName = "",
                Role = roles.FirstOrDefault() ?? "Customer",
                Expiration = DateTime.UtcNow.AddDays(7)
            });
        }

        // ── Create Admin ──────────────────────
        [HttpPost("create-admin")]
        public async Task<IActionResult> CreateAdmin(
            [FromBody] RegisterDto dto)
        {
            var user = new IdentityUser
            {
                UserName = dto.Email,
                Email = dto.Email,
                EmailConfirmed = true
            };

            var result = await _userManager
                .CreateAsync(user, dto.Password);

            if (!result.Succeeded)
                return BadRequest(result.Errors);

            await EnsureRoleExists("Admin");
            await _userManager.AddToRoleAsync(user, "Admin");

            return Ok(new
            {
                message =
                "Admin created successfully."
            });
        }

        // ── Helper ────────────────────────────
        private async Task EnsureRoleExists(string roleName)
        {
            if (!await _roleManager.RoleExistsAsync(roleName))
                await _roleManager.CreateAsync(
                    new IdentityRole(roleName));
        }
    }
}