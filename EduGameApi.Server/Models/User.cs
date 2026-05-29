using System.ComponentModel.DataAnnotations;

namespace EduGameApi.Server.Models
{
    public class User
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [MaxLength(150)]
        public string Email { get; set; } = string.Empty;

        [Required]
        public string PasswordHash { get; set; } = string.Empty;

        public int Points { get; set; } = 0;
        public int Level { get; set; } = 1;
        public int Streak { get; set; } = 0;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<Achievement> Achievements { get; set; } = new List<Achievement>();
    }
}