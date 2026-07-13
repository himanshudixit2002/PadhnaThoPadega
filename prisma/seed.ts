import { prisma } from "../lib/db";

async function main() {
  const guest = await prisma.user.upsert({
    where: { firebaseUid: "guest-demo" },
    update: {},
    create: {
      firebaseUid: "guest-demo",
      email: "guest@example.com",
      displayName: "Guest Demo",
    },
  });

  const problems = [
    "two-sum",
    "valid-parentheses",
    "binary-tree-level-order-traversal",
    "merge-intervals",
    "climbing-stairs",
  ];

  for (const slug of problems) {
    await prisma.problemProgress.upsert({
      where: {
        userId_problemSlug: { userId: guest.id, problemSlug: slug },
      },
      update: {},
      create: {
        userId: guest.id,
        problemSlug: slug,
        stepIndex: 0,
        completed: false,
      },
    });
  }

  console.log("Seeded guest user with progress for", problems.length, "problems:", guest.id);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
