using System.ComponentModel.DataAnnotations;

namespace EduGameApi.Server.Models
{
    public class UpdatePointsDto
    {
        [Required]
        public int Points { get; set; }

        public int? Level { get; set; }
        public int? Streak { get; set; }
    }
}