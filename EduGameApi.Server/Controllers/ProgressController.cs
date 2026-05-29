using EduGameApi.Server.Data;
using EduGameApi.Server.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduGameApi.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProgressController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProgressController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("{userId}")]
    public async Task<ActionResult> GetUserProgress(int userId)
    {
        var progress = await _context.UserLessonProgresses
            .Include(p => p.Lesson)
            .Where(p => p.UserId == userId)
            .Select(p => new
            {
                p.LessonId,
                LessonTitle = p.Lesson!.Title,
                p.IsCompleted,
                p.CompletedAt
            })
            .ToListAsync();

        return Ok(progress);
    }

    [HttpGet("{userId}/complete/{lessonId}")]
    public async Task<ActionResult> CompleteLesson(int userId, int lessonId)
    {
        var user = await _context.Users.FindAsync(userId);
        var lesson = await _context.Lessons.FindAsync(lessonId);

        if (user == null || lesson == null)
            return NotFound("Пользователь или урок не найден");

        var progress = await _context.UserLessonProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId && p.LessonId == lessonId);

        if (progress == null)
        {
            progress = new UserLessonProgress
            {
                UserId = userId,
                LessonId = lessonId,
                IsCompleted = true,
                CompletedAt = DateTime.UtcNow
            };

            _context.UserLessonProgresses.Add(progress);
        }
        else
        {
            progress.IsCompleted = true;
            progress.CompletedAt = DateTime.UtcNow;
        }

        user.Points += 20;
        user.Level = (user.Points / 100) + 1;

        await _context.SaveChangesAsync();

        return Ok("Урок отмечен как пройденный, очки начислены");
    }
}