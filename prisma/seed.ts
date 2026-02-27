import {
  PrismaClient,
  MatchStatus,
  TournamentType,
  TournamentStatus,
} from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // Tạo user mẫu (cần tồn tại trong auth.users trước)
  const user = await prisma.user.upsert({
    where: { email: "demo@footballmaster.com" },
    update: {},
    create: {
      email: "demo@footballmaster.com",
      name: "Demo Manager",
    },
  });

  // Tạo giải đấu mẫu
  const tournament = await prisma.tournament.create({
    data: {
      name: "Premier League Demo",
      type: TournamentType.LEAGUE,
      status: TournamentStatus.ACTIVE,
      userId: user.id,
    },
  });

  // Tạo 4 đội bóng
  const teamNames = [
    { name: "Manchester Red", power_rating: 85 },
    { name: "London Blue", power_rating: 80 },
    { name: "Northern United", power_rating: 75 },
    { name: "Coastal City", power_rating: 70 },
  ];

  const teams = await Promise.all(
    teamNames.map((t) =>
      prisma.team.create({
        data: { ...t, tournamentId: tournament.id },
      }),
    ),
  );

  // Tạo standings khởi tạo cho mỗi đội
  await Promise.all(
    teams.map((team) =>
      prisma.standing.create({
        data: { tournamentId: tournament.id, teamId: team.id },
      }),
    ),
  );

  console.log("✅ Seed completed!");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
