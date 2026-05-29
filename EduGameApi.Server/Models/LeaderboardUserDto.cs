namespace EduGameApi.Server.Models
{
    public class LeaderboardUserDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Points { get; set; }
        public int Level { get; set; }
        public int Streak { get; set; }
    }
}