# Kijani

Online shop for Kijani: organic skin, hair and baby care, with dermatologist consultations and advice articles. Nairobi and Mombasa.

## Stack

Next.js (App Router), React, Tailwind CSS, Supabase (Postgres, Auth, Storage), Prisma. Package manager: npm.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in your own values.
3. `npx prisma migrate dev`, then `npx prisma db seed`
4. `npm run dev`

Do not commit `.env`.