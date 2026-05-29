using EduGameApi.Server.Data;
using EduGameApi.Server.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduGameApi.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public UsersController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("leaderboard")]
        public async Task<ActionResult<IEnumerable<LeaderboardUserDto>>> GetLeaderboard()
        {
            var users = await _context.Users
                .OrderByDescending(u => u.Points)
                .ThenBy(u => u.Name)
                .Select(u => new LeaderboardUserDto
                {
                    Id = u.Id,
                    Name = u.Name,
                    Points = u.Points,
                    Level = u.Level,
                    Streak = u.Streak
                })
                .ToListAsync();

            return Ok(users);
        }

        [HttpPut("{id}/points")]
        public async Task<IActionResult> UpdatePoints(int id, [FromBody] UpdatePointsDto request)
        {
            if (!ModelState.IsValid)
            {
                return ValidationProblem(ModelState);
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);
            if (user == null)
            {
                return NotFound(new { message = "User not found." });
            }

            user.Points = request.Points;

            if (request.Level.HasValue)
            {
                user.Level = request.Level.Value;
            }

            if (request.Streak.HasValue)
            {
                user.Streak = request.Streak.Value;
            }

            await _context.SaveChangesAsync();

            return Ok(new
            {
                id = user.Id,
                name = user.Name,
                email = user.Email,
                points = user.Points,
                level = user.Level,
                streak = user.Streak
            });
        }
    }
}