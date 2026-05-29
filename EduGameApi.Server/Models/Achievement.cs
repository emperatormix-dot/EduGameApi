using System.ComponentModel.DataAnnotations;

namespace EduGameApi.Server.Models
{
    public class Achievement
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(120)]
        public string Title { get; set; } = string.Empty;

        [MaxLength(300)]
        public string? Description { get; set; }

        public string? Icon { get; set; }

        public bool IsUnlocked { get; set; } = false;

        public DateTime EarnedAt { get; set; } = DateTime.UtcNow;

        public int UserId { get; set; }
        public User User { get; set; } = null!;
    }
}