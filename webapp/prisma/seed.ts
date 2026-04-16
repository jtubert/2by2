import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clear existing data
  await prisma.notification.deleteMany();
  await prisma.like.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.photo.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash("password", 10);

  // Create users
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: "demo@2by2app.com",
        username: "demo_user",
        fullName: "Demo User",
        password,
        bio: "Photography lover | Try out 2by2!",
        avatarUrl: "/api/avatar/demo_user",
      },
    }),
    prisma.user.create({
      data: {
        email: "alex@example.com",
        username: "alex_photo",
        fullName: "Alex Chen",
        password,
        bio: "Photography enthusiast | NYC",
        avatarUrl: "/api/avatar/alex_photo",
      },
    }),
    prisma.user.create({
      data: {
        email: "maya@example.com",
        username: "maya_art",
        fullName: "Maya Rodriguez",
        password,
        bio: "Digital artist & explorer",
        avatarUrl: "/api/avatar/maya_art",
      },
    }),
    prisma.user.create({
      data: {
        email: "sam@example.com",
        username: "sam_wild",
        fullName: "Sam Wilson",
        password,
        bio: "Nature & wildlife photography",
        avatarUrl: "/api/avatar/sam_wild",
      },
    }),
    prisma.user.create({
      data: {
        email: "luna@example.com",
        username: "luna_lens",
        fullName: "Luna Park",
        password,
        bio: "Street photography | Seoul",
        avatarUrl: "/api/avatar/luna_lens",
      },
    }),
    prisma.user.create({
      data: {
        email: "kai@example.com",
        username: "kai_clicks",
        fullName: "Kai Johnson",
        password,
        bio: "Landscape lover",
        avatarUrl: "/api/avatar/kai_clicks",
      },
    }),
  ]);

  const [demo, alex, maya, sam, luna, kai] = users;

  // Create follows
  await Promise.all([
    prisma.follow.create({ data: { followerId: demo.id, followingId: alex.id } }),
    prisma.follow.create({ data: { followerId: demo.id, followingId: maya.id } }),
    prisma.follow.create({ data: { followerId: alex.id, followingId: demo.id } }),
    prisma.follow.create({ data: { followerId: alex.id, followingId: maya.id } }),
    prisma.follow.create({ data: { followerId: maya.id, followingId: alex.id } }),
    prisma.follow.create({ data: { followerId: sam.id, followingId: demo.id } }),
    prisma.follow.create({ data: { followerId: luna.id, followingId: demo.id } }),
    prisma.follow.create({ data: { followerId: kai.id, followingId: alex.id } }),
  ]);

  // Create photos - using picsum for real images
  const photoSeeds = [
    "cityscape", "mountains", "ocean", "forest", "sunset",
    "street", "portrait", "food", "architecture", "wildlife",
    "flowers", "beach", "snow", "desert", "night",
  ];

  const photos = [];

  // Full (completed) photos
  for (let i = 0; i < 10; i++) {
    const userIdx = i % (users.length - 1);
    const user1 = users[userIdx + 1];
    const user2 = users[(userIdx + 2) % users.length];

    const photo = await prisma.photo.create({
      data: {
        state: "full",
        imageHalfUrl: `https://picsum.photos/seed/${photoSeeds[i]}_half/640/640`,
        imageFullUrl: `https://picsum.photos/seed/${photoSeeds[i]}_full/640/640`,
        filter: ["lighten", "screen", "overlay", "multiply", "soft-light"][i % 5],
        featured: i < 4,
        userId: user1.id,
        userFullId: user2.id,
        locationHalfStr: ["New York, US", "London, UK", "Tokyo, JP", "Paris, FR", "Seoul, KR"][i % 5],
        locationFullStr: ["Los Angeles, US", "Berlin, DE", "Sydney, AU", "Rome, IT", "Barcelona, ES"][i % 5],
        locationHalfLat: 40.7128 + (i * 0.5),
        locationHalfLng: -74.006 + (i * 0.3),
        locationFullLat: 34.0522 + (i * 0.4),
        locationFullLng: -118.2437 + (i * 0.2),
      },
    });
    photos.push(photo);
  }

  // Half (waiting for completion) photos
  for (let i = 10; i < 15; i++) {
    const userIdx = i % (users.length - 1);
    const photo = await prisma.photo.create({
      data: {
        state: "half",
        imageHalfUrl: `https://picsum.photos/seed/${photoSeeds[i]}_single/640/640`,
        userId: users[userIdx + 1].id,
        locationHalfStr: ["Miami, US", "Vancouver, CA", "Munich, DE", "Oslo, NO", "Dublin, IE"][i - 10],
        locationHalfLat: 25.7617 + (i * 0.3),
        locationHalfLng: -80.1918 + (i * 0.2),
      },
    });
    photos.push(photo);
  }

  // Add likes
  for (let i = 0; i < 10; i++) {
    const likeCount = Math.floor(Math.random() * 4) + 1;
    for (let j = 0; j < likeCount; j++) {
      const liker = users[j % users.length];
      try {
        await prisma.like.create({
          data: { photoId: photos[i].id, userId: liker.id },
        });
      } catch {} // ignore duplicate
    }
  }

  // Add comments
  const commentTexts = [
    "Amazing shot!", "Love the colors!", "Great composition!",
    "Beautiful blend!", "Where is this?", "So creative!",
    "The light is perfect!", "Nice work!", "Wow!",
    "#photography #2by2", "Can we collab?", "Inspiring!",
  ];

  for (let i = 0; i < 10; i++) {
    const commentCount = Math.floor(Math.random() * 3) + 1;
    for (let j = 0; j < commentCount; j++) {
      const commenter = users[(i + j + 1) % users.length];
      await prisma.comment.create({
        data: {
          text: commentTexts[(i + j) % commentTexts.length],
          photoId: photos[i].id,
          userId: commenter.id,
        },
      });
    }
  }

  // Add notifications for demo user
  await Promise.all([
    prisma.notification.create({
      data: {
        type: "like",
        content: `${alex.username} liked your photo`,
        photoId: photos[0].id,
        userId: demo.id,
        byUserId: alex.id,
      },
    }),
    prisma.notification.create({
      data: {
        type: "comment",
        content: `${maya.username} commented on your photo`,
        photoId: photos[1].id,
        userId: demo.id,
        byUserId: maya.id,
      },
    }),
    prisma.notification.create({
      data: {
        type: "follow",
        content: `${sam.username} started following you`,
        userId: demo.id,
        byUserId: sam.id,
      },
    }),
    prisma.notification.create({
      data: {
        type: "complete",
        content: `${luna.username} completed a 2by2 with your photo!`,
        photoId: photos[2].id,
        userId: demo.id,
        byUserId: luna.id,
      },
    }),
  ]);

  console.log("Seed completed!");
  console.log(`Created ${users.length} users, ${photos.length} photos`);
  console.log("\nDemo login: demo@2by2app.com / password");
  console.log("All users share the password: password");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
