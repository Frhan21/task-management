// Seed demo — idempotent (aman dijalankan ulang). Password user demo diambil dari
// env SEED_DEMO_PASSWORD; seed menolak jalan tanpa itu supaya tidak ada password
// demo yang di-hardcode di repo.
import { config } from "dotenv";
config({ path: ".env.local" });

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env["DATABASE_URL"] }),
});

const PERMISSIONS = [
  { name: "project:create", description: "Membuat project baru" },
  { name: "project:manage", description: "Mengelola project & anggota (owner/admin)" },
  { name: "task:manage", description: "Membuat & mengubah task" },
  { name: "user:manage", description: "Mengelola user & role (admin)" },
];

const ADMIN_PERMISSIONS = PERMISSIONS.map((p) => p.name);
const MEMBER_PERMISSIONS = ["project:create", "task:manage"];

async function main() {
  const demoPassword = process.env["SEED_DEMO_PASSWORD"];
  if (!demoPassword) {
    throw new Error(
      "SEED_DEMO_PASSWORD tidak diset di .env.local — seed user demo butuh password.",
    );
  }
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  const adminRole = await prisma.role.upsert({
    where: { name: "Admin" },
    update: { description: "Akses penuh" },
    create: { name: "Admin", description: "Akses penuh" },
  });
  const memberRole = await prisma.role.upsert({
    where: { name: "Member" },
    update: { description: "Anggota biasa" },
    create: { name: "Member", description: "Anggota biasa" },
  });

  const permissionByName = new Map<string, string>();
  for (const perm of PERMISSIONS) {
    const row = await prisma.permission.upsert({
      where: { name: perm.name },
      update: { description: perm.description },
      create: perm,
    });
    permissionByName.set(perm.name, row.id);
  }

  for (const [role, names] of [
    [adminRole, ADMIN_PERMISSIONS],
    [memberRole, MEMBER_PERMISSIONS],
  ] as const) {
    for (const name of names) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId: role.id, permissionId: permissionByName.get(name)! },
        },
        update: {},
        create: { roleId: role.id, permissionId: permissionByName.get(name)! },
      });
    }
  }

  const admin = await prisma.user.upsert({
    where: { email: "admin@demo.dev" },
    update: { passwordHash, roleId: adminRole.id },
    create: {
      email: "admin@demo.dev",
      username: "admin",
      name: "Demo Admin",
      passwordHash,
      roleId: adminRole.id,
    },
  });
  const member = await prisma.user.upsert({
    where: { email: "member@demo.dev" },
    update: { passwordHash, roleId: memberRole.id },
    create: {
      email: "member@demo.dev",
      username: "member",
      name: "Demo Member",
      passwordHash,
      roleId: memberRole.id,
    },
  });

  const project = await prisma.project.findFirst({
    where: { name: "Proyek Demo", ownerId: admin.id },
  });
  const demoProject =
    project ??
    (await prisma.project.create({
      data: {
        ownerId: admin.id,
        name: "Proyek Demo",
        description: "Project demo untuk data seed.",
      },
    }));

  const members = [
    { projectId: demoProject.id, userId: admin.id, role: "OWNER" as const },
    { projectId: demoProject.id, userId: member.id, role: "MEMBER" as const },
  ];
  for (const m of members) {
    await prisma.projectMember.upsert({
      where: { projectId_userId: { projectId: m.projectId, userId: m.userId } },
      update: { role: m.role },
      create: m,
    });
  }

  const tasks = [
    {
      title: "Rancang layout board",
      status: "TODO",
      priority: "HIGH",
      assignee: member.id,
      due: true,
    },
    {
      title: "Siapkan desain kartu task",
      status: "TODO",
      priority: "MEDIUM",
      assignee: member.id,
      due: false,
    },
    {
      title: "Bangun form buat task",
      status: "IN_PROGRESS",
      priority: "HIGH",
      assignee: member.id,
      due: true,
    },
    {
      title: "Integrasi filter status",
      status: "IN_REVIEW",
      priority: "MEDIUM",
      assignee: admin.id,
      due: false,
    },
    {
      title: "Setup auth & sesi",
      status: "DONE",
      priority: "HIGH",
      assignee: admin.id,
      due: false,
    },
    {
      title: "Setup database & migrasi",
      status: "DONE",
      priority: "LOW",
      assignee: admin.id,
      due: false,
    },
  ];
  for (const [i, t] of tasks.entries()) {
    const existing = await prisma.task.findFirst({
      where: { projectId: demoProject.id, title: t.title },
      select: { id: true },
    });
    if (existing) continue;
    await prisma.task.create({
      data: {
        projectId: demoProject.id,
        createdBy: admin.id,
        assigneeId: t.assignee,
        title: t.title,
        description: `Task demo: ${t.title}.`,
        status: t.status as never,
        priority: t.priority as never,
        dueDate: t.due ? new Date(Date.now() + (i + 1) * 86_400_000) : null,
        sortOrder: i,
      },
    });
  }

  const counts = await prisma.$transaction([
    prisma.user.count(),
    prisma.project.count(),
    prisma.task.count({ where: { projectId: demoProject.id } }),
  ]);
  console.log(
    `Seed selesai: ${counts[0]} users, ${counts[1]} projects, ${counts[2]} tasks di proyek demo.`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
