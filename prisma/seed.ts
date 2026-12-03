import "dotenv/config";
import bcrypt from "bcrypt";
import prisma from "../lib/prisma";

interface SeedService {
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
}

interface SeedProfessional {
  name: string;
  email: string;
  services: SeedService[];
  shifts: { startHour: number; endHour: number }[];
}

const DEFAULT_PASSWORD = "123456";

const PROFESSIONALS: SeedProfessional[] = [
  {
    name: "Lucas Ferreira",
    email: "lucas.barbeiro@agendamentos.com",
    shifts: [
      { startHour: 9, endHour: 12 },
      { startHour: 14, endHour: 19 },
    ],
    services: [
      {
        name: "Corte Masculino Degradê",
        description:
          "Corte na máquina e tesoura com acabamento na navalha e lavagem final.",
        durationMinutes: 45,
        price: 55.0,
      },
      {
        name: "Barba Completa com Toalha Quente",
        description:
          "Modelagem de barba com toalha quente, óleo hidratante e pós-barba calmante.",
        durationMinutes: 30,
        price: 40.0,
      },
      {
        name: "Combo Corte + Barba",
        description:
          "Pacote completo de corte masculino e barba modelada com finalização.",
        durationMinutes: 60,
        price: 85.0,
      },
    ],
  },
  {
    name: "Camila Rocha",
    email: "camila.estetica@agendamentos.com",
    shifts: [
      { startHour: 10, endHour: 13 },
      { startHour: 14, endHour: 18 },
    ],
    services: [
      {
        name: "Limpeza de Pele Profunda",
        description:
          "Higienização, esfoliação, extração suave, máscara calmante e proteção solar.",
        durationMinutes: 60,
        price: 150.0,
      },
      {
        name: "Massagem Relaxante Corporal",
        description:
          "Sessão com óleos essenciais focada em alívio de tensões musculares e bem-estar.",
        durationMinutes: 60,
        price: 140.0,
      },
      {
        name: "Design de Sobrancelhas",
        description:
          "Mapeamento facial personalizado com pinça e alinhamento natural.",
        durationMinutes: 30,
        price: 50.0,
      },
    ],
  },
  {
    name: "Dr. Rafael Mendes",
    email: "rafael.fisio@agendamentos.com",
    shifts: [
      { startHour: 8, endHour: 12 },
      { startHour: 14, endHour: 17 },
    ],
    services: [
      {
        name: "Sessão de Fisioterapia Ortopédica",
        description:
          "Atendimento individualizado para reabilitação muscular, articular e alívio de dores.",
        durationMinutes: 60,
        price: 180.0,
      },
      {
        name: "Avaliação Postural Completa",
        description:
          "Análise biomecânica detalhada com plano de exercícios preventivos.",
        durationMinutes: 45,
        price: 120.0,
      },
    ],
  },
  {
    name: "Mariana Costa",
    email: "mariana.pet@agendamentos.com",
    shifts: [
      { startHour: 9, endHour: 12 },
      { startHour: 13, endHour: 17 },
    ],
    services: [
      {
        name: "Banho e Tosa Higiênica",
        description:
          "Banho com shampoo hipoalergênico, secagem, escovação e tosa higiênica completa.",
        durationMinutes: 60,
        price: 80.0,
      },
      {
        name: "Banho Hidratante + Corte de Unhas",
        description:
          "Hidratação profunda da pelagem, limpeza de ouvidos e corte seguro de unhas.",
        durationMinutes: 45,
        price: 65.0,
      },
    ],
  },
];

/**
 * Gera os próximos `count` dias úteis (segunda a sábado) a partir de amanhã.
 */
function getUpcomingWorkingDays(count: number): Date[] {
  const days: Date[] = [];
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  while (days.length < count) {
    cursor.setDate(cursor.getDate() + 1);
    const dayOfWeek = cursor.getDay();
    if (dayOfWeek !== 0) {
      // Pula domingos
      days.push(new Date(cursor));
    }
  }

  return days;
}

async function main() {
  console.log("🌱 Iniciando seed do banco de dados...");

  const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

  // Cliente de demonstração
  const demoClient = await prisma.client.upsert({
    where: { email: "ana.cliente@agendamentos.com" },
    update: {},
    create: {
      name: "Ana Paula Souza",
      email: "ana.cliente@agendamentos.com",
      password: hashedPassword,
    },
  });

  const upcomingDays = getUpcomingWorkingDays(7);
  let totalServicesCreated = 0;
  let totalAvailabilitiesCreated = 0;

  for (const profData of PROFESSIONALS) {
    const professional = await prisma.professional.upsert({
      where: { email: profData.email },
      update: { name: profData.name },
      create: {
        name: profData.name,
        email: profData.email,
        password: hashedPassword,
      },
    });

    // Serviços do profissional (evita duplicatas por nome no mesmo profissional)
    const existingLinks = await prisma.professionalService.findMany({
      where: { professionalId: professional.id },
      include: { service: true },
    });
    const existingServiceNames = new Set(
      existingLinks.map((link) => link.service.name),
    );

    for (const svcData of profData.services) {
      if (existingServiceNames.has(svcData.name)) continue;

      const createdService = await prisma.service.create({
        data: {
          name: svcData.name,
          description: svcData.description,
          durationMinutes: svcData.durationMinutes,
          price: svcData.price,
        },
      });

      await prisma.professionalService.create({
        data: {
          professionalId: professional.id,
          serviceId: createdService.id,
        },
      });

      totalServicesCreated++;
    }

    // Disponibilidades para os próximos 7 dias úteis (sem duplicar janelas já existentes)
    const existingAvailabilities = await prisma.availability.findMany({
      where: {
        professionalId: professional.id,
        endAt: { gt: new Date() },
      },
      select: { startAt: true, endAt: true },
    });

    for (const day of upcomingDays) {
      for (const shift of profData.shifts) {
        const startAt = new Date(
          day.getFullYear(),
          day.getMonth(),
          day.getDate(),
          shift.startHour,
          0,
          0,
        );
        const endAt = new Date(
          day.getFullYear(),
          day.getMonth(),
          day.getDate(),
          shift.endHour,
          0,
          0,
        );

        const hasOverlap = existingAvailabilities.some(
          (avail) => avail.startAt < endAt && avail.endAt > startAt,
        );

        if (!hasOverlap) {
          await prisma.availability.create({
            data: {
              professionalId: professional.id,
              startAt,
              endAt,
            },
          });
          totalAvailabilitiesCreated++;
        }
      }
    }
  }

  console.log("✅ Seed concluído com sucesso!");
  console.log(`   • Profissionais configurados: ${PROFESSIONALS.length}`);
  console.log(`   • Novos serviços criados: ${totalServicesCreated}`);
  console.log(
    `   • Novas janelas de disponibilidade criadas: ${totalAvailabilitiesCreated}`,
  );
  console.log(`   • Cliente demo: ${demoClient.email} (senha: ${DEFAULT_PASSWORD})`);
  console.log(`   • Senha padrão dos profissionais: ${DEFAULT_PASSWORD}`);
}

main()
  .catch((err) => {
    console.error("❌ Erro ao executar seed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
