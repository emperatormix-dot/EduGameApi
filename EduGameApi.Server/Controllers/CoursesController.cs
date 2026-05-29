using EduGameApi.Server.Data;
using EduGameApi.Server.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace EduGameApi.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CoursesController : ControllerBase
{
    private readonly AppDbContext _context;

    public CoursesController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Course>>> GetCourses()
    {
        return await _context.Courses.ToListAsync();
    }

    [HttpGet("seed")]
    public async Task<ActionResult> Seed()
    {
        if (_context.Courses.Any())
            return Ok("Courses already exist");

        var course = new Course
        {
            Title = "Основы C#",
            Description = "Первый учебный курс",
            Lessons =
            [
                new Lesson { Title = "Введение", Content = "Что такое C#" },
                new Lesson { Title = "Переменные", Content = "Типы данных и переменные" }
            ]
        };

        _context.Courses.Add(course);
        await _context.SaveChangesAsync();

        return Ok("Курс создан");
    }
}